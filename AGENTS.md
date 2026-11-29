# SmritiSetu — Agent Guide

This is an **offline-first, no-build** app. The real application is the vanilla
ES-module PWA in `www/` — it is **NOT** a Next.js project despite the leftover
scaffolding in `apps/web` and `packages/`.

## Truths that prevent wasted effort

- **No bundler, no TypeScript, no framework.** `www/app.js` is the entry point;
  everything else is ES modules imported by name. `node --check file.js` is the
  syntax gate; there is no compile step.
- **Two servers:**
  - `preview-server.js` — Node dev server. Serves `www/`, proxies Groq LLM chat
    + Whisper STT + `/api/tts` speech synthesis (ElevenLabs v3 → Google
    fallback; `SM_TTS_STUB=1` for offline tests). Rate-limited; CORS
    restricted to localhost.
  - `backend/app.py` — Flask "Bulbuli" chatbot gateway. Binds 127.0.0.1 only.
- **Tests:** `bash tests/run_all_tests.sh` runs 15 suites and MUST stay green.
  The Playwright e2e suite (step 6) boots `preview-server.js` on port 4173.

## Conventions

- Keep files small and single-purpose; prefer adding a module over growing a
  god-file.
- Cache version lives in `www/sw.js` (`const CACHE=...`); bump it whenever a
  precached asset changes.
- Never commit API keys or session state (`backend/.sessions/`, `*.env`).
- Edit `www/showcase.html`, `www/app.js`, `www/components/*` carefully — these
  are frequently touched; verify with the test suite after changes.

## Do not

- Introduce a build step or framework.
- Remove the rate limiting / message caps on chat, STT and TTS endpoints.
- Widen CORS beyond localhost on either server.
