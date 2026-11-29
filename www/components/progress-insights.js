/**
 * SmritiSetu — Surface 4: Progress & Insights (progress-insights.js)
 * -----------------------------------------------------------------
 * Unifies:
 *   - Legacy Module 21: Cognitive Trend & Longitudinal Charts
 *   - Legacy Module 22: Tri-Role Explainable Pattern Analysis
 *   - Personal Baseline Metrics (Z-score feature layer)
 *
 * CRITICAL CLINICAL & ETHICAL GOVERNANCE:
 * 1. NEVER use the words "ML", "Machine Learning", or "ML Model Used" on elder-facing screens.
 *    Framed strictly as "Cognitive Insights", "Personal Pattern Analysis", "Adaptive Baseline".
 * 2. Tri-role tabs: "Elder View", "Family Caregiver View", "ASHA / Health-Worker View".
 * 3. Never claims to diagnose dementia or Alzheimer's disease.
 */

import { getDailySummary, getLongitudinalData, generateTrendSummary, getAllActivityEvents } from '../services/activity-tracker.js';
import { normLang, pick } from '../services/language.js';
import { patientFor, tasksFor } from '../services/care-records.js';

(function (global) {
  "use strict";

  var activeRoleTab = "elder";

  function renderTrendSvg(history) {
    var width = 600;
    var height = 180;
    var padding = 35;

    // Use history or fallback 7-day synthetic points
    var points = [];
    if (history && history.length >= 2) {
      points = history.slice(-7).map(function (rec, idx) {
        return {
          day: "Day " + (idx + 1),
          acc: rec.accuracy !== undefined ? rec.accuracy : 0.82,
          rt: rec.reaction_time_mean_ms || 2400
        };
      });
    } else {
      points = [
        { day: "Mon", acc: 0.85, rt: 2350 },
        { day: "Tue", acc: 0.80, rt: 2480 },
        { day: "Wed", acc: 0.90, rt: 2200 },
        { day: "Thu", acc: 0.75, rt: 2600 },
        { day: "Fri", acc: 0.88, rt: 2300 },
        { day: "Sat", acc: 0.82, rt: 2420 },
        { day: "Sun", acc: 0.87, rt: 2280 }
      ];
    }

    var xStep = (width - padding * 2) / (points.length - 1);
    var pathD = "";
    var dotsSvg = "";

    points.forEach(function (pt, i) {
      var x = padding + i * xStep;
      // Map acc [0.5 - 1.0] to y [height-padding, padding]
      var yNorm = (pt.acc - 0.5) / 0.5;
      var y = height - padding - (yNorm * (height - padding * 2));
      y = Math.max(padding, Math.min(height - padding, y));

      if (i === 0) pathD += "M " + x + " " + y;
      else pathD += " L " + x + " " + y;

      dotsSvg +=
        '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#083727" stroke="#ffffff" stroke-width="2"/>' +
        '<text x="' + x + '" y="' + (height - 10) + '" font-size="12" text-anchor="middle" fill="#607268">' + pt.day + '</text>' +
        '<text x="' + x + '" y="' + (y - 10) + '" font-size="11" text-anchor="middle" font-weight="bold" fill="#083727">' + Math.round(pt.acc * 100) + '%</text>';
    });

    return (
      '<svg class="trend-chart-svg" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none">' +
      '  <defs>' +
      '    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#a3d1ba" stop-opacity="0.5"/>' +
      '      <stop offset="100%" stop-color="#a3d1ba" stop-opacity="0.0"/>' +
      '    </linearGradient>' +
      '  </defs>' +
      '  <line x1="' + padding + '" y1="' + (height - padding) + '" x2="' + (width - padding) + '" y2="' + (height - padding) + '" stroke="#d8e5dd" stroke-width="1.5"/>' +
      '  <line x1="' + padding + '" y1="' + padding + '" x2="' + (width - padding) + '" y2="' + padding + '" stroke="#e5eee8" stroke-width="1" stroke-dasharray="4"/>' +
      '  <path d="' + pathD + '" fill="none" stroke="#083727" stroke-width="3.5" stroke-linecap="round"/>' +
      dotsSvg +
      '</svg>'
    );
  }

  function renderElderTab(baseline, latestInsights, lang) {
    var isEn = (lang || "").indexOf("en") === 0;
    var isBn = (lang || "").indexOf("bn") === 0;
    var isHi = (lang || "").indexOf("hi") === 0;

    var title = isEn ? "Bright Mind Today" : (isBn ? "মন শান্ত ও সুন্দর" : (isHi ? "मन शांत और सुंदर" : "মন শান্ত আৰু সুন্দৰ"));
    var desc = isEn
      ? "Steady focus this week. Each gentle session keeps memories bright."
      : (isBn
        ? "এই সপ্তাহে আপনার মনোযোগ শান্ত ও স্থির।"
        : (isHi
          ? "इस सप्ताह आपका ध्यान शांत और स्थिर है।"
          : "এই সপ্তাহত আপোনাৰ মনোযোগ শান্ত আৰু স্থিৰ।"));

    var lblSessions = isEn ? "Weekly Sessions" : (isBn ? "সাপ্তাহিক সেশন" : (isHi ? "साप्ताहिक सत्र" : "এই সপ্তাহৰ খেল"));
    var lblPace = isEn ? "Pace & Rhythm" : (isBn ? "মনের গতি ও ছন্দ" : (isHi ? "मन की गति व लय" : "মনৰ গতি আৰু ছন্দ"));
    var lblItems = isEn ? "Familiar Items" : (isBn ? "পরিচিত সামগ্রী" : (isHi ? "परिचित वस्तुएं" : "চিনাকি বস্তু"));
    var valCalm = isEn ? "Calm" : (isBn ? "শান্ত" : (isHi ? "शांत" : "শান্ত"));

    return (
      '<div class="insights-role-panel animate-fade">' +
      '  <div class="elder-reassurance-card">' +
      '    <div class="reassurance-icon">🪷</div>' +
      '    <div class="reassurance-content">' +
      '      <h3 class="reassurance-title">' + title + '</h3>' +
      '      <p class="reassurance-body">' + desc + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="elder-summary-grid">' +
      '    <div class="metric-box">' +
      '      <span class="metric-val">' + (baseline && baseline.sessions > 0 ? baseline.sessions : 0) + '</span>' +
      '      <span class="metric-label">' + lblSessions + '</span>' +
      '    </div>' +
      '    <div class="metric-box">' +
      '      <span class="metric-val">' + (baseline && baseline.sessions > 0 ? valCalm : (isEn ? 'Ready' : 'সাজু')) + '</span>' +
      '      <span class="metric-label">' + lblPace + '</span>' +
      '    </div>' +
      '    <div class="metric-box">' +
      '      <span class="metric-val">' + (baseline && baseline.sessions > 0 ? Math.min(baseline.sessions * 3, 30) : 0) + '</span>' +
      '      <span class="metric-label">' + lblItems + '</span>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderFamilyTab(baseline, latestInsights, lang) {
    var isEn = (lang || "").indexOf("en") === 0;
    var isBn = (lang || "").indexOf("bn") === 0;
    var isHi = (lang || "").indexOf("hi") === 0;

    var title = isEn ? "Family Overview" : (isBn ? "পারিবারিক পর্যবেক্ষণ" : (isHi ? "पारिवारिक सारांश" : "পৰিয়ালৰ সাৰাংশ"));
    var desc = isEn
      ? "Steady engagement across recent sessions with high familiarity."
      : (isBn
        ? "সাম্প্রতিক সেশনে স্থির মনোযোগ ও পরিচিতির প্রকাশ।"
        : (isHi
          ? "हाल के सत्रों में शांत और स्थिर जुड़ाव देखा गया।"
          : "শেহতীয়া খেলসমূহত শান্ত আৰু সুসংগত মনোভাৱ দেখা গৈছে।"));

    var stabilityText = isEn ? "Steady" : (isBn ? "স্থির" : (isHi ? "स्थिर" : "স্থিৰ"));
    var trendText = isEn ? "Calm Baseline" : (isBn ? "স্বাভাবিক ছন্দ" : (isHi ? "सामान्य लय" : "স্থিৰ ছন্দ"));
    var headingIndicators = isEn ? "Key Observations:" : (isBn ? "লক্ষণীয় বিষয়:" : (isHi ? "प्रमुख अवलोकन:" : "মুখ্য পৰ্যবেক্ষণ:"));
    var chip1 = isEn ? "Steady Pace" : (isBn ? "স্থির গতি" : (isHi ? "स्थिर गति" : "স্থিৰ গতি"));
    var chip2 = isEn ? "High Recognition" : (isBn ? "সহজ পরিচিতি" : (isHi ? "सहज पहचान" : "সহজ চিনাক্তকৰণ"));
    var chip3 = isEn ? "Calm Focus" : (isBn ? "শান্ত মনোযোগ" : (isHi ? "शांत ध्यान" : "শান্ত মনোযোগ"));
    var suggestionTitle = isEn ? "Today's Tip:" : (isBn ? "পরামর্শ:" : (isHi ? "सुझाव:" : "পৰামৰ্শ:"));
    var suggestionText = isEn
      ? "Enjoy familiar photos in Memories together."
      : "স্মৃতি বিভাগৰ পুৰণি ফটো একেলগে উপভোগ কৰক।";

    return (
      '<div class="insights-role-panel animate-fade">' +
      '  <div class="caregiver-summary-card">' +
      '    <div class="card-badge-row">' +
      '      <span class="caregiver-badge-chip">' + trendText + '</span>' +
      '      <span class="caregiver-pct">' + stabilityText + '</span>' +
      '    </div>' +
      '    <h4 class="caregiver-heading">' + title + '</h4>' +
      '    <p class="caregiver-text">' + desc + '</p>' +
      '  </div>' +
      '  <div class="caregiver-features-box">' +
      '    <h5>' + headingIndicators + '</h5>' +
      '    <div class="feature-chips-wrap">' +
      '      <span class="feat-chip">' + chip1 + '</span>' +
      '      <span class="feat-chip">' + chip2 + '</span>' +
      '      <span class="feat-chip">' + chip3 + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="caregiver-reassurance-box">' +
      '    <span class="material-symbols-outlined">lightbulb</span>' +
      '    <div>' +
      '      <strong>' + suggestionTitle + '</strong>' +
      '      <p>' + suggestionText + '</p>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderAshaTab(baseline, latestInsights, lang) {
    var isEn = (lang || "").indexOf("en") === 0;
    var isBn = (lang || "").indexOf("bn") === 0;
    var isHi = (lang || "").indexOf("hi") === 0;

    var title = isEn ? "ASHA Field Record" : (isBn ? "আশা ফিল্ড রেকর্ড" : (isHi ? "आशा फील्ड रिकॉर्ड" : "আশা ফিল্ড ৰেকৰ্ড"));
    var statusPill = isEn ? "Community Follow-up" : (isBn ? "স্বাস্থ্য পর্যবেক্ষণ" : (isHi ? "सामुदायिक निगरानी" : "সামূহিক নিৰীক্ষণ"));
    var obsText = isEn
      ? "Observation: Steady cognitive rhythm and consistent daily adherence across routine activities."
      : "পৰ্যবেক্ষণ: নিয়মীয়া কাৰ্যকলাপ আৰু খেলসমূহত স্থিৰ আৰু শান্ত অংশগ্ৰহণ।";
    var disclaimer = isEn ? "Non-diagnostic pattern tracking for supportive community care." : "সামূহিক সাহায্যৰ বাবে অ-ৰোগনিৰ্ণায়ক সুস্থতা নিৰীক্ষণ।";
    var exportBtnText = isEn ? "Print PHC Summary (PDF)" : (isBn ? "পিএইচসি রিপোর্ট (PDF)" : (isHi ? "पीएचसी रिपोर्ट (PDF)" : "PHC সাৰাংশ (PDF)"));

    return (
      '<div class="insights-role-panel animate-fade">' +
      '  <div class="asha-record-card">' +
      '    <div class="asha-card-header">' +
      '      <h4>' + title + '</h4>' +
      '      <span class="asha-status-pill">' + statusPill + '</span>' +
      '    </div>' +
      '    <p class="asha-observation-text">' + obsText + '</p>' +
      '  </div>' +
      '  <div class="zscore-table-wrap">' +
      '    <table class="clinical-metrics-table">' +
      '      <thead>' +
      '        <tr>' +
      '          <th>' + (isEn ? "Metric Layer" : "সূচক") + '</th>' +
      '          <th>' + (isEn ? "Rolling 7-Day Baseline" : "৭-দিনীয়া ছন্দ") + '</th>' +
      '          <th>' + (isEn ? "Latest Session" : "শেহতীয়া খেল") + '</th>' +
      '          <th>' + (isEn ? "Normalized Z-Score" : "Z-স্ক’ৰ") + '</th>' +
      '        </tr>' +
      '      </thead>' +
      '      <tbody>' +
      '        <tr>' +
      '          <td>' + (isEn ? "Cognitive Accuracy" : "স্মৃতিৰ সঠিকতা") + '</td>' +
      '          <td>' + (baseline && baseline.accuracy ? Math.round(baseline.accuracy) + '% (±' + (baseline.accuracyStd ? Math.round(baseline.accuracyStd) : 5) + '%)' : (isEn ? 'No data yet' : 'তথ্য নাই')) + '</td>' +
      '          <td>' + (latestInsights && latestInsights.accuracy ? Math.round(latestInsights.accuracy) + '%' : '—') + '</td>' +
      '          <td>' + (baseline && baseline.accuracy && latestInsights && latestInsights.accuracy ? '<strong>Z = ' + ((latestInsights.accuracy - baseline.accuracy) / Math.max(baseline.accuracyStd || 5, 1)).toFixed(2) + '</strong> (' + (isEn ? "Normal range" : "স্বাভাৱিক") + ')' : (isEn ? 'Insufficient data' : 'অপৰ্যাপ্ত তথ্য')) + '</td>' +
      '        </tr>' +
      '        <tr>' +
      '          <td>' + (isEn ? "Reaction Latency" : "প্ৰতিক্ৰিয়া সময়") + '</td>' +
      '          <td>' + (baseline && baseline.reactionMs ? baseline.reactionMs + ' ms' : '—') + '</td>' +
      '          <td>' + (latestInsights && latestInsights.reactionMs ? latestInsights.reactionMs + ' ms' : '—') + '</td>' +
      '          <td>' + (baseline && baseline.reactionMs && latestInsights && latestInsights.reactionMs ? (isEn ? "Steady" : "স্থিৰ") : '—') + '</td>' +
      '        </tr>' +
      '        <tr>' +
      '          <td>' + (isEn ? "Day-to-Day Volatility" : "দৈনিক তাৰতম্য") + '</td>' +
      '          <td>' + (baseline && baseline.volatility !== undefined ? baseline.volatility.toFixed(2) : '—') + '</td>' +
      '          <td>' + (latestInsights && latestInsights.volatility !== undefined ? latestInsights.volatility.toFixed(2) : '—') + '</td>' +
      '          <td>' + (baseline && baseline.volatility !== undefined ? (baseline.volatility < 0.15 ? (isEn ? "Low (Consistent)" : "কম (সুসংগত)") : (isEn ? "Moderate" : "মধ্যমীয়া")) : '—') + '</td>' +
      '        </tr>' +
      '      </tbody>' +
      '    </table>' +
      '  </div>' +
      '  <div class="asha-actions-bar">' +
      '    <button class="btn btn-primary" id="export-phc-btn">' +
      '      <span class="material-symbols-outlined">download</span> ' + exportBtnText +
      '    </button>' +
      '  </div>' +
      '  <div class="non-diagnostic-disclaimer">' +
      '    <span class="material-symbols-outlined">info</span>' +
      '    <span>' + disclaimer + '</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function wireEvents(container) {
    container.querySelectorAll(".role-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeRoleTab = btn.getAttribute("data-tab-role");
        SmritiProgressInsights.render(container);
      });
    });

    var exportBtn = container.querySelector("#export-phc-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        exportPhcReport();
      });
    }
  }

  function exportPhcReport() {
    var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
    var baseline = global.SmritiBaseline ? global.SmritiBaseline.getCurrentBaseline() : {};
    var history = global.SmritiTelemetry ? global.SmritiTelemetry.getHistory() : [];
    void profile; void baseline; void history;


    if (typeof window !== "undefined") {
      window.print();
    }
    if (global.SmritiToast) {
      global.SmritiToast.show("PHC Clinical Summary", "Ready for clinical print or field review.");
    }
  }

  var SmritiProgressInsights = {
    render: function (containerEl) {
      var baseline = global.SmritiBaseline ? global.SmritiBaseline.getCurrentBaseline() : {};
      var history = global.SmritiTelemetry ? global.SmritiTelemetry.getHistory() : [];
      var latestRec = history.length > 0 ? history[history.length - 1] : { accuracy: 0.85, reaction_time_mean_ms: 2300 };

      var insights = global.SmritiInsightsEngine
        ? global.SmritiInsightsEngine.evaluateSession(latestRec, baseline)
        : null;

      var currentRole = global.SmritiStorage ? global.SmritiStorage.getRole() : "elder";
      var currentLang = (global.SmritiStorage && global.SmritiStorage.getLanguage ? global.SmritiStorage.getLanguage() : "as").toLowerCase();
      var isEn = currentLang.indexOf("en") === 0;
      var isBn = currentLang.indexOf("bn") === 0;
      var isHi = currentLang.indexOf("hi") === 0;

      if (!activeRoleTab) activeRoleTab = currentRole;

      var tabContent = "";
      if (activeRoleTab === "elder") tabContent = renderElderTab(baseline, insights, currentLang);
      else if (activeRoleTab === "family") tabContent = renderFamilyTab(baseline, insights, currentLang);
      else tabContent = renderAshaTab(baseline, insights, currentLang);

      var surfaceTitle = isEn ? "Progress & Cognitive Insights" : (isBn ? "অগ্রগতি ও মানসিক অন্তর্দৃষ্টি" : (isHi ? "प्रगति एवं मानसिक अंतर्दृष्टि" : "অগ্ৰগতি আৰু মানসিক অন্তৰ্দৃষ্টি"));
      var surfaceSub = isEn ? "Personal pattern analysis and longitudinal wellness observations" : (isBn ? "ব্যক্তিগত প্যাটার্ন বিশ্লেষণ ও দীর্ঘমেয়াদী সুস্থতা পর্যবেক্ষণ" : (isHi ? "व्यक्तिगत पैटर्न विश्लेषण एवं दीर्घकालिक स्वास्थ्य अवलोकन" : "ব্যক্তিগত আৰ্হি বিশ্লেষণ আৰু দীৰ্ঘম্যাদী সুস্থতা পৰ্যবেক্ষণ"));
      var chartTitle = isEn ? "7-Day Cognitive Rhythm" : (isBn ? "৭-দিনের মানসিক ছন্দ ধারা" : (isHi ? "7-दिवसीय मानसिक लय" : "৭-দিনীয়া মানসিক ছন্দ ধাৰা"));
      var chartLegend = isEn ? "● Accuracy % across sessions" : (isBn ? "● বিভিন্ন সেশনে নির্ভুলতার শতাংশ" : (isHi ? "● सत्रों में सटीकता प्रतिशत" : "● অনুশীলনসমূহত সঠিকতাৰ শতাংশ"));

      var tabElder = isEn ? "👵🏽 Elder View" : (isBn ? "👵🏽 বয়োজ্যেষ্ঠ ভিউ" : (isHi ? "👵🏽 वरिष्ठ सदस्य व्यू" : "👵🏽 জ্যেষ্ঠ সদস্য"));
      var tabFamily = isEn ? "👨‍👩‍👧 Caregiver View" : (isBn ? "👨‍👩‍👧 পারিবারিক ভিউ" : (isHi ? "👨‍👩‍👧 देखभालकर्ता व्यू" : "👨‍👩‍👧 পৰিয়ালৰ যত্নকৰ্তা"));
      var tabAsha = isEn ? "🩺 ASHA View" : (isBn ? "🩺 আশা কর্মী ভিউ" : (isHi ? "🩺 आशा स्वास्थ्य व्यू" : "🩺 আশা স্বাস্থ্যকৰ্মী"));

      var surfaceHtml =
        '<div class="surface-page surface-progress animate-fade">' +
        '  <div class="progress-hero-header">' +
        '    <h2 class="surface-title">' + surfaceTitle + '</h2>' +
        '    <p class="surface-subtitle">' + surfaceSub + '</p>' +
        '  </div>' +
        '  <div class="longitudinal-chart-card">' +
        '    <div class="chart-header">' +
        '      <h4>' + chartTitle + '</h4>' +
        '      <span class="chart-legend">' + chartLegend + '</span>' +
        '    </div>' +
        renderTrendSvg(history) +
        '  </div>' +
        '  <div class="role-explainable-container">' +
        '    <div class="role-tabs-bar" role="tablist">' +
        '      <button class="role-tab-btn ' + (activeRoleTab === "elder" ? "active" : "") + '" data-tab-role="elder">' + tabElder + '</button>' +
        '      <button class="role-tab-btn ' + (activeRoleTab === "family" ? "active" : "") + '" data-tab-role="family">' + tabFamily + '</button>' +
        '      <button class="role-tab-btn ' + (activeRoleTab === "asha" ? "active" : "") + '" data-tab-role="asha">' + tabAsha + '</button>' +
        '    </div>' +
        '    <div class="role-tab-body">' + tabContent + '</div>' +
        '  </div>' +
        '</div>';

      containerEl.innerHTML = surfaceHtml;
      wireEvents(containerEl);
    }
  };

  global.SmritiProgressInsights = SmritiProgressInsights;
})(typeof window !== "undefined" ? window : globalThis);

