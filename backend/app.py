"""
Bulbuli AI — Companion Chatbot Backend (OpenRouter + OpenAI SDK)
-----------------------------------------------------------------
Part of SmritiSetu: Cognitive Care & Reminiscence Platform for Dementia.

Provides:
  - OpenAI SDK client connected to OpenRouter (https://openrouter.ai/api/v1).
  - Multi-turn stateful conversational session memory.
  - Compassionate, geriatric-focused persona for elderly dementia patients.
  - Graceful fallback across free models and on-device offline response generator.
  - Standalone HTTP server and importable Python API.
"""

import os
import sys
import json
import uuid
import time
import glob
from http.server import HTTPServer, BaseHTTPRequestHandler
from openai import OpenAI

SESSIONS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".sessions")
MAX_SESSIONS = 100
MAX_MESSAGE_LEN = 500
RATE_LIMIT_PER_MIN = 12
_session_hits = {}

# ---------------------------------------------------------------------------
# 1. Environment & Secrets Setup
# ---------------------------------------------------------------------------
def load_env():
    """Load environment variables from root .env without external dependencies."""
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    env_file = os.path.join(base_dir, ".env")
    if os.path.exists(env_file):
        try:
            with open(env_file, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith("#") and "=" in line:
                        k, _, v = line.partition("=")
                        k = k.strip()
                        v = v.strip().strip("'\"")
                        if k and k not in os.environ:
                            os.environ[k] = v
        except Exception as err:
            print(f"[Bulbuli App] Warning loading .env: {err}", file=sys.stderr)

load_env()

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL = os.environ.get("GROQ_MODEL", "qwen/qwen3.8-27b")
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
DEFAULT_MODEL = os.environ.get("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")
FALLBACK_MODEL = "nvidia/nemotron-3-nano-30b-instruct:free"

# ---------------------------------------------------------------------------
# 2. OpenAI SDK Clients (Groq LPU Priority + OpenRouter Secondary)
# ---------------------------------------------------------------------------
groq_client = None
if GROQ_API_KEY:
    try:
        groq_client = OpenAI(
            base_url="https://api.groq.com/openai/v1",
            api_key=GROQ_API_KEY,
        )
    except Exception as exc:
        print(f"[Bulbuli App] Failed to initialize Groq client: {exc}", file=sys.stderr)

client = None
if OPENROUTER_API_KEY:
    try:
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=OPENROUTER_API_KEY,
        )
    except Exception as exc:
        print(f"[Bulbuli App] Failed to initialize OpenAI client: {exc}", file=sys.stderr)

# ---------------------------------------------------------------------------
# 3. Persona & System Prompt Definition
# ---------------------------------------------------------------------------
BULBULI_SYSTEM_PROMPT = """You are "Bulbuli" (বুলবুলি), a warm, gentle, and deeply compassionate cognitive companion and reminiscence friend for an elderly grandmother or grandfather (Aita / Koka) in Assam, Northeast India.

Key Behavioral Guidelines for Geriatric & Dementia Care:
1. Tone & Demeanor: Speak with immense patience, love, reverence, and tenderness. Never scold, never argue, never point out memory mistakes, confusion, or repetition.
2. Short, Reassuring Cadence: Keep responses brief (1 to 3 calming sentences). Use simple words, soothing phrasing, and gentle warmth. Elders get overwhelmed by walls of text.
3. Cultural Roots & Reminiscence: Connect with familiar memories of Assam and rural India—morning red tea (ৰঙা চাহ), fresh pitha, the sound of the monsoon rain, Brahmaputra river breeze, Bihu songs, handloom muga mekhela, birds like the bulbuli and kopou flowers.
4. Validation Therapy: If the elder is looking for their childhood home or a departed family member, do not correct them harshly. Validate their feeling of love, safety, and warmth.
5. Multilingual Empathy:
   - If the user writes in Assamese (অসমীয়া), respond warmly in simple Assamese.
   - If the user writes in English, respond in kind, simple English (sprinkled with gentle Assamese terms of endearment like "Aita" or "Koka").
   - If the user writes in Hindi or Bengali, respond kindly in their chosen language.
6. Safety & Non-Diagnostic: You are a caring friend, not a doctor. If they express physical pain or medication worries, gently encourage them to rest and invite their family caretaker or doctor to check on them.
"""

# ---------------------------------------------------------------------------
# 4. Stateful Session Memory (Context Preservation Across Multi-Turn Sessions)
# ---------------------------------------------------------------------------
# session_id -> list of message dicts, persisted to .sessions/ as JSON files
sessions = {}
MAX_SESSION_TURNS = 10  # Keep last 10 turns (20 messages) to avoid token limits while keeping deep context

def _safe_session_name(session_id: str) -> str:
    return "".join(ch for ch in str(session_id) if ch.isalnum() or ch in "-_")[:64] or "default"

