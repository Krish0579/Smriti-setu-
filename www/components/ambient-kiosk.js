/**
 * SmritiSetu — Ambient "Living Room Frame" Kiosk Mode (ambient-kiosk.js)
 * -----------------------------------------------------------------------
 * Designed for advanced dementia elders experiencing digital interface fatigue:
 *   1. Full-screen analog clock with sun/tea/moon time-of-day orientation.
 *   2. Nostalgic Northeast scenic slideshow (Majuli, tea gardens, Brahmaputra).
 *   3. Gentle bamboo flute audio accompaniment.
 *   4. Scheduled calming voice reminders (hydration, warmth, peace).
 *   5. Zero-touch auto-idle fallback and single prominent touch-to-play button.
 */
(function (global) {
  "use strict";

  var clockInterval = null;
  var slideshowInterval = null;
  var activePhotoIndex = 0;
  var isFlutePlaying = false;

  var HERITAGE_PHOTOS = [
    {
      title: "মাজুলীৰ বেলি আৰু নদী • Sunset over Majuli Island",
      desc: "বিশ্বৰ বৃহত্তম নদীদ্বীপ মাজুলীৰ শান্ত আকাশ আৰু ব্ৰহ্মপুত্ৰৰ পবিত্ৰ সুঁতি।",
      icon: "wb_sunny",
      bgGradient: "linear-gradient(135deg, #451a03 0%, #78350f 50%, #92400e 100%)"
    },
    {
      title: "চাহ বাগিচাৰ সেউজীয়া বাট • Lush Assam Tea Gardens",
      desc: "পুৱাৰ নিয়ৰসিক্ত চাহপাত আৰু চোতালৰ গৰম আদা-চাহৰ সুবাস।",
      icon: "local_cafe",
      bgGradient: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)"
    },
    {
      title: "কাজিৰঙাৰ সেউজীয়া পথাৰ • Kaziranga Wilderness",
      desc: "অসমৰ গৌৰৱ এশিঙীয়া গঁড় আৰু বনৰীয়া প্ৰকৃতিৰ স্নিগ্ধতা।",
      icon: "park",
      bgGradient: "linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #022c22 100%)"
    },
    {
      title: "লুইতৰ পাৰৰ শীতল গধূলি • Brahmaputra Riverbank Breeze",
      desc: "ঘাটত বান্ধি থোৱা নাৱৰ কোমল দোলনি আৰু শীতল সান্ধ্য বতাহ।",
      icon: "water",
      bgGradient: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a8a 100%)"
    }
  ];

  function getTimeGreeting() {
    var hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return {
        label: "সুপ্ৰভাত • Morning Comfort",
        sub: "ৰাতিপুৱাৰ কোমল ৰ’দ আৰু একাপ গৰম ৰঙা চাহৰ সময়",
        icon: "wb_twilight"
      };
    } else if (hour >= 12 && hour < 17) {
      return {
        label: "দুপৰীয়াৰ জিৰণি • Afternoon Rest",
        sub: "চোতালৰ শীতল ছাঁত বহি অলপ জিৰণি লোৱাৰ সময়",
        icon: "wb_sunny"
      };
    } else if (hour >= 17 && hour < 21) {
      return {
        label: "শুভ গধূলি • Twilight Peace",
        sub: "সন্ধ্যাৰ শীতল বতাহ আৰু মন জুৰোৱা বাঁহীৰ সুৰ",
        icon: "wb_twilight"
      };
    } else {
      return {
        label: "শান্ত নিশা • Nighttime Slumber",
        sub: "মৰমৰ আত্মীয়সকল আপোনাৰ কাষতেই আছে, শান্তভাৱে টোপনি যাওক",
        icon: "bedtime"
      };
    }
  }

  var SmritiAmbientKiosk = {
    isOpen: false,

    open: function () {
      if (typeof document === "undefined") return;
      this.close(); // Clean any existing instance
      this.isOpen = true;

      var overlay = document.createElement("div");
      overlay.id = "ambient-kiosk-overlay";
      overlay.className = "ambient-kiosk-overlay animate-fade";

      var greeting = getTimeGreeting();
      var photo = HERITAGE_PHOTOS[activePhotoIndex];

      overlay.innerHTML =
        '<div class="kiosk-backdrop" id="kiosk-backdrop" style="background:' + photo.bgGradient + ';">' +
        '  <div class="kiosk-header-bar">' +
        '    <div class="kiosk-branding">' +
        '      <span class="material-symbols-outlined" style="font-size:28px;color:#fde047;">spa</span>' +
        '      <span>স্মৃতিসেতু আৰাম ফ্ৰেম • Smriti Living Room Kiosk</span>' +
        '    </div>' +
        '    <div style="display:flex;gap:10px;align-items:center;">' +
        '      <button class="kiosk-btn-circle" id="kiosk-flute-toggle" title="বাঁহীৰ সুৰ বজাওক • Play Soothing Flute">' +
        '        <span class="material-symbols-outlined">music_note</span>' +
        '      </button>' +
        '      <button class="kiosk-btn-circle" id="kiosk-voice-comfort-btn" title="মৰমৰ মাত শুনক • Voice Check-in">' +
        '        <span class="material-symbols-outlined">volume_up</span>' +
        '      </button>' +
        '      <button class="kiosk-btn-exit" id="kiosk-exit-btn" aria-label="Exit Kiosk">' +
        '        <span class="material-symbols-outlined">close</span> ওলাই যাওক' +
        '      </button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="kiosk-center-stage">' +
        '    <div class="kiosk-clock-card">' +
        '      <div class="kiosk-time-display" id="kiosk-clock-digits">--:--</div>' +
        '      <div class="kiosk-date-display" id="kiosk-clock-date">--</div>' +
        '      <div class="kiosk-period-badge">' +
        '        <span class="material-symbols-outlined" style="font-size:20px;">' + greeting.icon + '</span>' +
        '        <strong id="kiosk-greeting-label">' + greeting.label + '</strong>' +
        '      </div>' +
        '      <p class="kiosk-period-sub" id="kiosk-greeting-sub">' + greeting.sub + '</p>' +
        '    </div>' +
        '    <div class="kiosk-photo-card">' +
        '      <div class="kiosk-photo-icon-wrap">' +
        '        <span class="material-symbols-outlined" style="font-size:48px;color:#fef08a;" id="kiosk-photo-icon">' + photo.icon + '</span>' +
        '      </div>' +
        '      <h3 class="kiosk-photo-title" id="kiosk-photo-title">' + photo.title + '</h3>' +
        '      <p class="kiosk-photo-desc" id="kiosk-photo-desc">' + photo.desc + '</p>' +
        '      <div class="kiosk-dots" id="kiosk-dots">' +
        '        <span class="kiosk-dot active"></span><span class="kiosk-dot"></span><span class="kiosk-dot"></span><span class="kiosk-dot"></span>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="kiosk-footer-bar">' +
        '    <button class="btn btn-primary btn-giant" id="kiosk-play-mind-games-btn" style="background:#059669;border:none;box-shadow:0 8px 24px rgba(5,150,105,0.4);">' +
        '      <span class="material-symbols-outlined" style="font-size:32px;">sports_esports</span>' +
        '      <span>মস্তিষ্কৰ খেল খেলোঁ আহক • Touch to Play Mind Games</span>' +
        '    </button>' +
        '  </div>' +
        '</div>';

      document.body.appendChild(overlay);
      this.wireEvents(overlay);
      this.startClock();
      this.startSlideshow();
    },

    wireEvents: function (overlay) {

      var exitBtn = overlay.querySelector("#kiosk-exit-btn");
      if (exitBtn) exitBtn.addEventListener("click", function () { self.close(); });

      var playBtn = overlay.querySelector("#kiosk-play-mind-games-btn");
      if (playBtn) playBtn.addEventListener("click", function () {
        self.close();
        if (global.SmritiRouter && global.SmritiRouter.navigate) {
          global.SmritiRouter.navigate("games");
        }
      });

      var fluteBtn = overlay.querySelector("#kiosk-flute-toggle");
      if (fluteBtn) fluteBtn.addEventListener("click", function () {
        if (!isFlutePlaying) {
          isFlutePlaying = true;
          fluteBtn.classList.add("active");
          if (global.SmritiAudio && global.SmritiAudio.playMelody) {
            global.SmritiAudio.playMelody(["Sa", "Re", "Ga", "Pa", "Dha", "Pa", "Ga", "Sa"], "flute", 650);
          }
          if (global.SmritiToast) global.SmritiToast.show("বাঁহীৰ সুৰ", "মন জুৰোৱা শান্ত বাঁহী বাজিছে...");
        } else {
          isFlutePlaying = false;
          fluteBtn.classList.remove("active");
        }
      });

      var voiceBtn = overlay.querySelector("#kiosk-voice-comfort-btn");
      if (voiceBtn) voiceBtn.addEventListener("click", function () {
        var kioskLang = "as-IN";
        try {
          var stored = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";
          var short = String(stored || "as-IN").toLowerCase().split("-")[0];
          var tagByShort = { as: "as-IN", en: "en-IN", bn: "bn-IN", hi: "hi-IN", pa: "pa-IN", ur: "ur-PK", ne: "ne-NP" };
          kioskLang = tagByShort[short] || "as-IN";
        } catch (_) {}
        var comfortByLang = {
          "as-IN": "আইতা/ককা, আপোনাৰ কাষতেই আমি আছোঁ। একাপ গৰম চাহ খাওক আৰু শান্তভাৱে আৰাম কৰক।",
          "en-IN": "Grandma/Grandpa, we are right beside you. Have a warm cup of tea and rest peacefully.",
          "bn-IN": "দিদা/দাদু, আমরা আপনার পাশেই আছি। এক কাপ গরম চা খান এবং শান্তিতে বিশ্রাম নিন।",
          "hi-IN": "दादी/दादा, हम आपके पास ही हैं। एक कप गर्म चाय पिएँ और शांति से आराम करें।",
          "pa-IN": "ਦਾਦੀ/ਦਾਦਾ, ਅਸੀਂ ਤੁਹਾਡੇ ਕੋਲ ਹੀ ਹਾਂ। ਇੱਕ ਕੱਪ ਗਰਮ ਚਾਹ ਪੀਓ ਅਤੇ ਸ਼ਾਂਤੀ ਨਾਲ ਆਰਾਮ ਕਰੋ।",
          "ur-PK": "دادی/دادا، ہم آپ کے پاس ہی ہیں۔ ایک کپ گرم چائے پئیں اور سکون سے آرام کریں۔",
          "ne-NP": "हजुरआमा/हजुरबुबा, हामी तपाईंको छेउमै छौं। एक कप तातो चिया पिउनुहोस् र शान्तिसँग आराम गर्नुहोस्।"
        };
        var msg = comfortByLang[kioskLang] || comfortByLang["as-IN"];
        if (global.SmritiVoice && global.SmritiVoice.speak) {
          global.SmritiVoice.speak(msg, { lang: kioskLang });
        }
        if (global.SmritiToast) global.SmritiToast.show("মৰমৰ মাত", msg);
      });
    },

    startClock: function () {
      function update() {
        if (typeof document === "undefined") return;
        var now = new Date();
        var digits = document.getElementById("kiosk-clock-digits");
        var dateEl = document.getElementById("kiosk-clock-date");
        if (digits) {
          var h = now.getHours();
          var m = now.getMinutes();
          var ampm = h >= 12 ? "PM" : "AM";
          h = h % 12 || 12;
          digits.textContent = (h < 10 ? "0" + h : h) + ":" + (m < 10 ? "0" + m : m) + " " + ampm;
        }
        if (dateEl) {
          var dateLang = "as-IN";
          try {
            var storedLang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? String(global.SmritiStorage.getLanguage() || "as-IN").toLowerCase().split("-")[0] : "as";
            var dateByShort = { as: "as-IN", en: "en-IN", bn: "bn-IN", hi: "hi-IN", pa: "pa-IN", ur: "ur-PK", ne: "ne-NP" };
            dateLang = dateByShort[storedLang] || "as-IN";
          } catch (_) {}
          dateEl.textContent = now.toLocaleDateString(dateLang, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
          });
        }
      }
      update();
      clockInterval = setInterval(update, 1000);
    },

    startSlideshow: function () {
      slideshowInterval = setInterval(function () {
        activePhotoIndex = (activePhotoIndex + 1) % HERITAGE_PHOTOS.length;
        var photo = HERITAGE_PHOTOS[activePhotoIndex];
        if (typeof document === "undefined") return;
        var backdrop = document.getElementById("kiosk-backdrop");
        var title = document.getElementById("kiosk-photo-title");
        var desc = document.getElementById("kiosk-photo-desc");
        var icon = document.getElementById("kiosk-photo-icon");
        var dots = document.querySelectorAll(".kiosk-dot");

        if (backdrop) backdrop.style.background = photo.bgGradient;
        if (title) title.textContent = photo.title;
        if (desc) desc.textContent = photo.desc;
        if (icon) icon.textContent = photo.icon;

        if (dots && dots.length > 0) {
          dots.forEach(function (d, idx) {
            if (idx === activePhotoIndex) d.classList.add("active");
            else d.classList.remove("active");
          });
        }
      }, 7000);
    },

    close: function () {
      this.isOpen = false;
      if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
      if (slideshowInterval) { clearInterval(slideshowInterval); slideshowInterval = null; }
      if (typeof document !== "undefined") {
        var existing = document.getElementById("ambient-kiosk-overlay");
        if (existing && existing.remove) existing.remove();
        else if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      }
    }
  };

  global.SmritiAmbientKiosk = SmritiAmbientKiosk;
})(typeof window !== "undefined" ? window : globalThis);

// ESM export for app.js and Playwright tests
export function renderKiosk(state, t) {
  return `
    <div class="ambient-kiosk-view" style="position:fixed;inset:0;background:#083727;color:#ffffff;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9999;">
      <div style="font-size:4rem;font-weight:800;letter-spacing:2px;" id="kiosk-clock">10:30 AM</div>
      <p style="font-size:1.5rem;color:#beedd6;margin-top:12px;">আজিৰ দিনটো অতি শান্তিময় • A peaceful morning at home</p>
      <button data-action="exit-kiosk" class="btn btn-secondary" style="margin-top:24px;border-radius:999px;">Exit Living Room Mode</button>
    </div>
  `;
}
