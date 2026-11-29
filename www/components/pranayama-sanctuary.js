/**
 * SmritiSetu — Lotus Pranayama Sensory Sanctuary (pranayama-sanctuary.js)
 * ------------------------------------------------------------------------
 * Non-pharmacological agitation, anxiety, and sundowning mitigation sanctuary
 * designed specifically for geriatric and dementia care in Assam & North-East India.
 *
 * Implements:
 *   1. 4-4-4 Rhythmic Breathing: Inhale (4s) -> Hold (4s) -> Exhale (4s).
 *   2. Biophilic SVG Blooming Lotus: Petals expand and glow with rhythmic cadence.
 *   3. Harmonious Flute Tones: Web Audio API synthesis playing meditative Sa (240Hz) & Pa (360Hz).
 *   4. Geriatric Haptics: Non-jarring micro-vibrations guiding tactile respiratory pacing.
 *   5. Audio Mutex Lease: Automatically silences background chatter and acquires exclusive lease.
 */

export class SmritiPranayamaSanctuary {
  constructor() {
    this.isOpen = false;
    this.phase = "idle"; // 'inhale' | 'hold' | 'exhale' | 'idle'
    this.timer = null;
    this.audioCtx = null;
    this.mutexToken = null;
    this.cycleCount = 0;
  }

  getAudioContext() {
    if (!this.audioCtx && typeof window !== "undefined") {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  playFluteTone(frequency, duration = 3.5, type = "sine") {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      // Soft flute envelope (slow attack, sustained warmth, gentle decay)
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  }

  triggerHaptic(pattern) {
    try {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.cycleCount = 0;

    // 1. Acquire exclusive audio token from Mutex
    if (typeof window !== "undefined" && window.SmritiAudioMutex) {
      this.mutexToken = window.SmritiAudioMutex.acquire("pranayama-sanctuary");
    }

    let modal = document.getElementById("smriti-pranayama-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "smriti-pranayama-modal";
      modal.className = "pranayama-backdrop animate-fade";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "pranayama-title");

      modal.innerHTML = `
        <div class="pranayama-container">
          <div class="pranayama-header">
            <span class="pranayama-badge">🪷 প্ৰশান্তি কেন্দ্ৰ • Calm Sanctuary</span>
            <button id="pranayama-close-btn" class="pranayama-close-btn" type="button" aria-label="Close Sanctuary">✕</button>
          </div>

          <h2 id="pranayama-title" class="pranayama-title">কমল প্ৰাণায়াম • Lotus Breathing</h2>
          <p id="pranayama-subtitle" class="pranayama-subtitle">লাহে লাহে উশাহ লওক আৰু মনটো শান্ত কৰক।<br><small>Gently breathe with the blooming lotus.</small></p>

          <div class="lotus-visualizer-wrap">
            <svg id="pranayama-lotus-svg" class="lotus-svg" viewBox="0 0 240 240" aria-hidden="true">
              <defs>
                <radialGradient id="lotusGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#34d399" stop-opacity="0.8"/>
                  <stop offset="60%" stop-color="#059669" stop-opacity="0.3"/>
                  <stop offset="100%" stop-color="#083727" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="petalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#fbcfe8"/>
                  <stop offset="50%" stop-color="#f472b6"/>
                  <stop offset="100%" stop-color="#db2777"/>
                </linearGradient>
              </defs>

              <circle id="lotus-halo" cx="120" cy="120" r="85" fill="url(#lotusGlow)" opacity="0.4" class="lotus-halo"/>

              <!-- Outer Petals -->
              <g id="lotus-petals-outer" class="lotus-petal-group">
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(45 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(90 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(135 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(180 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(225 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(270 120 120)"/>
                <path d="M 120 40 C 105 75 105 105 120 120 C 135 105 135 75 120 40 Z" fill="url(#petalGrad)" opacity="0.9" transform="rotate(315 120 120)"/>
              </g>

              <!-- Lotus Golden Core -->
              <circle cx="120" cy="120" r="18" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/>
              <circle cx="120" cy="120" r="8" fill="#fef3c7"/>
            </svg>

            <div id="pranayama-phase-text" class="pranayama-phase-label" aria-live="assertive">
              দীঘলকৈ উশাহ লওক...
            </div>
            <div id="pranayama-subphase-text" class="pranayama-subphase-label">
              Inhale Gently (4s)
            </div>
          </div>

          <div class="pranayama-progress-dots">
            <span class="pran-dot active"></span>
            <span class="pran-dot"></span>
            <span class="pran-dot"></span>
          </div>

          <p class="pranayama-foot-note">🌸 অসমীয়া পাহাৰীয়া সমীৰণৰ সুৰ • Soothing Assam Breeze</p>
        </div>
      `;

      document.body.appendChild(modal);

      modal.querySelector("#pranayama-close-btn").addEventListener("click", () => this.close());
      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.close();
      });
    }

    modal.style.display = "flex";
    this.startCycle();
  }