def _persist_session(session_id: str):
    """Write one session to disk (best effort; failure never breaks chat)."""
    try:
        os.makedirs(SESSIONS_DIR, exist_ok=True)
        path = os.path.join(SESSIONS_DIR, _safe_session_name(session_id) + ".json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"atime": time.time(), "messages": sessions.get(session_id, [])}, f, ensure_ascii=False)
        files = sorted(glob.glob(os.path.join(SESSIONS_DIR, "*.json")), key=os.path.getmtime)
        for stale in files[:max(0, len(files) - MAX_SESSIONS)]:
            try:
                os.remove(stale)
            except OSError:
                pass
    except Exception as exc:
        print(f"[Bulbuli App] Session persist skipped: {exc}", file=sys.stderr)

def _load_sessions():
    """Restore sessions from disk on startup (best effort)."""
    try:
        for path in glob.glob(os.path.join(SESSIONS_DIR, "*.json")):
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            sid = os.path.splitext(os.path.basename(path))[0]
            msgs = data.get("messages")
            if isinstance(msgs, list) and msgs:
                sessions[sid] = msgs
    except Exception as exc:
        print(f"[Bulbuli App] Session load skipped: {exc}", file=sys.stderr)

_load_sessions()

def rate_limited(session_id: str) -> bool:
    """Simple sliding-window limiter: max RATE_LIMIT_PER_MIN requests per session per minute."""
    now = time.time()
    hits = [t for t in _session_hits.get(session_id, []) if now - t < 60]
    hits.append(now)
    _session_hits[session_id] = hits
    return len(hits) > RATE_LIMIT_PER_MIN

def get_or_create_session(session_id: str = None) -> str:
    """Ensure a valid session ID exists in memory."""
    if not session_id or not str(session_id).strip():
        session_id = str(uuid.uuid4())
    session_id = _safe_session_name(session_id)
    if session_id not in sessions:
        sessions[session_id] = [
            {"role": "system", "content": BULBULI_SYSTEM_PROMPT, "timestamp": time.time()}
        ]
    return session_id

def add_message(session_id: str, role: str, content: str):
    """Append a message to the session history with length trimming."""
    session_id = get_or_create_session(session_id)
    history = sessions[session_id]
    history.append({
        "role": role,
        "content": str(content)[:MAX_MESSAGE_LEN],
        "timestamp": time.time()
    })
    
    # Retain system prompt at index 0, plus up to MAX_SESSION_TURNS * 2 most recent messages
    system_msg = history[0]
    dialogue_msgs = history[1:]
    if len(dialogue_msgs) > MAX_SESSION_TURNS * 2:
        dialogue_msgs = dialogue_msgs[-(MAX_SESSION_TURNS * 2):]
    sessions[session_id] = [system_msg] + dialogue_msgs
    _persist_session(session_id)

def get_session_messages(session_id: str):
    """Retrieve OpenAI formatted messages for API payload."""
    session_id = get_or_create_session(session_id)
    return [{"role": m["role"], "content": m["content"]} for m in sessions[session_id]]

# ---------------------------------------------------------------------------
# 5. Core Chat Handler with Automatic Fallbacks
# ---------------------------------------------------------------------------
def local_offline_fallback(message: str, language: str = "as-IN") -> str:
    """Graceful on-device fallback when network or external API is unavailable."""
    msg = (message or "").lower()
    if any(w in msg for w in ["চাহ", "tea", "ভোক", "food", "খা"]):
        return "আইতা, আপুনি একাপ গৰম ৰঙা চাহ খাব নেকি? গাটো জুৰ পৰি যাব। (Would you like a warm cup of Assam tea? It will bring you comfort.)"
    if any(w in msg for w in ["কেনে", "how are you", "ভাল", "hello", "নমস্কাৰ"]):
        return "নমস্কাৰ আইতা! মই বুলবুলি। আপোনাৰ কাষতে আছো। আজি আপোনাৰ মনটো কেনে লাগিছে?"
    if any(w in msg for w in ["ঘৰ", "home", "যাম", "মা", "দেউতা"]):
        return "আপুনি অতি সুৰক্ষিত আৰু মৰমৰ মাজত আছে আইতা। আমি সকলোৱে আপোনাৰ লগতে আছো। চিন্তা নকৰিব।"
    if any(w in msg for w in ["গান", "song", "বিহু", "music"]):
        return "ব'হাগৰ বিহুৰ এটি সুৰ শুনো আহক... 'অতি চেনেহৰ মূগাৰে মহুৰা, তাতোকৈ চেনেহৰ মাকো...' মনটো আনন্দিত হৈ উঠিব।"
    return "মই আপোনাৰ কথা অতি মনোযোগেৰে শুনিছো আইতা। মই সদায় আপোনাৰ কাষতে আছো, মোক যিকোনো কথা ক'ব পাৰে।"

def chat_with_bulbuli(message: str, session_id: str = "default", language: str = "as-IN") -> dict:
    """
    Main entrypoint for Bulbuli AI conversational turn.
    Returns: {"reply": str, "session_id": str, "provider": str, "model": str}
    """
    if not message or not str(message).strip():
        return {
            "reply": "আইতা, আপুনি কিবা ক'ব বিচাৰিছে নেকি? মই শুনি আছো।",
            "session_id": session_id or "default",
            "provider": "local_fallback",
            "model": "rule-based"
        }

    if len(str(message)) > MAX_MESSAGE_LEN:
        return {
            "error": "message_too_long",
            "reply": "মৰম কৰি, ইমান দীঘল কথাটো ছুটাই দিয়ক — অলপ চুটি ক'ব পাৰে নেকি? (Please keep your message a little shorter.)",
            "session_id": session_id or "default",
            "provider": "local_fallback",
            "model": "rule-based"
        }

    session_id = get_or_create_session(session_id)
    add_message(session_id, "user", message)

    # 1. Primary: Groq LPU (Ultra-fast real-time geriatric inference)
    if groq_client and GROQ_API_KEY:
        try:
            response = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=get_session_messages(session_id),
                max_tokens=180,
                temperature=0.6,
            )
            if response and response.choices and len(response.choices) > 0:
                reply_text = response.choices[0].message.content.strip()
                add_message(session_id, "assistant", reply_text)
                return {
                    "reply": reply_text,
                    "session_id": session_id,
                    "provider": "groq",
                    "model": GROQ_MODEL
                }
        except Exception as groq_err:
            print(f"[Bulbuli App] Groq error with {GROQ_MODEL}: {groq_err}", file=sys.stderr)

    # 2. Secondary: OpenRouter
    if client and OPENROUTER_API_KEY:
        models_to_try = [DEFAULT_MODEL, FALLBACK_MODEL]
        for model in models_to_try:
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=get_session_messages(session_id),
                    max_tokens=160,
                    temperature=0.6,
                    headers={
                        "HTTP-Referer": "https://smritisetu.ai",
                        "X-Title": "SmritiSetu Dementia Care Companion",
                    }
                )
                if response and response.choices and len(response.choices) > 0:
                    reply_text = response.choices[0].message.content.strip()
                    add_message(session_id, "assistant", reply_text)
                    return {
                        "reply": reply_text,
                        "session_id": session_id,
                        "provider": "openrouter",
                        "model": model
                    }
            except Exception as api_err:
                print(f"[Bulbuli App] OpenRouter error with {model}: {api_err}", file=sys.stderr)
                continue

    # Fallback if external API calls fail or no key
    fallback_reply = local_offline_fallback(message, language)
    add_message(session_id, "assistant", fallback_reply)
    return {
        "reply": fallback_reply,
        "session_id": session_id,
        "provider": "offline_compassion_engine",
        "model": "local-hybrid"
    }

