#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1

printf '\n[1/21] Backend endpoints (Python)\n'
python3 tests/test_backend_endpoints.py

printf '\n[2/21] Game telemetry pipeline\n'
node --test tests/test_game_telemetry.js

printf '\n[3/21] Predictive engine & ethics\n'
node --test tests/test_predictive_engine.js

printf '\n[4/21] Storage governance & LRU\n'
node --test tests/test_storage_governance.js

printf '\n[5/21] Adaptive difficulty calibration\n'
node --test tests/test_adaptive_difficulty.js

printf '\n[6/21] Browser journeys (Playwright)\n'
PORT=4173 node preview-server.js >/tmp/smritisetu-preview.log 2>&1 &
PREVIEW_PID=$!
trap 'kill "$PREVIEW_PID" 2>/dev/null || true' EXIT
for _ in {1..30}; do curl -fsS http://127.0.0.1:4173/health >/dev/null 2>&1 && break || true; sleep .1; done
SM_R_BASE='http://127.0.0.1:4173' node --test tests/test_e2e_journeys.js
kill "$PREVIEW_PID" 2>/dev/null || true
trap - EXIT

printf '\n[7/21] User requested feature signatures\n'
node --test tests/test_user_enhancements.js

printf '\n[8/21] Production architecture & WCAG rules\n'
node --test tests/test_production_architecture.js

printf '\n[9/21] Audio concurrency mutex & anti-overlap lease\n'
node tests/test_audio_mutex.js

printf '\n[10/21] Lotus Pranayama sensory sanctuary\n'
node tests/test_pranayama.js

printf '\n[11/21] P0/P1 regression guardrails\n'
node --test tests/test_regressions.js

printf '\n[12/21] Smriti Path game & ASHA dashboard\n'
node --test tests/test_smriti_path_and_asha.js

printf '\n[13/21] Weaver’s Loom 0-scroll layout & Journey progression\n'
node --test tests/test_journey_and_loom.js

printf '\n[14/21] Whole-app language switching (7 languages + voices)\n'
node --test tests/test_language_switching.js

printf '\n[15/21] TTS gateway (/api/tts routing, validation, stub audio)\n'
node --test tests/test_tts_endpoint.js

printf '\n[16/21] Multi-patient roster + SOS card\n'
node --test tests/test_care_multi_sos.js

printf '\n[17/21] TTS phrase cache + error journal\n'
node --test tests/test_tts_phrase_cache.js tests/test_error_journal.js

printf '\n[18/21] Game strings 7-language catalogue\n'
node --test tests/test_game_strings.js

printf '\n[19/21] Encrypted backup round-trip\n'
node --test tests/test_backup.js

printf '\n[20/21] Due-reminder engine\n'
node --test tests/test_reminders.js

printf '\n[21/21] Lint gate (no new warnings)\n'
npm run lint --silent

printf '\n==========================================================\n'
printf '  ALL 21 SMRITISETU PRODUCTION TEST SUITES PASSED!\n'
printf '==========================================================\n'