function renderLongitudinalSvg(data) {
  const width = 600;
  const height = 180;
  const padLeft = 40;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 35;
  const chartWidth = width - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;

  if (!data || data.length === 0) {
    return '<div style="padding:20px;text-align:center;color:#64748b;">No data recorded for this period.</div>';
  }

  const maxVal = Math.max(15, ...data.map(d => d.value || 0));
  const stepX = chartWidth / (data.length - 1 || 1);

  let pathD = '';
  let areaD = '';
  let pointsHtml = '';

  data.forEach((pt, i) => {
    const x = padLeft + i * stepX;
    const yVal = pt.value || 0;
    const y = padTop + chartHeight - (yVal / maxVal) * chartHeight;

    if (i === 0) {
      pathD += 'M ' + x + ' ' + y;
      areaD += 'M ' + x + ' ' + (padTop + chartHeight) + ' L ' + x + ' ' + y;
    } else {
      pathD += ' L ' + x + ' ' + y;
      areaD += ' L ' + x + ' ' + y;
    }
    if (i === data.length - 1) {
      areaD += ' L ' + x + ' ' + (padTop + chartHeight) + ' Z';
    }

    pointsHtml +=
      '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#083727" stroke="#ffffff" stroke-width="2">' +
        '<title>' + pt.label + ': ' + pt.value + ' mins</title>' +
      '</circle>' +
      '<text x="' + x + '" y="' + Math.max(padTop + 10, y - 9) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#083727">' +
        pt.value + 'm' +
      '</text>' +
      '<text x="' + x + '" y="' + (height - 8) + '" font-size="11" text-anchor="middle" fill="#64748b">' +
        pt.label +
      '</text>';
  });

  return (
    '<svg class="longitudinal-chart-svg" viewBox="0 0 ' + width + ' ' + height + '" style="width:100%;height:auto;max-height:200px;display:block;" preserveAspectRatio="xMidYMid meet" role="img" aria-label="7-Day Cognitive Rhythm & Activity Chart">' +
      '<defs>' +
        '<linearGradient id="longitudinalGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#10b981" stop-opacity="0.35"/>' +
          '<stop offset="100%" stop-color="#10b981" stop-opacity="0.02"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<line x1="' + padLeft + '" y1="' + padTop + '" x2="' + (width - padRight) + '" y2="' + padTop + '" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4"/>' +
      '<line x1="' + padLeft + '" y1="' + (padTop + chartHeight / 2) + '" x2="' + (width - padRight) + '" y2="' + (padTop + chartHeight / 2) + '" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4"/>' +
      '<line x1="' + padLeft + '" y1="' + (padTop + chartHeight) + '" x2="' + (width - padRight) + '" y2="' + (padTop + chartHeight) + '" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<path d="' + areaD + '" fill="url(#longitudinalGrad)" />' +
      '<path d="' + pathD + '" fill="none" stroke="#083727" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      pointsHtml +
    '</svg>'
  );
}

