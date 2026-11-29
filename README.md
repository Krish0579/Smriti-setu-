# SmritiSetu (স্মৃতিসেতু)

**Offline-first cognitive wellness and geriatric care companion designed for elders, family caregivers, and community health (ASHA) workers across North-East India.**

> **Wellness Disclaimer:** SmritiSetu is a supportive cognitive engagement and record-keeping companion — not a medical diagnostic or screening tool.

---

## Highlights

- **Zero-Build, Offline-First PWA:** Vanilla ES2022 modules in [`www/`](www/) with Service Worker caching ([`www/sw.js`](www/sw.js)) and Capacitor mobile targets (`android` / `ios` via [`capacitor.config.json`](capacitor.config.json)). No bundler or frontend framework required.
- **Three Role-Tailored Surfaces:**
  - **Elder Home:** Biophilic, high-contrast interface with 48px+ touch targets, sensory activities, Lotus Pranayama breathing sanctuary, Ambient Kiosk mode, and Cherished Family Memories.
  - **Family Caregiver Portal:** Multi-patient roster, routine reminders, care circle coordination, SOS quick-access, and non-diagnostic trend insights.
  - **ASHA Worker Workspace:** Field registration, vitals recording, visit scheduling/documentation, and printable Patient Progress Reports.
- **Cognitive Games & Gentle Calibration:** Culturally grounded memory and pattern activities with separate **Journey Mode** (stepping-stone progression) and **Normal Mode** (adaptive difficulty calibration with fatigue guard).
- **7-Language Support & Voice Companion ("Bulbuli"):** Localized across English, Assamese, Bengali, Hindi, Punjabi, Urdu, and Nepali, with offline TTS phrase caching (`IndexedDB`) and optional server-side Groq LLM + Whisper STT + ElevenLabs/Google TTS synthesis.
- **Local-First Privacy:** Data stays on-device by default, with passphrase-encrypted backup export/import ([`www/services/backup.js`](www/services/backup.js)) and zero external tracking SDKs.

---

## Project Structure

```text
.
├── www/                    # Main ES-module PWA (app.js, index.html, showcase.html, sw.js)
│   ├── components/         # UI surfaces for Elder, Caregiver, ASHA, Games, Memories, Settings
│   ├── services/           # Local storage, i18n, audio/TTS cache, encrypted backup, calibration
│   ├── shared/             # Lightweight DOM/animation utilities
│   ├── styles/             # Modular CSS stylesheets
│   └── assets/             # Icons and culturally grounded SVG/image assets
├── backend/                # Python Bulbuli companion & local sync servers (app.py, server.py)
├── preview-server.js       # Node static server + rate-limited chat/STT/TTS API gateway
├── tests/                  # 21 automated production test suites (Node, Python, Playwright)
├── docs/                   # Clinical print verification checklist
├── scripts/                # Utility and verification scripts
├── capacitor.config.json   # Capacitor configuration for Android/iOS packaging
└── .env.example            # Optional API key & port configuration template
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20`
- **Python** `>= 3.11` (for the optional Flask backend & Python backend tests)

### 1. Configure Environment (Optional)
SmritiSetu runs offline without cloud keys using local fallbacks. To enable Groq chat/STT or ElevenLabs TTS, copy the template:

```bash
cp .env.example .env
```

### 2. Install Dev Dependencies (for linting & Capacitor)
```bash
npm install
```

### 3. Run the App
```bash
npm start
```
Then open `http://127.0.0.1:8080` in your browser.

To run the Python Bulbuli companion backend locally (binds to `127.0.0.1` only; requires `pip install -r backend/requirements.txt`):
```bash
python3 backend/app.py
```

---

## Testing & Quality Gate

Run all **21 production test suites** (backend endpoints, telemetry, storage governance, adaptive calibration, localization, TTS gateway, encrypted backups, Playwright end-to-end journeys, and ESLint):

```bash
npm test
# or directly:
bash tests/run_all_tests.sh
```

Run ESLint standalone:
```bash
npm run lint
```

---

## Mobile Packaging (Capacitor)

```bash
npm run cap:sync
npm run cap:android   # or npm run cap:ios
```
