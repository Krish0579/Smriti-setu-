export function renderBulbuli(route){
  if (route === 'companion') return '';
  return `
    <div class="smriti-fab-wrapper">
      <button class="smriti-voice-fab" id="universal-voice-fab" data-route="companion" data-action="hero-talk" aria-label="Tap to talk with Smriti voice companion" title="কথা পাতক • Talk with Bulbuli">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
      </button>
    </div>
  `;
}


/**
 * SmritiSetu — Interactive Bulbuli AI Chatbot & Companion (bulbuli-mascot.js)
 * -------------------------------------------------------------------------
 * Culturally-grounded elder conversational companion powered by Experiential Labs AI:
 *   - Voice & text conversational chatbot with gentle, empathetic responses
 *   - Morning / Midday / Evening affectionate reminders and proverbs (Dakor Bachan)
 *   - Japi hat celebratory badge when streaks are active
 *   - Kopou Phool (Foxtail Orchid) petal burst animations upon milestones
 */
(function (global) {
  "use strict";


  function getGreeting() {
    var hour = new Date().getHours();
    var lang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";

    if (lang.indexOf("bn") === 0) {
      if (hour < 12) return "সুপ্রভাত! সকালের এক কাপ গরম লাল চা খেয়েছেন তো? আজকের দিনটি আপনার শান্তিময় হোক।";
      if (hour < 17) return "নমস্কার! দুপুরে একটু বিশ্রাম নিয়ে আসুন পুরনো স্মৃতির গল্প করি।";
      return "শুভ সন্ধ্যা! শান্ত বাঁশির সুর শুনতে শুনতে সন্ধ্যার বাতাস উপভোগ করুন।";
    }

    if (lang.indexOf("en") === 0) {
      if (hour < 12) return "Good morning! Wishing you a peaceful day. Have you had your warm morning tea?";
      if (hour < 17) return "Good afternoon! Rest comfortably in the gentle breeze while we chat and reminisce.";
      return "Good evening! Let us listen to some calming flute melodies as the twilight sets in.";
    }

    // Default Assamese
    if (hour < 12) return "সুপ্ৰভাত! ৰাতিপুৱাৰ এঢোক গৰম লাল চাহ খাই লওকচোন। আজি আপোনাৰ দিনটো অতি শান্ত হওক।";
    if (hour < 17) return "নমস্কাৰ! দুপৰীয়া অলপ জিৰণি লৈ মৰমৰ পুৰণি স্মৃতিবোৰ স্মৰণ কৰোঁ আহক।";
    return "শুভ গধূলি! লুইতৰ শীতল বতাহ আৰু মন জুৰোৱা বাঁহীৰ সুৰ শুনো আহক।";
  }

  var chatHistory = [];
  var isRecognizing = false;

  var BulbuliMascot = {
    renderCardHtml: function () {
      var streak = global.SmritiStorage ? global.SmritiStorage.getStreak() : { count: 1 };
      var greeting = getGreeting();
      var hasJapi = streak && streak.count >= 1;
      var lang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";
      var chatBtnText = lang.indexOf("en") === 0 ? "💬 Chat with Bulbuli" : (lang.indexOf("bn") === 0 ? "💬 বুলবুলির সাথে কথা বলুন" : "💬 বুলবুলিৰ সৈতে কথা পাতক");

      return (
        '<div class="bulbuli-mascot-card animate-fade" id="bulbuli-mascot-card">' +
        '  <div class="bulbuli-avatar-wrap" id="bulbuli-tap-trigger" title="বুলবুলিক স্পৰ্শ কৰক • Tap Bulbuli to open AI Chatbot" role="button" tabindex="0">' +
        '    <img class="bulbuli-icon bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="44" height="44" aria-hidden="true">' +
        (hasJapi ? '<span style="position:absolute;top:-4px;right:-4px;font-size:1.3rem;">👑</span>' : '') +
        '  </div>' +
        '  <div class="bulbuli-speech-bubble">' +
        '    <div class="bulbuli-name-badge">' +
        '      <span class="material-symbols-outlined" style="font-size:16px;">smart_toy</span>' +
        '      <span>বুলবুলি AI সংগী • Bulbuli AI Companion</span>' +
        '    </div>' +
        '    <p class="bulbuli-text" id="bulbuli-text-display">' + greeting + '</p>' +
        '    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">' +
        '      <button class="btn btn-primary btn-small" id="bulbuli-open-chat-btn" style="background:#0b6b44;border-color:#0b6b44;padding:6px 14px;font-size:0.88rem;border-radius:999px;">' +
        '        ' + chatBtnText +
        '      </button>' +
        '      <button class="btn btn-secondary btn-small" id="bulbuli-sing-flute-btn" style="padding:6px 12px;font-size:0.88rem;border-radius:999px;">' +
        '        🪈 বাঁহীৰ সুৰ' +
        '      </button>' +
        '    </div>' +
        '  </div>' +
        '</div>'
      );
    },

    wireEvents: function (container) {
      if (!container) return;
      var trigger = container.querySelector("#bulbuli-tap-trigger");
      var chatBtn = container.querySelector("#bulbuli-open-chat-btn");
      var fluteBtn = container.querySelector("#bulbuli-sing-flute-btn");

      if (trigger) {
        trigger.addEventListener("click", function () {
          BulbuliMascot.openChatModal();
        });
      }
      if (chatBtn) {
        chatBtn.addEventListener("click", function () {
          BulbuliMascot.openChatModal();
        });
      }
      if (fluteBtn) {
        fluteBtn.addEventListener("click", function () {
          if (global.SmritiAudio && global.SmritiAudio.resume) global.SmritiAudio.resume();
          if (global.SmritiAudio && global.SmritiAudio.playMelody) {
            global.SmritiAudio.playMelody(["Sa", "Ga", "Pa", "Dha", "Pa", "Ga", "Sa"], "flute", 500);
          }
          if (global.SmritiToast) {
            global.SmritiToast.show("বুলবুলিৰ বাঁহী", "শান্ত মনৰ সুৰ বাজিছে 🪈");
          }
        });
      }
    },

    openChatModal: function () {
      if (typeof document === "undefined") return;
      var existing = document.getElementById("bulbuli-chat-modal");
      if (existing) existing.remove();

      var lang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";
      var t = global.SmritiI18n ? global.SmritiI18n.t : function (k, f) { return f || k; };

      var modal = document.createElement("div");
      modal.className = "smriti-modal-backdrop animate-fade";
      modal.id = "bulbuli-chat-modal";
      modal.style.zIndex = "2500";

      var chipsHtml =
        '<div class="bulbuli-chips-bar" style="display:flex;gap:8px;overflow-x:auto;padding:8px 0;margin-bottom:8px;">' +
        '  <button class="chat-chip" data-send-text="' + t("companion_chip_story", "মোক এটা সাধু কওক") + '">📖 ' + t("companion_chip_story", "সাধু কওক") + '</button>' +
        '  <button class="chat-chip" data-send-text="' + t("companion_chip_tea", "গৰম লাল চাহ একাপ খাওঁ") + '">☕ ' + t("companion_chip_tea", "গৰম চাহ") + '</button>' +
        '  <button class="chat-chip" data-send-text="' + t("companion_chip_weather", "আজিৰ বতৰ কেনেকুৱা?") + '">🌤️ ' + t("companion_chip_weather", "বতৰ") + '</button>' +
        '  <button class="chat-chip" data-send-text="' + t("companion_chip_song", "মন জুৰোৱা গীত এটা শুনো") + '">🎵 ' + t("companion_chip_song", "গীত শুনো") + '</button>' +
        '</div>';

      modal.innerHTML =
        '<div class="smriti-modal-sheet bulbuli-chat-sheet animate-pop" style="max-width:540px;width:100%;height:80vh;max-height:680px;display:flex;flex-direction:column;padding:20px;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,0.3);background:#ffffff;">' +
        '  <div class="bulbuli-chat-header" style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1.5px solid #e2e8f0;">' +
        '    <div style="display:flex;align-items:center;gap:12px;">' +
        '      <div style="width:44px;height:44px;border-radius:50%;background:#ecfdf5;display:flex;align-items:center;justify-content:center;border:2px solid #86efac;"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="34" height="34" aria-hidden="true"></div>' +
        '      <div>' +
        '        <h3 style="margin:0;font-size:1.15rem;font-weight:800;color:#0b6b44;">' + t("companion_chat_title", "বুলবুলি AI সহচৰী") + '</h3>' +
        '        <span style="font-size:0.75rem;color:#059669;font-weight:700;display:flex;align-items:center;gap:4px;">● ' + t("companion_chat_sub", "সদায় আপোনাৰ লগত আছে") + '</span>' +
        '      </div>' +
        '    </div>' +
        '    <button class="modal-close" id="bulbuli-chat-close-btn" style="background:#f1f5f9;border:none;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:20px;display:flex;align-items:center;justify-content:center;color:#475569;">✕</button>' +
        '  </div>' +
        '  <div class="bulbuli-messages-container" id="bulbuli-msg-list" style="flex:1;overflow-y:auto;padding:16px 4px;display:flex;flex-direction:column;gap:12px;">' +
        '    <div class="msg-row bot-msg" style="display:flex;gap:10px;align-items:flex-start;">' +
        '      <div style="width:28px;height:28px;border-radius:50%;overflow:hidden;flex-shrink:0;"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="28" height="28" aria-hidden="true"></div>' +
        '      <div style="background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d;padding:12px 16px;border-radius:16px 16px 16px 4px;max-width:82%;font-size:0.95rem;line-height:1.5;">' +
        '        ' + getGreeting() + '<br><br>মই আপোনাৰ বুলবুলি। আপোনাৰ মনৰ কথা কওক, মই শুনিবলৈ সাজু আছোঁ।' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        chipsHtml +
        '  <div class="bulbuli-input-row" style="display:flex;gap:8px;align-items:center;padding-top:10px;border-top:1px solid #e2e8f0;">' +
        '    <button class="btn btn-secondary" id="bulbuli-mic-btn" title="Voice Input" style="border-radius:50%;width:48px;height:48px;padding:0;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
        '      <span class="material-symbols-outlined" id="bulbuli-mic-icon" style="font-size:22px;color:#0b6b44;">mic</span>' +
        '    </button>' +
        '    <input type="text" id="bulbuli-chat-input" class="input-large" placeholder="' + t("companion_placeholder", "বুলবুলিক কিবা কওক বা লিখক...") + '" style="flex:1;height:48px;border-radius:999px;border:1.5px solid #cbd5e1;padding:0 18px;font-size:0.95rem;">' +
        '    <button class="btn btn-primary" id="bulbuli-chat-send-btn" style="background:#0b6b44;border-color:#0b6b44;border-radius:50%;width:48px;height:48px;padding:0;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
        '      <span class="material-symbols-outlined" style="font-size:20px;">send</span>' +
        '    </button>' +
        '  </div>' +
        '</div>';

      document.body.appendChild(modal);

      var closeBtn = modal.querySelector("#bulbuli-chat-close-btn");
      var sendBtn = modal.querySelector("#bulbuli-chat-send-btn");
      var chatInput = modal.querySelector("#bulbuli-chat-input");
      var micBtn = modal.querySelector("#bulbuli-mic-btn");
      var micIcon = modal.querySelector("#bulbuli-mic-icon");
      var msgList = modal.querySelector("#bulbuli-msg-list");

      closeBtn.addEventListener("click", function () {
        modal.remove();
      });
      modal.addEventListener("click", function (e) {
        if (e.target === modal) modal.remove();
      });

      function appendMessage(sender, text) {
        var row = document.createElement("div");
        row.className = "msg-row " + (sender === "user" ? "user-msg" : "bot-msg");
        row.style.display = "flex";
        row.style.gap = "10px";
        row.style.alignItems = "flex-start";

        if (sender === "user") {
          row.style.justifyContent = "flex-end";
          row.innerHTML =
            '<div style="background:#0b6b44;color:#ffffff;padding:12px 16px;border-radius:16px 16px 4px 16px;max-width:82%;font-size:0.95rem;line-height:1.45;">' +
            text +
            '</div>' +
            '<div style="font-size:20px;">🧓🏽</div>';
        } else {
          row.innerHTML =
            '<div style="width:28px;height:28px;border-radius:50%;overflow:hidden;flex-shrink:0;"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="28" height="28" aria-hidden="true"></div>' +
            '<div style="background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d;padding:12px 16px;border-radius:16px 16px 16px 4px;max-width:82%;font-size:0.95rem;line-height:1.5;">' +
            text +
            '</div>';
        }

        msgList.appendChild(row);
        msgList.scrollTop = msgList.scrollHeight;
      }

      function sendUserMessage(text) {
        var clean = (text || "").trim();
        if (!clean) return;
        appendMessage("user", clean);
        if (chatInput) chatInput.value = "";

        // Typing indicator
        var typingRow = document.createElement("div");
        typingRow.className = "msg-row bot-msg typing-row";
        typingRow.style.display = "flex";
        typingRow.style.gap = "10px";
        typingRow.style.alignItems = "center";
        typingRow.innerHTML =
          '<div style="width:28px;height:28px;border-radius:50%;overflow:hidden;flex-shrink:0;"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="28" height="28" aria-hidden="true"></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;color:#64748b;padding:8px 14px;border-radius:999px;font-size:0.85rem;font-style:italic;">' +
          'বুলবুলিয়ে চিন্তা কৰি আছে... • Thinking...' +
          '</div>';
        msgList.appendChild(typingRow);
        msgList.scrollTop = msgList.scrollHeight;

        // Call backend /api/chat with Experiential Labs key
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: clean, lang: lang, history: chatHistory })
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            typingRow.remove();
            var reply = (data && data.reply) || "মই সদায় আপোনাৰ লগত আছোঁ। আপুনি শান্তভাৱে জিৰণি লওক।";
            chatHistory.push({ role: "user", content: clean });
            chatHistory.push({ role: "assistant", content: reply });
            appendMessage("bot", reply);

            // Read reply out loud
            if (global.SmritiVoice && global.SmritiVoice.speak) {
              global.SmritiVoice.speak(reply, { lang: lang });
            }
          })
          .catch(function () {
            typingRow.remove();
            // Local fallback
            var localReply = "বুলবুলি ক'লে: আপোনাৰ মাতটো শুনি মোৰ মনটো বৰ আনন্দিত হ'ল! আহক আমি অলপ পুৰণি গান শুনো আৰু একাপ চাহ খাওঁ।";
            appendMessage("bot", localReply);
            if (global.SmritiVoice && global.SmritiVoice.speak) {
              global.SmritiVoice.speak(localReply, { lang: lang });
            }
          });
      }

      sendBtn.addEventListener("click", function () {
        sendUserMessage(chatInput.value);
      });

      chatInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          sendUserMessage(chatInput.value);
        }
      });

      // Quick chips
      modal.querySelectorAll(".chat-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          var t = chip.getAttribute("data-send-text");
          sendUserMessage(t);
        });
      });

      // Speech-to-Text Recognition
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        var recognizer = new SpeechRec();
        recognizer.continuous = false;
        recognizer.interimResults = false;
        recognizer.lang = lang;

        recognizer.onstart = function () {
          isRecognizing = true;
          if (micIcon) {
            micIcon.textContent = "graphic_eq";
            micIcon.style.color = "#dc2626";
          }
        };

        recognizer.onresult = function (event) {
          var transcript = event.results[0][0].transcript;
          if (chatInput) chatInput.value = transcript;
          sendUserMessage(transcript);
        };

        recognizer.onerror = function () {
          isRecognizing = false;
          if (micIcon) {
            micIcon.textContent = "mic";
            micIcon.style.color = "#0b6b44";
          }
        };

        recognizer.onend = function () {
          isRecognizing = false;
          if (micIcon) {
            micIcon.textContent = "mic";
            micIcon.style.color = "#0b6b44";
          }
        };

        micBtn.addEventListener("click", function () {
          if (isRecognizing) {
            recognizer.stop();
          } else {
            try { recognizer.start(); } catch (e) {}
          }
        });
      } else {
        micBtn.style.display = "none";
      }

      // Autofocus input
      setTimeout(function () {
        if (chatInput) chatInput.focus();
      }, 200);
    },

    triggerKopouCelebration: function () {
      if (typeof document === "undefined") return;
      var container = document.createElement("div");
      container.className = "kopou-confetti-container";
      document.body.appendChild(container);

      // Spawn 24 floating orchid petals with staggered delays and positions
      for (var i = 0; i < 24; i++) {
        var petal = document.createElement("div");
        petal.className = "kopou-petal";
        petal.style.left = Math.random() * 95 + "vw";
        petal.style.animationDelay = (Math.random() * 1.5) + "s";
        petal.style.animationDuration = (2.2 + Math.random() * 1.5) + "s";
        var hue = 310 + Math.random() * 30; // Foxtail orchid pink/violet range
        petal.style.background = "radial-gradient(circle at 40% 40%, hsl(" + hue + ", 85%, 72%), hsl(" + hue + ", 80%, 48%))";
        container.appendChild(petal);
      }

      setTimeout(function () {
        if (container.parentNode) container.parentNode.removeChild(container);
      }, 4500);
    }
  };

  global.SmritiBulbuliMascot = BulbuliMascot;
})(typeof window !== "undefined" ? window : globalThis);