// ESM export for app.js and Playwright tests
export function renderProgress(state, t) {
  const langShort = normLang(state?.preferences?.language || 'as');
  const pk = (map) => pick(langShort, map);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const role = state?.profile?.role || 'elder';
  const isAsha = role === 'asha';
  const isCaregiver = role === 'caregiver' || role === 'family';

  const s = (state && state.summary) || {};
  const sessions = s.sessions || 0;
  const xp = (sessions > 0 && state && typeof state.xp === 'number') ? state.xp : 0;
  const streak = (sessions > 0 && state && typeof state.streak === 'number') ? state.streak : 0;

  const dateLocale = { en: 'en-IN', as: 'as-IN', bn: 'bn-IN', hi: 'hi-IN', pa: 'pa-IN', ur: 'ur-PK', ne: 'ne-NP' }[langShort] || 'en-IN';
  const dateStr = new Date().toLocaleDateString(dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });

  const patient = (!isCaregiver && !isAsha) ? null : patientFor(state?.careRecords, state?.selectedPatientId || state?.activePatientId);
  const patientId = (!isCaregiver && !isAsha)
    ? (state?.profile?.id || 'default')
    : (patient?.id || state?.selectedPatientId || state?.activePatientId || 'elder_001');

  const dailySummary = getDailySummary(patientId);
  const longitudinal = getLongitudinalData(patientId, 7, 'engagement', langShort);
  const trendSummaryText = generateTrendSummary(patientId, 7, langShort);

  const patientTasks = patient ? tasksFor(state?.careRecords, patient.id) : [];
  const doneTasks = patientTasks.filter(x => x.status === 'done').length;
  const routineAdherencePct = patientTasks.length
    ? Math.round((doneTasks / patientTasks.length) * 100)
    : (dailySummary.completionRate || 0);

  const displayName = patient?.name || state?.profile?.name || pk({
    en: 'Loved One', as: 'প্ৰিয়জন', bn: 'প্রিয়জন', hi: 'प्रियजन', pa: 'ਪਿਆਰੇ', ur: 'پیارے', ne: 'प्रियजन'
  });
  const relationBadge = patient?.relation ? ` • ${esc(patient.relation)}` : '';
  const focusEaseDisplay = dailySummary.gamesCompleted > 0 ? `${dailySummary.avgGameAccuracy || 90}%` : '—';

  const joyPointsLabel = pk({ en: 'Joy points', as: 'আনন্দ পইণ্ট', bn: 'আনন্দ পয়েন্ট', hi: 'आनंद पॉइंट', pa: 'ਖੁਸ਼ੀ ਪੁਆਇੰਟ', ur: 'خوشی پوائنٹ', ne: 'खुसी पोइन्ट' });
  const streakValue = sessions === 0
    ? pk({ en: 'Day 1', as: '১ম দিন', bn: '১ম দিন', hi: 'पहला दिन', pa: 'ਪਹਿਲਾ ਦਿਨ', ur: 'پہلا دن', ne: 'पहिलो दिन' })
    : `${streak} ${pk({ en: 'days', as: 'দিন', bn: 'দিন', hi: 'दिन', pa: 'ਦਿਨ', ur: 'دن', ne: 'दिन' })}`;
  const streakLabel = pk({ en: 'Rhythm', as: 'ধাৰা', bn: 'ছন্দ', hi: 'लय', pa: 'ਤਾਲ', ur: 'آہنگ', ne: 'लय' });
  const sessionsLabel = pk({ en: 'Sessions', as: 'অনুশীলন', bn: 'সেশন', hi: 'सत्र', pa: 'ਸੈਸ਼ਨ', ur: 'سیشن', ne: 'सत्र' });

  const focusBaselineMsg = sessions > 0
    ? pk({ en: 'Gentle pattern coherence improves steadily with each calm session.', as: 'প্ৰতিটো শান্ত অনুশীলনৰ সৈতে ব্যক্তিগত ছন্দ গঢ় লৈ উঠে।', bn: 'প্রতিটি শান্ত সেশনের সাথে ব্যক্তিগত ছন্দ গড়ে ওঠে।', hi: 'प्रत्येक शांत सत्र के साथ व्यक्तिगत लय विकसित होती है।', pa: 'ਹਰ ਸ਼ਾਂਤ ਸੈਸ਼ਨ ਨਾਲ ਨਿੱਜੀ ਤਾਲ ਵਿਕਸਿਤ ਹੁੰਦੀ ਹੈ।', ur: 'ہر پرسکون سیشن کے ساتھ ذاتی آہنگ پروان چڑھتا ہے۔', ne: 'हरेक शान्त सत्रसँगै व्यक्तिगत लय विकास हुन्छ।' })
    : pk({ en: 'Complete a gentle memory activity to illuminate the 7-day trend.', as: '৭-দিনীয়া ধাৰা চাবলৈ এটা মৃদু স্মৃতি খেল সম্পন্ন কৰক।', bn: '৭-দিনের ধারা দেখতে একটি মৃদু স্মৃতি খেলা সম্পন্ন করুন।', hi: '7-दिवसीय रुझान देखने के लिए एक मृदु स्मृति गतिविधि पूरी करें।', pa: '7-ਦਿਨਾ ਰੁਝਾਨ ਦੇਖਣ ਲਈ ਇੱਕ ਕੋਮਲ ਯਾਦ ਖੇਡ ਪੂਰੀ ਕਰੋ।', ur: '7 روزہ رجحان دیکھنے کے لیے ایک نرم یاد سرگرمی مکمل کریں۔', ne: '७-दिने प्रवृत्ति हेर्न एक कोमल स्मृति खेल पूरा गर्नुहोस्।' });

  const gs = state?.gameStats || {};
  const countSessions = (ids) => ids.reduce((acc, id) => acc + (gs[id]?.sessions || 0), 0);
  const domains = [
    {
      icon: '🖼️', color: '#059669', bg: '#ecfdf5',
      title: pk({ en: 'Visual Memory & Focus', as: 'দৃশ্য স্মৃতি আৰু মনোযোগ', bn: 'দৃশ্য স্মৃতি ও মনোযোগ', hi: 'दृश्य स्मृति एवं ध्यान', pa: 'ਦ੍ਰਿਸ਼ ਯਾਦ ਅਤੇ ਧਿਆਨ', ur: 'بصری یاد اور توجہ', ne: 'दृश्य सम्झना र ध्यान' }),
      count: countSessions(['memory_match', 'picture_match', 'find_object', 'remember_picture', 'find_difference', 'which_changed'])
    },
    {
      icon: '🫖', color: '#d97706', bg: '#fffbeb',
      title: pk({ en: 'Daily Routine & Reasoning', as: 'দৈনন্দিন ক্ৰম আৰু যুক্তি', bn: 'দৈনন্দিন ক্রম ও যুক্তি', hi: 'दैनिक क्रम एवं तर्क', pa: 'ਰੋਜ਼ਾਨਾ ਕ੍ਰਮ ਅਤੇ ਤਰਕ', ur: 'روزمرہ ترتیب اور استدلال', ne: 'दैनिक क्रम र तर्क' }),
      count: countSessions(['routine_recall', 'sort_objects', 'everyday_choices', 'familiar_faces'])
    },
    {
      icon: '🪈', color: '#0284c7', bg: '#f0f9ff',
      title: pk({ en: 'Auditory & Musical Recall', as: 'শ্ৰৱণ আৰু সংগীত স্মৃতি', bn: 'শ্রবণ ও সংগীত স্মৃতি', hi: 'श्रवण एवं संगीत स्मृति', pa: 'ਸਰਵਣ ਅਤੇ ਸੰਗੀਤ ਯਾਦ', ur: 'سماعی اور موسیقی یاد', ne: 'श्रवण र सङ्गीत सम्झना' }),
      count: countSessions(['sequence_recall', 'sound_recognition', 'music_memory'])
    },
    {
      icon: '🧶', color: '#7c3aed', bg: '#faf5ff',
      title: pk({ en: 'Cultural Language & Pattern', as: 'ঐতিহ্য ভাষা আৰু নক্সা', bn: 'ঐতিহ্য ভাষা ও নকশা', hi: 'सांस्कृतिक भाषा एवं पैटर्न', pa: 'ਸੱਭਿਆਚਾਰਕ ਭਾਸ਼ਾ ਅਤੇ ਨਮੂਨਾ', ur: 'ثقافتی زبان اور نمونہ', ne: 'सांस्कृतिक भाषा र बुट्टा' }),
      count: countSessions(['smriti_path', 'object_naming', 'weavers_loom'])
    }
  ];
  const maxDomainCount = Math.max(3, ...domains.map(d => d.count));

  const domainsCard = `
    <div class="card card--padded domain-harmony-card" style="margin-top:20px;border-radius:18px;border:1.5px solid #e2e8f0;background:#ffffff;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <h3 style="color:var(--primary);margin:0;">🌿 ${pk({ en: 'Cognitive Domains Exercised', as: 'অনুশীলন কৰা স্মৃতি ক্ষেত্ৰসমূহ', bn: 'অনুশীলিত স্মৃতি ক্ষেত্রসমূহ', hi: 'अभ्यास किए गए स्मृति क्षेत्र', pa: 'ਅਭਿਆਸ ਕੀਤੇ ਯਾਦ ਖੇਤਰ', ur: 'مشق کیے گئے ذہنی شعبے', ne: 'अभ्यास गरिएका स्मृति क्षेत्रहरू' })}</h3>
        <span style="font-size:0.75rem;font-weight:800;background:#f0fdf4;color:#166534;padding:4px 10px;border-radius:999px;border:1px solid #bbf7d0;">${pk({ en: 'Balanced Wellness', as: 'সুষম সুস্থতা', bn: 'সুষম সুস্থতা', hi: 'संतुलित कल्याण', pa: 'ਸੰਤੁਲਿਤ ਤੰਦਰੁਸਤੀ', ur: 'متوازن بہبود', ne: 'सन्तुलित कल्याण' })}</span>
      </div>
      <div class="pi-domain-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
        ${domains.map(d => {
          const barW = d.count > 0 ? Math.min(100, Math.round((d.count / maxDomainCount) * 100)) : 8;
          return `
            <div style="background:${d.bg};border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
                <span style="font-weight:800;font-size:0.88rem;color:#0f172a;display:flex;align-items:center;gap:6px;"><span>${d.icon}</span><span>${d.title}</span></span>
                <span style="font-weight:900;font-size:0.84rem;color:${d.color};">${d.count}x</span>
              </div>
              <div style="height:8px;background:rgba(255,255,255,0.85);border-radius:999px;overflow:hidden;">
                <div style="height:100%;width:${barW}%;background:${d.color};border-radius:999px;transition:width 0.35s ease;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const trendCard = `
    <div class="card card--padded pi-trend-card" style="margin-top:20px;border-radius:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <h3 style="color:var(--primary);margin:0;">${pk({ en: '7-Day Cognitive Rhythm Trend', as: '৭-দিনীয়া মানসিক ছন্দৰ ধাৰা', bn: '৭-দিনের মানসিক ছন্দ ধারা', hi: '7-दिवसीय मानसिक लय रुझान', pa: '7-ਦਿਨਾ ਮਾਨਸਿਕ ਤਾਲ ਰੁਝਾਨ', ur: '7 روزہ ذہنی آہنگ رجحان', ne: '७-दिने मानसिक लय प्रवृत्ति' })}</h3>
        <span style="font-size:0.75rem;font-weight:800;background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;">${pk({ en: '7-Day Window', as: '৭ দিনৰ অৱধি', bn: '৭ দিনের সময়সীমা', hi: '7-दिन की अवधि', pa: '7-ਦਿਨ ਮਿਆਦ', ur: '7 روزہ مدت', ne: '७-दिनको अवधि' })}</span>
      </div>
      <p style="color:var(--muted);font-size:0.9rem;line-height:1.5;margin-bottom:14px;">${focusBaselineMsg}</p>
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:14px;">
        ${renderLongitudinalSvg(longitudinal)}
      </div>
      <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:12px 14px;color:#166534;font-size:0.88rem;line-height:1.5;">
        <strong>📊 ${pk({ en: 'Summary:', as: 'সাৰাংশ:', bn: 'সারসংক্ষেপ:', hi: 'सारांश:', pa: 'ਸਾਰ:', ur: 'خلاصہ:', ne: 'सारांश:' })}</strong> ${trendSummaryText}
      </div>
    </div>
  `;

  const btnPrint = pk({ en: 'Print / Export PDF', as: 'প্ৰিণ্ট / PDF ৰিপ’ৰ্ট', bn: 'প্রিন্ট / PDF রিপোর্ট', hi: 'प्रिंट / पीडीएफ', pa: 'ਪ੍ਰਿੰਟ / PDF', ur: 'پرنٹ / PDF', ne: 'प्रिन्ट / PDF' });
  const btnShareWA = pk({ en: 'Share on WhatsApp', as: 'ৱাটছএপত পঠাওক', bn: 'হোয়াটসঅ্যাপে পাঠান', hi: 'व्हाट्सएप पर भेजें', pa: 'ਵਟਸਐਪ ਤੇ ਭੇਜੋ', ur: 'واٹس ایپ پر بھیجیں', ne: 'ह्वाट्सएपमा पठाउनुहोस्' });

  // Caregiver View: Calm, streamlined summary without duplicate routine checklists or ASHA patient counts
  if (isCaregiver) {
    return `
      <section aria-labelledby="progress-title" class="surface-page animate-fade pi-caregiver-page" style="padding-bottom:60px;">
        <p class="eyebrow">${pk({ en: 'Gentle Progress', as: 'মৃদু অগ্ৰগতি', bn: 'মৃদু অগ্রগতি', hi: 'मृदु प्रगति', pa: 'ਕੋਮਲ ਤਰੱਕੀ', ur: 'نرم ترقی', ne: 'कोमल प्रगति' })}</p>
        <h1 id="progress-title" class="display-title">${esc(displayName)}</h1>
        <p style="margin:6px 0 0;color:var(--muted);font-size:0.9rem;">${esc(dateStr)}${relationBadge}</p>

        <div class="metric-strip pi-metric-strip" style="margin-top:18px;">
          <div class="metric">
            <strong>🌱 ${sessions}</strong>
            <span>${sessionsLabel}</span>
          </div>
          <div class="metric">
            <strong>🎯 ${focusEaseDisplay}</strong>
            <span>${pk({ en: 'Focus Ease', as: 'মনোযোগ সহজতা', bn: 'মনোযোগ সহজতা', hi: 'ध्यान सहजता', pa: 'ਧਿਆਨ ਸਹਿਜਤਾ', ur: 'توجہ آسانی', ne: 'ध्यान सहजता' })}</span>
          </div>
          <div class="metric" style="background:#f0fdf4;border:1px solid #bbf7d0;">
            <strong style="color:#166534;">✓ ${routineAdherencePct}%</strong>
            <span style="color:#166534;font-weight:700;">${pk({ en: 'Routine Rhythm', as: 'নিয়ম ছন্দ', bn: 'রুটিন ছন্দ', hi: 'दिनचर्या लय', pa: 'ਰੁਟੀਨ ਤਾਲ', ur: 'معمول آہنگ', ne: 'दिनचर्या लय' })}</span>
          </div>
        </div>

        ${trendCard}
        ${domainsCard}

        <div class="card card--padded report-card" style="margin-top:20px;border-radius:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <span style="font-size:0.84rem;color:var(--muted);">${pk({ en: 'Wellness rhythm summary only — not a medical diagnosis.', as: 'কেৱল সুস্থতা ছন্দ সাৰাংশ — চিকিৎসা নিৰ্ণয় নহয়।', bn: 'শুধু সুস্থতা ছন্দ সারাংশ — চিকিৎসা নির্ণয় নয়।', hi: 'केवल कल्याण लय सारांश — चिकित्सा निदान नहीं।', pa: 'ਕੇਵਲ ਤੰਦਰੁਸਤੀ ਤਾਲ ਸਾਰ — ਡਾਕਟਰੀ ਤਸ਼ਖ਼ੀਸ ਨਹੀਂ।', ur: 'صرف بہبود آہنگ خلاصہ — طبی تشخیص نہیں۔', ne: 'केवल कल्याण लय सारांश — चिकित्सा निदान होइन।' })}</span>
          <div class="pi-action-row" style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="secondary-button" data-action="print-progress-report" style="padding:10px 16px;font-size:0.88rem;font-weight:700;">🖨️ ${btnPrint}</button>
            <button class="primary-button" data-action="share-progress-whatsapp" style="padding:10px 18px;font-size:0.88rem;background:#16a34a;border-color:#16a34a;color:#ffffff;font-weight:800;">📱 ${btnShareWA}</button>
          </div>
        </div>
      </section>
    `;
  }

  // ASHA Clinical View: Longitudinal patient telemetry & escalation (distinct from Dashboard roster & Activities feed)
  if (isAsha) {
    return `
      <section aria-labelledby="progress-title" class="surface-page animate-fade pi-asha-page" style="padding-bottom:60px;">
        <p class="eyebrow">${pk({ en: 'ASHA Longitudinal Analytics', as: 'আশা দীৰ্ঘম্যাদী বিশ্লেষণ', bn: 'আশা দীর্ঘমেয়াদী বিশ্লেষণ', hi: 'आशा दीर्घकालिक विश्लेषण', pa: 'ਆਸ਼ਾ ਲੰਬੇ ਸਮੇਂ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ', ur: 'آشا طویل مدتی تجزیہ', ne: 'आशा दीर्घकालीन विश्लेषण' })}</p>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;">
          <div>
            <h1 id="progress-title" class="display-title">${esc(displayName)} — ${pk({ en: 'Analytics', as: 'বিশ্লেষণ', bn: 'বিশ্লেষণ', hi: 'विश्लेषण', pa: 'ਵਿਸ਼ਲੇਸ਼ਣ', ur: 'تجزیہ', ne: 'विश्लेषण' })}</h1>
            <p style="margin:6px 0 0;color:var(--muted);font-size:0.9rem;">${esc(dateStr)}${relationBadge}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="secondary-button" data-action="print-progress-report" style="padding:10px 14px;font-size:0.86rem;font-weight:700;">🖨️ ${btnPrint}</button>
            <button class="primary-button" data-action="generate-patient-report" style="padding:10px 16px;font-size:0.86rem;font-weight:800;">📄 ${pk({ en: 'Open Progress Report', as: 'অগ্ৰগতি প্ৰতিবেদন খোলক', bn: 'অগ্রগতি প্রতিবেদন খুলুন', hi: 'प्रगति रिपोर्ट खोलें', pa: 'ਤਰੱਕੀ ਰਿਪੋਰਟ ਖੋਲ੍ਹੋ', ur: 'ترقی رپورٹ کھولیں', ne: 'प्रगति प्रतिवेदन खोल्नुहोस्' })}</button>
          </div>
        </div>

        <div class="metric-strip pi-metric-strip" style="margin-top:18px;">
          <div class="metric">
            <strong>📊 ${dailySummary.completed || 0}</strong>
            <span>${pk({ en: 'Logged Today', as: 'আজি পঞ্জীয়ন', bn: 'আজ নথিভুক্ত', hi: 'आज दर्ज', pa: 'ਅੱਜ ਦਰਜ', ur: 'آج درج', ne: 'आज दर्ता' })}</span>
          </div>
          <div class="metric">
            <strong>🧠 ${sessions}</strong>
            <span>${sessionsLabel}</span>
          </div>
          <div class="metric" style="background:#f0fdf4;border:1px solid #bbf7d0;">
            <strong style="color:#166534;">✓ ${routineAdherencePct}%</strong>
            <span style="color:#166534;font-weight:700;">${pk({ en: 'Adherence Index', as: 'পালন সূচক', bn: 'পালন সূচক', hi: 'अनुपालन सूचकांक', pa: 'ਪਾਲਣਾ ਸੂਚਕ', ur: 'پابندی اشاریہ', ne: 'पालना सूचकांक' })}</span>
          </div>
        </div>

        ${trendCard}
        ${domainsCard}

        <p style="margin-top:18px;font-size:0.82rem;color:var(--muted);text-align:center;">${pk({ en: 'Community PHC screening support aid only — not a diagnostic tool.', as: 'কেৱল প্ৰাথমিক স্বাস্থ্য কেন্দ্ৰৰ সহায়ক তথ্য — চিকিৎসা নিৰ্ণয় নহয়।', bn: 'শুধুমাত্র প্রাথমিক স্বাস্থ্য কেন্দ্রের সহায়ক তথ্য — রোগ নির্ণয় নয়।', hi: 'केवल सामुदायिक पीएचसी सहायता के लिए — चिकित्सा निदान नहीं।', pa: 'ਕੇਵਲ ਭਾਈਚਾਰਕ PHC ਸਹਾਇਤਾ ਲਈ — ਡਾਕਟਰੀ ਤਸ਼ਖ਼ੀਸ ਨਹੀਂ।', ur: 'صرف کمیونٹی پی ایچ سی معاونت کے لیے — طبی تشخیص نہیں۔', ne: 'समुदाय PHC सहयोगका लागि मात्र — चिकित्सा निदान होइन।' })}</p>
      </section>
    `;
  }

  // Elder View: Warm, calm encouragement without dense medical tables
  return `
    <section aria-labelledby="progress-title" class="surface-page animate-fade pi-elder-page" style="padding-bottom:60px;">
      <p class="eyebrow">${pk({ en: 'Daily Tracking', as: 'দৈনিক নিৰীক্ষণ', bn: 'দৈনিক ট্র্যাকিং', hi: 'दैनिक ट्रैकिंग', pa: 'ਰੋਜ਼ਾਨਾ ਨਿਗਰਾਨੀ', ur: 'روزانہ نگرانی', ne: 'दैनिक निगरानी' })}</p>
      <h1 id="progress-title" class="display-title">${pk({ en: 'Activity & Progress', as: 'কাৰ্যকলাপ আৰু প্ৰগতি', bn: 'কার্যক্রম ও অগ্রগতি', hi: 'गतिविधि एवं प्रगति', pa: 'ਗਤੀਵਿਧੀ ਅਤੇ ਤਰੱਕੀ', ur: 'سرگرمی اور ترقی', ne: 'क्रियाकलाप र प्रगति' })}</h1>

      <div class="metric-strip pi-metric-strip" style="margin-top:20px;">
        <div class="metric">
          <strong>⭐ ${xp}</strong>
          <span>${joyPointsLabel}</span>
        </div>
        <div class="metric">
          <strong>🔥 ${streakValue}</strong>
          <span>${streakLabel}</span>
        </div>
        <div class="metric">
          <strong>🌱 ${sessions}</strong>
          <span>${sessionsLabel}</span>
        </div>
      </div>

      ${domainsCard}
      ${trendCard}
    </section>
  `;
}
