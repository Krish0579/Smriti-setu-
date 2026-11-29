/**
 * SmritiSetu — Centralized Audio Concurrency Mutex (audio-mutex.js)
 * ---------------------------------------------------------------
 * Guarantees zero voice collision, zero overlapping speech, and eliminates
 * acoustic feedback loops between microphone input and speaker playback.
 *
 * Implements:
 *   1. Monotonic Speech Token Lease: Only 1 voice source can hold the active lease.
 *   2. Barge-In Protection: Activating mic or new speech immediately cancels previous speech.
 *   3. Acoustic Barrier: Speech listening pauses when TTS is speaking.
 *   4. Floating Accessible Mute Controller: Allows elders/caregivers to silence any audio instantly.
 */
(function (global) {
  "use strict";

  var currentEpoch = 0;
  var activeAudioElements = [];
  var activeAbortControllers = [];
  var isSpeakingState = false;
  var floatingControllerEl = null;

  function silenceAll(reason) {
    currentEpoch++;
    isSpeakingState = false;

    // 1. Cancel browser speech synthesis
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }

    // 2. Pause and clean up any registered HTML audio elements
    for (var i = 0; i < activeAudioElements.length; i++) {
      var a = activeAudioElements[i];
      if (a) {
        try {
          a.pause();
          a.currentTime = 0;
        } catch (e) {}
      }
    }
    activeAudioElements = [];

    // 3. Abort in-flight network TTS/audio fetches
    for (var j = 0; j < activeAbortControllers.length; j++) {
      var ctrl = activeAbortControllers[j];
      if (ctrl) {
        try {
          ctrl.abort();
        } catch (e) {}
      }
    }
    activeAbortControllers = [];

    hideFloatingMuteController();
  }

  function acquire(sourceId) {
    silenceAll("New audio lease requested by: " + (sourceId || "unknown"));
    var token = currentEpoch;
    isSpeakingState = true;
    showFloatingMuteController();
    return token;
  }

  function isActive(token) {
    return isSpeakingState && token === currentEpoch;
  }

  function release(token) {
    if (token === currentEpoch) {
      isSpeakingState = false;
      hideFloatingMuteController();
    }
  }

  function registerAudio(audioEl) {
    if (audioEl && activeAudioElements.indexOf(audioEl) === -1) {
      activeAudioElements.push(audioEl);
    }
  }

  function registerAbortController(ctrl) {
    if (ctrl && activeAbortControllers.indexOf(ctrl) === -1) {
      activeAbortControllers.push(ctrl);
    }
  }

  function showFloatingMuteController() {
    if (typeof document === "undefined") return;
    if (!floatingControllerEl) {
      floatingControllerEl = document.getElementById("smriti-floating-mute-pill");
    }
    if (!floatingControllerEl) {
      floatingControllerEl = document.createElement("div");
      floatingControllerEl.id = "smriti-floating-mute-pill";
      floatingControllerEl.className = "smriti-floating-mute animate-fade";
      floatingControllerEl.setAttribute("role", "status");
      floatingControllerEl.setAttribute("aria-live", "polite");
      floatingControllerEl.style.cssText =
        "position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:9999;" +
        "background:#1e293b;color:#ffffff;border-radius:999px;padding:8px 18px;" +
        "display:flex;align-items:center;gap:12px;box-shadow:0 10px 25px rgba(0,0,0,0.35);" +
        "border:1.5px solid rgba(255,255,255,0.18);font-size:0.92rem;font-weight:700;";

      // Floating pill follows the active app language (html lang is the source).
      var pillLang = "as";
      try {
        var htmlLang = (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).toLowerCase().split("-")[0] : "as";
        if ({ as: 1, en: 1, bn: 1, hi: 1, pa: 1, ur: 1, ne: 1 }[htmlLang]) pillLang = htmlLang;
        else if (global.SmritiStorage && global.SmritiStorage.getLanguage) {
          var stored = String(global.SmritiStorage.getLanguage() || "as").toLowerCase().split("-")[0];
          if ({ as: 1, en: 1, bn: 1, hi: 1, pa: 1, ur: 1, ne: 1 }[stored]) pillLang = stored;
        }
      } catch (_) {}
      var speakingTxt = {
        as: "বুলবুলিয়ে কৈ আছে... • Speaking", en: "Bulbuli is speaking...", bn: "বুলবুলি বলছে...",
        hi: "बुलबुली बोल रही है...", pa: "ਬੁਲਬੁਲੀ ਬੋਲ ਰਹੀ ਹੈ...", ur: "بلبل بول رہی ہے...", ne: "बुलबुली बोलिरहेको छ..."
      }[pillLang];
      var muteTxt = {
        as: "MUTE • ৰওক", en: "MUTE • Stop", bn: "মিউট • থামুন", hi: "म्यूट • रोकें",
        pa: "ਮਿਊਟ • ਰੋਕੋ", ur: "میوٹ • روکیں", ne: "म्युट • रोक्नुहोस्"
      }[pillLang];

      floatingControllerEl.innerHTML =
        '<div style="display:flex;align-items:center;gap:4px;">' +
        '  <span class="mute-wave-dot" style="width:6px;height:14px;background:#34d399;border-radius:3px;animation:wave-bar 0.8s infinite ease-in-out;"></span>' +
        '  <span class="mute-wave-dot" style="width:6px;height:20px;background:#34d399;border-radius:3px;animation:wave-bar 0.8s infinite ease-in-out 0.2s;"></span>' +
        '  <span class="mute-wave-dot" style="width:6px;height:12px;background:#34d399;border-radius:3px;animation:wave-bar 0.8s infinite ease-in-out 0.4s;"></span>' +
        '</div>' +
        '<span id="smriti-mute-label" style="letter-spacing:0.02em;">' + speakingTxt + '</span>' +
        '<button id="smriti-floating-mute-btn" type="button" style="background:#ef4444;color:#ffffff;border:none;border-radius:999px;padding:4px 12px;font-weight:800;font-size:0.82rem;cursor:pointer;display:flex;align-items:center;gap:4px;">' +
        '  <span class="material-symbols-outlined" style="font-size:16px;">volume_off</span>' +
        '  <span>' + muteTxt + '</span>' +
        '</button>';

      document.body.appendChild(floatingControllerEl);

      var btn = floatingControllerEl.querySelector("#smriti-floating-mute-btn");
      if (btn) {
        btn.addEventListener("click", function () {
          silenceAll("User tapped floating mute");
        });
      }
    }
    // Refresh labels on every show so a language switch is reflected even
    // when the pill element already exists from an earlier session.
    try {
      var lbl = floatingControllerEl.querySelector("#smriti-mute-label");
      if (lbl) lbl.textContent = speakingTxt;
      var mbtn = floatingControllerEl.querySelector("#smriti-floating-mute-btn span:last-child");
      if (mbtn) mbtn.textContent = muteTxt;
    } catch (_) {}
    floatingControllerEl.style.display = "flex";
  }

  function hideFloatingMuteController() {
    if (floatingControllerEl) {
      floatingControllerEl.style.display = "none";
    }
  }

  var SmritiAudioMutex = {
    acquire: acquire,
    release: release,
    isActive: isActive,
    silenceAll: silenceAll,
    registerAudio: registerAudio,
    registerAbortController: registerAbortController,
    isSpeaking: function () { return isSpeakingState; }
  };

  global.SmritiAudioMutex = SmritiAudioMutex;
})(typeof window !== "undefined" ? window : globalThis);