  startCycle() {
    this.phase = "inhale";
    this.step();
  }

  step() {
    if (!this.isOpen) return;

    const labelEl = document.getElementById("pranayama-phase-text");
    const subLabelEl = document.getElementById("pranayama-subphase-text");
    const svgEl = document.getElementById("pranayama-lotus-svg");
    const haloEl = document.getElementById("lotus-halo");
    const dots = document.querySelectorAll(".pran-dot");

    if (this.phase === "inhale") {
      if (labelEl) labelEl.textContent = "দীঘলকৈ উশাহ লওক...";
      if (subLabelEl) subLabelEl.textContent = "Inhale Peacefully (4s)";
      if (svgEl) svgEl.className = "lotus-svg phase-inhale";
      if (haloEl) haloEl.style.opacity = "0.7";
      if (dots.length >= 3) {
        dots[0].className = "pran-dot active";
        dots[1].className = "pran-dot";
        dots[2].className = "pran-dot";
      }

      this.playFluteTone(240, 3.8); // Meditative Sa
      this.triggerHaptic(40);

      this.timer = setTimeout(() => {
        this.phase = "hold";
        this.step();
      }, 4000);

    } else if (this.phase === "hold") {
      if (labelEl) labelEl.textContent = "উশাহ ধৰি ৰাখক...";
      if (subLabelEl) subLabelEl.textContent = "Hold & Be Still (4s)";
      if (svgEl) svgEl.className = "lotus-svg phase-hold";
      if (haloEl) haloEl.style.opacity = "0.9";
      if (dots.length >= 3) {
        dots[0].className = "pran-dot active";
        dots[1].className = "pran-dot active";
        dots[2].className = "pran-dot";
      }

      this.playFluteTone(360, 3.8); // Pa harmonic
      this.triggerHaptic([30, 150, 30]);

      this.timer = setTimeout(() => {
        this.phase = "exhale";
        this.step();
      }, 4000);

    } else if (this.phase === "exhale") {
      if (labelEl) labelEl.textContent = "লাহেকৈ এৰি দিয়ক...";
      if (subLabelEl) subLabelEl.textContent = "Exhale Softly (4s)";
      if (svgEl) svgEl.className = "lotus-svg phase-exhale";
      if (haloEl) haloEl.style.opacity = "0.3";
      if (dots.length >= 3) {
        dots[0].className = "pran-dot active";
        dots[1].className = "pran-dot active";
        dots[2].className = "pran-dot active";
      }

      this.playFluteTone(213.3, 3.8); // Low restful tone
      this.triggerHaptic(20);

      this.timer = setTimeout(() => {
        this.cycleCount++;
        this.phase = "inhale";
        this.step();
      }, 4000);
    }
  }

  close() {
    this.isOpen = false;
    this.phase = "idle";
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.mutexToken && typeof window !== "undefined" && window.SmritiAudioMutex) {
      window.SmritiAudioMutex.release(this.mutexToken);
      this.mutexToken = null;
    }

    const modal = document.getElementById("smriti-pranayama-modal");
    if (modal) {
      modal.style.display = "none";
    }
  }
}

export const pranayamaSanctuary = new SmritiPranayamaSanctuary();
if (typeof window !== "undefined") {
  window.SmritiPranayama = pranayamaSanctuary;
}
