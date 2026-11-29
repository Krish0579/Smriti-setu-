/**
 * SmritiSetu — UI/UX Animation Orchestrator (animation-engine.js)
 * -------------------------------------------------------------
 * Bridges GSAP and Lenis into the SmritiSetu React & SPA architecture.
 * Enforces WCAG 2.1 AAA reduced-motion compliance, provides 60fps
 * staggered entrances, spring micro-interactions, biophilic floating
 * petal physics, and smooth inertial page transitions.
 */
(function (global) {
  "use strict";

  var lenisInstance = null;
  var isReducedMotion = false;

  try {
    if (typeof window !== "undefined" && window.matchMedia) {
      isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
  } catch (e) {}

  function initLenis() {
    if (isReducedMotion) return;
    if (typeof global.Lenis === "function" && !lenisInstance && typeof window !== "undefined") {
      try {
        lenisInstance = new global.Lenis({
          duration: 1.1,
          smoothWheel: true,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }
        });
      } catch (e) {
        console.warn("[SmritiAnimation] Lenis initialization skipped:", e.message);
      }
    }
  }

  var SmritiAnimation = {
    init: function () {
      initLenis();
    },

    getLenis: function () {
      return lenisInstance;
    },

    /**
     * Staggers entrance of children cards or list items using GSAP
     */
    staggerEntrance: function (container, selector, delay) {
      if (!container || isReducedMotion || !global.gsap) return;
      var targets = container.querySelectorAll(selector || ".animate-fade, .game-select-card, .choice-btn, .song-card, .voice-msg-card, .card-interactive");
      if (!targets || !targets.length) return;

      global.gsap.fromTo(
        targets,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.05,
          delay: delay || 0.02,
          ease: "power2.out"
        }
      );
    },

    /**
     * Smooth spring micro-interaction on button or card tap
     */
    springTap: function (el, callback) {
      if (!el || !global.gsap || isReducedMotion) {
        if (typeof callback === "function") callback();
        return;
      }

      global.gsap.fromTo(
        el,
        { scale: 1 },
        {
          scale: 0.95,
          duration: 0.1,
          ease: "power1.inOut",
          onComplete: function () {
            global.gsap.to(el, {
              scale: 1,
              duration: 0.22,
              ease: "back.out",
              onComplete: callback
            });
          }
        }
      );
    },

    /**
     * Biophilic Kopou flower / lotus petal float physics
     */
    floatPetals: function (container, count) {
      if (!container || isReducedMotion || !global.gsap) return;
      var total = count || 6;
      var petalSymbols = ["🌸", "🪷", "🍃", "✨"];

      for (var i = 0; i < total; i++) {
        var p = document.createElement("div");
        p.className = "floating-biophilic-petal";
        p.innerText = petalSymbols[i % petalSymbols.length];
        p.style.cssText =
          "position:absolute;pointer-events:none;z-index:9;font-size:" + (18 + Math.random() * 14) + "px;" +
          "left:" + (10 + Math.random() * 80) + "%;top:" + (10 + Math.random() * 50) + "%;opacity:0;";
        container.appendChild(p);

        var destX = (Math.random() - 0.5) * 80;
        var destY = -40 - Math.random() * 60;
        var destRot = (Math.random() - 0.5) * 60;

        (function (petal) {
          global.gsap.fromTo(
            petal,
            { opacity: 0, scale: 0.4, x: 0, y: 0, rotate: 0 },
            {
              opacity: 0.85,
              scale: 1.1,
              x: destX,
              y: destY,
              rotate: destRot,
              duration: 1.6 + Math.random() * 0.8,
              ease: "power1.out",
              onComplete: function () {
                global.gsap.to(petal, {
                  opacity: 0,
                  y: destY - 30,
                  duration: 0.8,
                  ease: "power1.in",
                  onComplete: function () {
                    if (petal.parentNode) petal.parentNode.removeChild(petal);
                  }
                });
              }
            }
          );
        })(p);
      }
    },

    /**
     * Page transition when switching surface
     */
    pageTransition: function (container, onComplete) {
      if (!container || !global.gsap || isReducedMotion) {
        if (typeof onComplete === "function") onComplete();
        return;
      }

      global.gsap.fromTo(
        container,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
          onComplete: onComplete
        }
      );
    }
  };

  global.SmritiAnimation = SmritiAnimation;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { SmritiAnimation.init(); });
    } else {
      SmritiAnimation.init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
