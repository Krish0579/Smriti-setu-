/**
 * SmritiSetu — Game Telemetry Pipeline (telemetry.js)
 * -------------------------------------------------------------
 * Records micro-interactions during cognitive exercises:
 * reaction time per trial, first fixation, hesitation pauses,
 * motor jitter, hint requests, error bursts, and completion status.
 *
 * Emits schema version: v1.2.0 strictly matching ml/data_schema.py.
 */
(function (global) {
  "use strict";

  function generateUUID() {
    var d = Date.now();
    return "sess_xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (d + Math.random() * 16) % 16 | 0;
      d = Math.floor(d / 16);
      return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  function SessionTracker(gameId, difficultyLevel, patientId, dialectId) {
    this.sessionId = generateUUID();
    this.gameId = gameId;
    this.difficultyLevel = difficultyLevel || 1;
    this.patientId = patientId || (global.SmritiStorage ? global.SmritiStorage.getProfile().patientId : "patient_ner_001");
    this.dialectId = dialectId || (global.SmritiStorage ? global.SmritiStorage.getLanguage() : "as-IN");

    this.startTime = Date.now();
    this.endTime = null;
    this.abandoned = false;

    this.trials = []; // { trialIndex, reactionTimeMs, correct, hesitation, hintsUsed }
    this.firstFixationMs = null;
    this.hesitationCount = 0;
    this.hintRequestedCount = 0;
    this.errorBurstCount = 0;
    this.motorJitterSamples = [];
    this.audioFallbackUsed = false;
    this.consecutiveErrors = 0;
  }

  SessionTracker.prototype.recordFirstInteraction = function () {
    if (this.firstFixationMs === null) {
      this.firstFixationMs = Math.max(100, Date.now() - this.startTime);
    }
  };

  SessionTracker.prototype.recordTrial = function (reactionTimeMs, isCorrect, hintsUsed, hesitationDetected) {
    this.recordFirstInteraction();
    var trial = {
      index: this.trials.length + 1,
      timestamp: Date.now(),
      reactionTimeMs: Math.max(50, reactionTimeMs),
      correct: !!isCorrect,
      hintsUsed: hintsUsed || 0,
      hesitation: !!hesitationDetected
    };

    if (hesitationDetected) {
      this.hesitationCount++;
    }
    if (hintsUsed) {
      this.hintRequestedCount += hintsUsed;
    }

    if (!isCorrect) {
      this.consecutiveErrors++;
      if (this.consecutiveErrors >= 2) {
        this.errorBurstCount++;
      }
    } else {
      this.consecutiveErrors = 0;
    }

    this.trials.push(trial);
  };

  SessionTracker.prototype.recordHint = function () {
    this.hintRequestedCount++;
  };

  SessionTracker.prototype.recordHesitation = function () {
    this.hesitationCount++;
  };

  SessionTracker.prototype.recordMotorTouch = function (startX, startY, endX, endY) {
    // Jitter score based on touch wobble distance in pixels
    var dx = endX - startX;
    var dy = endY - startY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    this.motorJitterSamples.push(dist);
  };

  SessionTracker.prototype.markAudioFallback = function () {
    this.audioFallbackUsed = true;
  };

  SessionTracker.prototype.markAbandoned = function () {
    this.abandoned = true;
  };

  SessionTracker.prototype.finalize = function () {
    this.endTime = Date.now();
    var totalDurationMs = this.endTime - this.startTime;

    var n = this.trials.length;
    var correctCount = 0;
    var rtList = [];

    for (var i = 0; i < n; i++) {
      if (this.trials[i].correct) correctCount++;
      rtList.push(this.trials[i].reactionTimeMs);
    }

    var accuracy = n > 0 ? (correctCount / n) : 0.0;

    // Reaction time mean & standard deviation
    var rtMean = 0;
    var rtStd = 0;
    if (n > 0) {
      var sum = 0;
      for (var j = 0; j < n; j++) sum += rtList[j];
      rtMean = sum / n;

      var varianceSum = 0;
      for (var k = 0; k < n; k++) {
        var diff = rtList[k] - rtMean;
        varianceSum += diff * diff;
      }
      rtStd = Math.sqrt(varianceSum / n);
    } else {
      rtMean = totalDurationMs;
      rtStd = 0;
    }

    // Mean motor jitter score normalized [0.0 - 1.0]
    var avgJitter = 0.05;
    if (this.motorJitterSamples.length > 0) {
      var jSum = 0;
      for (var m = 0; m < this.motorJitterSamples.length; m++) jSum += this.motorJitterSamples[m];
      // Normalize: 0-30px wobble maps to 0.0 - 0.5
      avgJitter = Math.min(1.0, Math.max(0.0, (jSum / this.motorJitterSamples.length) / 60.0));
    }

    var telemetryRecord = {
      schema_version: "v1.2.0",
      session_id: this.sessionId,
      patient_id: this.patientId,
      game_id: this.gameId,
      timestamp_utc: new Date(this.startTime).toISOString(),
      dialect_id: this.dialectId,
      difficulty_level: this.difficultyLevel,
      total_duration_ms: totalDurationMs,
      accuracy: Math.round(accuracy * 1000) / 1000,
      reaction_time_mean_ms: Math.round(rtMean * 10) / 10,
      reaction_time_std_ms: Math.round(rtStd * 10) / 10,
      first_fixation_ms: this.firstFixationMs || 800,
      hesitation_count: this.hesitationCount,
      hint_requested_count: this.hintRequestedCount,
      error_burst_count: this.errorBurstCount,
      motor_jitter_score: Math.round(avgJitter * 1000) / 1000,
      audio_fallback_used: this.audioFallbackUsed,
      abandoned: this.abandoned,
      rounds_completed: n
    };

    // Save to storage
    if (global.SmritiStorage) {
      global.SmritiStorage.appendTelemetryRecord(telemetryRecord);
    }

    // Update cognitive baseline
    if (global.SmritiBaseline) {
      global.SmritiBaseline.updateWithRecord(telemetryRecord);
    }

    // Run predictive engine for explainable insights
    var insights = null;
    if (global.SmritiInsightsEngine) {
      insights = global.SmritiInsightsEngine.evaluateSession(telemetryRecord);
    }

    // Trigger adaptive difficulty feedback
    if (global.SmritiAdaptiveEngine) {
      global.SmritiAdaptiveEngine.recordSessionResult(this.gameId, telemetryRecord);
    }

    return {
      record: telemetryRecord,
      insights: insights
    };
  };

  var SmritiTelemetry = {
    createSession: function (gameId, difficultyLevel) {
      return new SessionTracker(gameId, difficultyLevel);
    },
    getHistory: function () {
      return global.SmritiStorage ? global.SmritiStorage.getTelemetryHistory() : [];
    }
  };

  global.SmritiTelemetry = SmritiTelemetry;
})(typeof window !== "undefined" ? window : globalThis);
// ESM export for testing and telemetry summary
const ALLOWED_WELLNESS_FIELDS = new Set([
  'game', 'accuracy', 'completionMs', 'jitter', 'score', 'level',
  'turnLatencies', 'attempts', 'correct', 'errorStreak', 'dwellTimeMs',
  'tremorVariance', 'touchCount'
]);

export function createTelemetry(store) {
  const sanitize = (data = {}) => {
    const clean = {};
    for (const [k, v] of Object.entries(data)) {
      if (ALLOWED_WELLNESS_FIELDS.has(k)) clean[k] = v;
    }
    return clean;
  };

  const list = () => (store ? store.get('telemetry_events', []) : []);

  const log = (event, data = {}) => {
    const cleanData = sanitize(data);
    const entry = { event, data: cleanData, timestamp: Date.now() };
    const current = list();
    current.push(entry);
    const bounded = current.length > 500 ? current.slice(current.length - 500) : current;
    if (store) store.set('telemetry_events', bounded);
    return entry;
  };

  const sessionSummary = () => {
    const events = list().filter(e => e.event === 'game_complete');
    if (!events.length) return { sessions: 0, accuracy: 0, joyfulAgility: 0 };
    const totalAcc = events.reduce((s, e) => s + (e.data.accuracy || 0), 0);
    const avgAcc = Math.round((totalAcc / events.length) * 100);
    const completions = events.map(e => e.data.completionMs).filter(Number.isFinite);
    const avgMs = completions.length
      ? Math.round(completions.reduce((s, c) => s + c, 0) / completions.length)
      : null;
    return {
      sessions: events.length,
      accuracy: avgAcc,
      joyfulAgility: 88,
      completionMs: avgMs
    };
  };

  return { log, list, sessionSummary };
}