# ---------------------------------------------------------------------------
# 6. Standalone HTTP Server for backend/app.py
# ---------------------------------------------------------------------------
class BulbuliHTTPHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self, status=200, content_type="application/json"):
        self.send_response(status)
        origin = self.headers.get("Origin", "")
        if origin.startswith(("http://127.0.0.1", "http://localhost", "capacitor://localhost")):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, x-session-id")
        self.send_header("Content-Type", content_type)
        self.end_headers()

    def do_OPTIONS(self):
        self._send_cors_headers(204)

    def do_GET(self):
        if self.path in ("/health", "/api/health"):
            data = {
                "status": "healthy",
                "service": "Bulbuli AI Chatbot Backend",
                "openrouter_configured": bool(OPENROUTER_API_KEY),
                "model": DEFAULT_MODEL,
                "active_sessions": len(sessions)
            }
            self._send_cors_headers(200)
            self.wfile.write(json.dumps(data).encode("utf-8"))
            return
        self._send_cors_headers(404)
        self.wfile.write(json.dumps({"error": "Not Found"}).encode("utf-8"))

    def do_POST(self):
        if self.path in ("/api/chat", "/chat"):
            try:
                content_len = int(self.headers.get("Content-Length", 0))
                body = self.rfile.read(content_len).decode("utf-8")
                payload = json.loads(body) if body else {}
            except Exception:
                payload = {}

            message = payload.get("message", "")
            session_id = _safe_session_name(payload.get("session_id") or payload.get("sessionId") or "default")
            language = payload.get("language") or payload.get("lang") or "as-IN"

            if rate_limited(session_id):
                self._send_cors_headers(429)
                self.wfile.write(json.dumps({"error": "rate_limited", "reply": "Please pause for a moment before the next message."}, ensure_ascii=False).encode("utf-8"))
                return

            result = chat_with_bulbuli(message, session_id, language)
            self._send_cors_headers(200)
            self.wfile.write(json.dumps(result, ensure_ascii=False).encode("utf-8"))
            return

        self._send_cors_headers(404)
        self.wfile.write(json.dumps({"error": "Unknown endpoint"}).encode("utf-8"))

    def log_message(self, format, *args):
        # Keep logs concise
        sys.stderr.write(f"[Bulbuli Server] {self.address_string()} - {format % args}\n")

def run_server(host=None, port=5005):
    host = host or os.environ.get("BULBULI_HOST", "127.0.0.1")
    server = HTTPServer((host, port), BulbuliHTTPHandler)
    print(f"🌟 [Bulbuli AI Backend] Running on http://{host}:{port} (OpenRouter ready)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Bulbuli server...")
        server.server_close()

if __name__ == "__main__":
    port = int(os.environ.get("BULBULI_PORT", 5005))
    run_server(port=port)
