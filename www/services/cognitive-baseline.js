/**
 * SmritiSetu — Personal Cognitive Baseline Calculator (cognitive-baseline.js)
 * ---------------------------------------------------------------------------
 * Computes an individual elder's personal rolling baseline (7-day and 30-day)
 * for accuracy, reaction latency, and behavioral volatility.
 *
 * IMPORTANT ARCHITECTURAL DISTINCTION:
 * The personal baseline is a feature normalization layer, NOT the predictive
 * model itself. It normalizes individual elder variance so that predictive
 * models can accurately measure relative longitudinal shifts without bias
 * from an elder's baseline motor speed or natural pacing.
 */
(function (global) {
  "use strict";

  var SmritiBaseline = {
    /**
     * Retrieve the current personal baseline for the active patient
     */
    getCurrentBaseline: function () {
      if (!global.SmritiStorage) {
        return {
          totalSessionsCount: 0,
          rolling7Day: { meanAccuracy: 0.82, stdAccuracy: 0.10, meanReactionTimeMs: 2400, stdReactionTimeMs: 550, volatility: 0.07 },
          rolling30Day: { meanAccuracy: 0.80, stdAccuracy: 0.12, meanReactionTimeMs: 2500, stdReactionTimeMs: 600, volatility: 0.08 }
        };
      }
      return global.SmritiStorage.getBaseline();
    },

    /**
     * Compute statistics from a list of telemetry sessions
     */
    computeWindowStats: function (sessions) {
      if (!sessions || sessions.length === 0) {
        return {
          meanAccuracy: 0.80,
          stdAccuracy: 0.10,
          meanReactionTimeMs: 2500,
          stdReactionTimeMs: 500,
          volatility: 0.08,
          count: 0
        };
      }

      var n = sessions.length;
      var accSum = 0;
      var rtSum = 0;

      for (var i = 0; i < n; i++) {
        accSum += (sessions[i].accuracy || 0);
        rtSum += (sessions[i].reaction_time_mean_ms || 2500);
      }

      var meanAcc = accSum / n;
      var meanRt = rtSum / n;

      var accVarSum = 0;
      var rtVarSum = 0;
      for (var j = 0; j < n; j++) {
        var aDiff = (sessions[j].accuracy || 0) - meanAcc;
        var rDiff = (sessions[j].reaction_time_mean_ms || 2500) - meanRt;
        accVarSum += aDiff * aDiff;
        rtVarSum += rDiff * rDiff;
      }

      var stdAcc = Math.max(0.05, Math.sqrt(accVarSum / Math.max(1, n - 1)));
      var stdRt = Math.max(100, Math.sqrt(rtVarSum / Math.max(1, n - 1)));

      // Day-to-day volatility (mean absolute diff between successive sessions)
      var accDiffSum = 0;
      if (n >= 2) {
        for (var k = 1; k < n; k++) {
          accDiffSum += Math.abs((sessions[k].accuracy || 0) - (sessions[k - 1].accuracy || 0));
        }
      }
      var volatility = n >= 2 ? (accDiffSum / (n - 1)) : 0.06;

      return {
        meanAccuracy: Math.round(meanAcc * 1000) / 1000,
        stdAccuracy: Math.round(stdAcc * 1000) / 1000,
        meanReactionTimeMs: Math.round(meanRt * 10) / 10,
        stdReactionTimeMs: Math.round(stdRt * 10) / 10,
        volatility: Math.round(volatility * 1000) / 1000,
        count: n
      };
    },

    /**
     * Ingest a new session and recalculate personal baseline windows
     */
    updateWithRecord: function (newRecord) {
      if (!global.SmritiStorage) return;

      var history = global.SmritiStorage.getTelemetryHistory();
      var now = Date.now();
      var ms7d = 7 * 24 * 60 * 60 * 1000;
      var ms30d = 30 * 24 * 60 * 60 * 1000;

      var recent7d = [];
      var recent30d = [];

      for (var i = 0; i < history.length; i++) {
        var rec = history[i];
        var t = new Date(rec.timestamp_utc).getTime();
        if (now - t <= ms7d) {
          recent7d.push(rec);
        }
        if (now - t <= ms30d) {
          recent30d.push(rec);
        }
      }

      var stats7 = this.computeWindowStats(recent7d);
      var stats30 = this.computeWindowStats(recent30d);

      var updatedBaseline = {
        patientId: newRecord.patient_id,
        updatedAt: new Date().toISOString(),
        totalSessionsCount: history.length,
        rolling7Day: stats7,
        rolling30Day: stats30
      };

      global.SmritiStorage.saveBaseline(updatedBaseline);
      return updatedBaseline;
    },

    /**
     * Compute normalized Z-scores of a session against personal baseline
     */
    computeZScores: function (record) {
      var base = this.getCurrentBaseline();
      var r7 = base.rolling7Day || {};
      var meanAcc = r7.meanAccuracy || 0.82;
      var stdAcc = Math.max(0.04, r7.stdAccuracy || 0.10);

      var meanRt = r7.meanReactionTimeMs || 2400;
      var stdRt = Math.max(150, r7.stdReactionTimeMs || 550);

      var zAcc = ((record.accuracy || 0) - meanAcc) / stdAcc;
      var zRt = ((record.reaction_time_mean_ms || 2400) - meanRt) / stdRt;

      return {
        zAccuracy: Math.round(zAcc * 100) / 100,
        zReactionTime: Math.round(zRt * 100) / 100,
        baselineMeanAcc: meanAcc,
        baselineMeanRt: meanRt
      };
    }
  };

  global.SmritiBaseline = SmritiBaseline;
})(typeof window !== "undefined" ? window : globalThis);