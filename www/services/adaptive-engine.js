/**
 * SmritiSetu — Adaptive Difficulty Calibration Engine (adaptive-engine.js)
 * ------------------------------------------------------------------------
 * Manages game difficulty across sessions with a strict 3-session stabilization rule:
 *   1. Level increases (e.g. Level 1 -> Level 2) ONLY when an elder demonstrates
 *      >= 85% accuracy across 3 consecutive sessions in that game type.
 *   2. Level decreases immediately (Level L -> L-1) if accuracy drops below 50%
 *      or if repeated error bursts/frustration are detected, protecting elder dignity.
 *   3. Prevents sudden erratic fluctuations; difficulty ranges safely between 1 and 5.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "smriti_adaptive_levels";

  function getLevels() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {
        memory_match: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        sequence_recall: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        object_naming: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        routine_recall: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        music_memory: { currentLevel: 1, consecutiveHighScores: 0, history: [] }
      };
    } catch (e) {
      return {
        memory_match: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        sequence_recall: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        object_naming: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        routine_recall: { currentLevel: 1, consecutiveHighScores: 0, history: [] },
        music_memory: { currentLevel: 1, consecutiveHighScores: 0, history: [] }
      };
    }
  }

  function saveLevels(levels) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(levels));
    } catch (e) {}
  }

  var SmritiAdaptiveEngine = {
    getLevel: function (gameId) {
      var levels = getLevels();
      var state = levels[gameId] || { currentLevel: 1 };
      return state.currentLevel || 1;
    },

    getState: function (gameId) {
      var levels = getLevels();
      return levels[gameId] || { currentLevel: 1, consecutiveHighScores: 0, history: [] };
    },

    /**
     * Record completed game session and evaluate 3-session stabilization rule
     */
    recordSessionResult: function (gameId, record) {
      var levels = getLevels();
      if (!levels[gameId]) {
        levels[gameId] = { currentLevel: 1, consecutiveHighScores: 0, history: [] };
      }

      var state = levels[gameId];
      var acc = record.accuracy || 0.0;
      var levelChanged = 0; // +1, -1, or 0
      var previousLevel = state.currentLevel;

      state.history.push({
        accuracy: acc,
        level: state.currentLevel,
        date: new Date().toISOString()
      });
      if (state.history.length > 20) state.history.shift();

      // Rule 1: Step down if struggling (< 50% or error bursts >= 2)
      if (acc < 0.50 || record.error_burst_count >= 2) {
        state.consecutiveHighScores = 0;
        if (state.currentLevel > 1) {
          state.currentLevel--;
          levelChanged = -1;
        }
      }
      // Rule 2: Consecutive high score check (>= 85%)
      else if (acc >= 0.85) {
        state.consecutiveHighScores++;
        // Requires 3 consecutive high-scoring sessions to progress
        if (state.consecutiveHighScores >= 3) {
          if (state.currentLevel < 5) {
            state.currentLevel++;
            levelChanged = 1;
          }
          state.consecutiveHighScores = 0; // Reset after promotion
        }
      }
      // Moderate performance maintains level, resets consecutive high counter
      else {
        state.consecutiveHighScores = 0;
      }

      saveLevels(levels);

      return {
        gameId: gameId,
        previousLevel: previousLevel,
        currentLevel: state.currentLevel,
        consecutiveHighScores: state.consecutiveHighScores,
        neededForNextLevel: Math.max(0, 3 - state.consecutiveHighScores),
        levelChanged: levelChanged
      };
    },

    resetGameLevel: function (gameId) {
      var levels = getLevels();
      if (levels[gameId]) {
        levels[gameId].currentLevel = 1;
        levels[gameId].consecutiveHighScores = 0;
        saveLevels(levels);
      }
    },

    setLevel: function (gameId, level) {
      var levels = getLevels();
      if (!levels[gameId]) {
        levels[gameId] = { currentLevel: 1, consecutiveHighScores: 0, history: [] };
      }
      levels[gameId].currentLevel = Math.max(1, Math.min(5, Math.floor(Number(level) || 1)));
      saveLevels(levels);
      return levels[gameId].currentLevel;
    }
  };

  global.SmritiAdaptiveEngine = SmritiAdaptiveEngine;
})(typeof window !== "undefined" ? window : globalThis);
// ESM exports for testing and adaptive game pacing
export function assessFatigue(latencies = []) {
  if (!latencies || latencies.length < 4) return { fatigued: false, ratio: 1.0 };
  const first = latencies[0];
  const last = latencies[latencies.length - 1];
  const rise = first > 0 ? (last - first) / first : 0;
  const half = Math.floor(latencies.length / 2);
  const firstHalf = latencies.slice(0, half);
  const secondHalf = latencies.slice(half);
  const avg1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const avg2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
  const avgRatio = avg1 > 0 ? avg2 / avg1 : 1.0;
  const fatigued = rise >= 0.4 || avgRatio >= 1.3;
  return {
    fatigued,
    ratio: Math.max(rise + 1, avgRatio)
  };
}

export function adaptDifficulty(params = {}) {
  const sessions = params.sessions ?? 0;
  const level = params.level ?? 1;
  const accuracy = params.accuracy ?? 0.8;
  const completionMs = params.completionMs ?? 10000;
  const baselineMs = params.baselineMs ?? completionMs;
  const latencies = params.latencies || [];

  if (sessions < 3) {
    return {
      level: 1,
      calibrating: true,
      decision: 'CALIBRATING',
      reason: 'calibration-window'
    };
  }

  if (latencies.length) {
    const fatigue = assessFatigue(latencies);
    if (fatigue.fatigued) {
      return {
        level: Math.max(1, level - 1),
        calibrating: false,
        decision: 'EASE',
        reason: 'fatigue-guard'
      };
    }
  }

  if (accuracy >= 0.9 && completionMs <= baselineMs) {
    return {
      level: Math.min(5, level + 1),
      calibrating: false,
      decision: 'PROMOTE',
      reason: 'high-accuracy'
    };
  }

  if (accuracy < 0.6) {
    return {
      level: Math.max(1, level - 1),
      calibrating: false,
      decision: 'EASE',
      reason: 'low-accuracy'
    };
  }

  return {
    level,
    calibrating: false,
    decision: 'MAINTAIN',
    reason: 'steady-performance'
  };
}
