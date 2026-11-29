#!/usr/bin/env bash
# SmritiSetu — TTS gateway check (upgrade #1 helper).
# Reports, per language, which provider synthesises and how many bytes.
# Usage: scripts/check-tts.sh [BASE]   (default http://127.0.0.1:8080)
# Exit 0 only if EVERY language returns audio.
set -euo pipefail
BASE="${1:-http://127.0.0.1:8080}"
text_for() {
  case "$1" in
    as) printf '%s' "সুপ্ৰভাত। আজি এটা শান্তিপূৰ্ণ দিন।" ;;
    en) printf '%s' "Good morning. Today is a peaceful day." ;;
    bn) printf '%s' "সুপ্রভাত। আজ একটি শান্তিপূর্ণ দিন।" ;;
    hi) printf '%s' "सुप्रभात। आज एक शांतिपूर्ण दिन है।" ;;
    pa) printf '%s' "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ। ਅੱਜ ਇੱਕ ਸ਼ਾਂਤੀਪੂਰਨ ਦਿਨ ਹੈ।" ;;
    ur) printf '%s' "صبح بخیر۔ آج ایک پرسکون دن ہے۔" ;;
    ne) printf '%s' "शुभ प्रभात। आज एउटा शान्तिपूर्ण दिन हो।" ;;
  esac
}
fail=0
for lang in as en bn hi pa ur ne; do
  out=$(mktemp /tmp/tts_check_XXXX.mp3)
  hdr=$(mktemp /tmp/tts_check_XXXX.h)
  code=$(curl -s -o "$out" -D "$hdr" -w "%{http_code}" -X POST "$BASE/api/tts" \
    -H 'Content-Type: application/json' \
    -d "{\"text\":\"$(text_for "$lang")\",\"lang\":\"$lang\"}" --max-time 60 || echo "000")
  prov=$(grep -i "x-tts-provider" "$hdr" 2>/dev/null | tr -d '\r' | awk '{print $2}' || echo "?")
  size=$(wc -c < "$out" | tr -d ' ')
  ok="OK"
  if [[ "$code" != "200" ]] || [[ "$size" -lt 1000 ]]; then ok="FAIL"; fail=1; fi
  printf '%-4s http=%-4s provider=%-12s bytes=%-7s %s\n' "$lang" "$code" "$prov" "$size" "$ok"
  if [[ "$prov" == "google-bn" ]]; then
    echo "      note: Assamese via Bengali voice — fix ELEVENLABS_API_KEY for native voice"
  fi
  rm -f "$out" "$hdr"
done
if [[ $fail -eq 0 ]]; then echo "check-tts: all 7 languages synthesise."; else echo "check-tts: FAILURES present."; fi
exit $fail
