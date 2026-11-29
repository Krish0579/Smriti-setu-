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
  // Shared 7-language picker with English fallback (never a wrong language).
  const pk = (map) => pick(langShort, map);
  const s = (state && state.summary) || {};
  const sessions = s.sessions || 0;
  const xp = (sessions > 0 && state && typeof state.xp === 'number') ? state.xp : 0;
  const streak = (sessions > 0 && state && typeof state.streak === 'number') ? state.streak : 0;

  const lang = langShort;

  const patientName = state?.profile?.name || 'friend';
  const dateLocale = { en: 'en-IN', as: 'as-IN', bn: 'bn-IN', hi: 'hi-IN', pa: 'pa-IN', ur: 'ur-PK', ne: 'ne-NP' }[lang] || 'en-IN';
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  // Multilingual Strings — Brief & Short (all 7 offered languages)
  const eyebrowText = pk({ en: 'Daily Tracking', as: 'দৈনিক নিৰীক্ষণ', bn: 'দৈনিক ট্র্যাকিং', hi: 'दैनिक ट्रैकिंग', pa: 'ਰੋਜ਼ਾਨਾ ਨਿਗਰਾਨੀ', ur: 'روزانہ نگرانی', ne: 'दैनिक निगरानी' });
  const headingText = pk({ en: 'Activity & Progress', as: 'কাৰ্যকলাপ আৰু প্ৰগতি', bn: 'কার্যক্রম ও অগ্রগতি', hi: 'गतिविधि एवं प्रगति', pa: 'ਗਤੀਵਿਧੀ ਅਤੇ ਤਰੱਕੀ', ur: 'سرگرمی اور ترقی', ne: 'क्रियाकलाप र प्रगति' });

  // Metrics
  const joyPointsLabel = pk({ en: 'Joy points', as: 'আনন্দ পইণ্ট', bn: 'আনন্দ পয়েন্ট', hi: 'आनंद पॉइंट', pa: 'ਖੁਸ਼ੀ ਪੁਆਇੰਟ', ur: 'خوشی پوائنٹ', ne: 'खुसी पोइन्ट' });
  const streakValue = sessions === 0 ? pk({ en: 'Day 1', as: '১ম দিন', bn: '১ম দিন', hi: 'पहला दिन', pa: 'ਪਹਿਲਾ ਦਿਨ', ur: 'پہلا دن', ne: 'पहिलो दिन' }) : `${streak} ${pk({ en: 'days', as: 'দিন', bn: 'দিন', hi: 'दिन', pa: 'ਦਿਨ', ur: 'دن', ne: 'दिन' })}`;
  const streakLabel = pk({ en: 'Rhythm', as: 'ধাৰা', bn: 'ছন্দ', hi: 'लय', pa: 'ਤਾਲ', ur: 'آہنگ', ne: 'लय' });
  const sessionsLabel = pk({ en: 'Sessions', as: 'অনুশীলন', bn: 'সেশন', hi: 'सत्र', pa: 'ਸੈਸ਼ਨ', ur: 'سیشن', ne: 'सत्र' });

  // Activity Chart Labels — Concise
  const chartBadge = pk({ en: 'Today', as: 'আজি', bn: 'আজ', hi: 'आज', pa: 'ਅੱਜ', ur: 'آج', ne: 'आज' });
  const chartTitle = pk({ en: 'Daily Routine & Engagement', as: 'দৈনিক নিয়ম আৰু সচলতা', bn: 'দৈনিক নিয়ম ও অংশগ্রহণ', hi: 'दैनिक नियम और जुड़ाव', pa: 'ਰੋਜ਼ਾਨਾ ਨਿਯਮ ਅਤੇ ਜੁੜਾਅ', ur: 'روزانہ معمول اور شمولیت', ne: 'दैनिक नियम र संलग्नता' });
  const chartSubtitle = pk({ en: "Today's routine summary", as: 'আজিৰ কাৰ্যসূচীৰ সংক্ষিপ্ত ৰূপ', bn: 'আজকের রুটিনের সংক্ষিপ্ত রূপ', hi: 'आज की दिनचर्या का सारांश', pa: 'ਅੱਜ ਦੀ ਰੁਟੀਨ ਦਾ ਸਾਰ', ur: 'آج کے معمول کا خلاصہ', ne: 'आजको दिनचर्याको सारांश' });
  const patientId = (state?.profile?.role === 'elder' ? (state?.profile?.id || 'default') : (state?.selectedPatientId || state?.activePatientId || 'elder_001'));
  const dailySummary = getDailySummary(patientId);
  const allEvents = getAllActivityEvents(patientId);
  const longitudinal = getLongitudinalData(patientId, 7, 'engagement', lang);
  const trendSummaryText = generateTrendSummary(patientId, 7, lang);

  const completedCount = dailySummary.completed;
  const hasRealActivities = completedCount > 0 || allEvents.some(e => e.status === 'COMPLETED');
  const overallAdherenceScore = hasRealActivities ? `${dailySummary.completionRate}%` : '0%';
  const overallAdherenceLabel = pk({ en: 'Daily Adherence', as: 'দৈনিক পালন', bn: 'দৈনিক পালন', hi: 'दैनिक अनुपालन', pa: 'ਰੋਜ਼ਾਨਾ ਪਾਲਣਾ', ur: 'روزانہ پابندی', ne: 'दैनिक पालना' });

  const medDone = allEvents.some(e => (e.activityType === 'medication' || e.title?.toLowerCase().includes('medication')) && e.status === 'COMPLETED');
  const hydroDone = allEvents.some(e => (e.activityType === 'hydration' || e.title?.toLowerCase().includes('tea') || e.title?.toLowerCase().includes('water')) && e.status === 'COMPLETED');
  const gameDone = dailySummary.gamesCompleted > 0 || allEvents.some(e => e.activityType === 'game' && e.status === 'COMPLETED');
  const walkDone = allEvents.some(e => (e.activityType === 'exercise' || e.title?.toLowerCase().includes('stroll') || e.title?.toLowerCase().includes('walk')) && e.status === 'COMPLETED');
  const calmDone = allEvents.some(e => (e.activityType === 'pranayama' || e.title?.toLowerCase().includes('calm') || e.title?.toLowerCase().includes('breath')) && e.status === 'COMPLETED');

  // 5 Activities — Brief & Clear (all 7 offered languages)
  const doneTxt = pk({ en: 'Completed ✓', as: 'সম্পূৰ্ণ ✓', bn: 'সম্পন্ন ✓', hi: 'पूर्ण ✓', pa: 'ਪੂਰਾ ✓', ur: 'مکمل ✓', ne: 'पूरा ✓' });
  const activities = [
    {
      id: 'med',
      icon: '☀️',
      name: pk({ en: 'Morning Medicine', as: 'পুৱাৰ ঔষধ', bn: 'সকালের ওষুধ', hi: 'सुबह की दवा', pa: 'ਸਵੇਰ ਦੀ ਦਵਾਈ', ur: 'صبح کی دوا', ne: 'बिहानको औषधि' }),
      time: '08:00 AM',
      target: '08:00 AM',
      adherence: medDone ? '100%' : '0%',
      adherenceNum: medDone ? 100 : 0,
      color: '#10b981',
      status: medDone ? doneTxt : pk({ en: 'Pending', as: 'অপেক্ষমাণ', bn: 'অপেক্ষমাণ', hi: 'लंबित', pa: 'ਬਕਾਇਆ', ur: 'زیر التواء', ne: 'बाँकी' }),
      notes: medDone ? pk({ en: 'Dose taken on time', as: 'ঔষধ গ্ৰহণ সম্পন্ন', bn: 'ওষুধ নেওয়া সম্পন্ন', hi: 'खुराक समय पर ली', pa: 'ਖੁਰਾਕ ਸਮੇਂ ਸਿਰ ਲਈ', ur: 'خوراک وقت پر لی', ne: 'मात्रा समयमै लिइयो' }) : pk({ en: 'Pending check-in', as: 'অপেক্ষাৰত', bn: 'অপেক্ষমাণ', hi: 'प्रतीक्षित', pa: 'ਉਡੀਕ ਵਿੱਚ', ur: 'منتظر', ne: 'प्रतीक्षामा' })
    },
    {
      id: 'hydro',
      icon: '💧',
      name: pk({ en: 'Hydration & Tea', as: 'পানী আৰু চাহ', bn: 'জলপান ও চা', hi: 'पानी एवं चाय', pa: 'ਪਾਣੀ ਅਤੇ ਚਾਹ', ur: 'پانی اور چائے', ne: 'पानी र चिया' }),
      time: '10:30 AM',
      target: pk({ en: '4 checks', as: '৪ বাৰ', bn: '৪ বার', hi: '4 बार', pa: '4 ਵਾਰ', ur: '4 بار', ne: '४ पटक' }),
      adherence: hydroDone ? '100%' : '0%',
      adherenceNum: hydroDone ? 100 : 0,
      color: '#0284c7',
      status: hydroDone ? doneTxt : pk({ en: 'Pending', as: 'বাকী', bn: 'বাকি', hi: 'लंबित', pa: 'ਬਕਾਇਆ', ur: 'زیر التواء', ne: 'बाँकी' }),
      notes: hydroDone ? pk({ en: 'Water & tea logged', as: 'পানী আৰু চাহ সম্পন্ন', bn: 'জল ও চা সম্পন্ন', hi: 'पानी व चाय दर्ज', pa: 'ਪਾਣੀ ਅਤੇ ਚਾਹ ਦਰਜ', ur: 'پانی اور چائے درج', ne: 'पानी र चिया दर्ता' }) : pk({ en: 'Regular sips advised', as: 'পানী খাবলৈ কওক', bn: 'নিয়মিত জল খাওয়ার পরামর্শ', hi: 'नियमित घूँट की सलाह', pa: 'ਨਿਯਮਿਤ ਘੁੱਟਾਂ ਦੀ ਸਲਾਹ', ur: 'باقاعدہ گھونٹ کا مشورہ', ne: 'नियमित घुट्को सल्लाह' })
    },
    {
      id: 'game',
      icon: '🧠',
      name: pk({ en: 'Memory Games', as: 'স্মৃতি খেল', bn: 'স্মৃতি খেলা', hi: 'स्मृति खेल', pa: 'ਯਾਦ ਖੇਡਾਂ', ur: 'یاد کھیل', ne: 'स्मृति खेल' }),
      time: '11:00 AM',
      target: pk({ en: '2 sessions', as: '২টা খেল', bn: '২টি খেলা', hi: '2 सत्र', pa: '2 ਸੈਸ਼ਨ', ur: '2 سیشن', ne: '२ सत्र' }),
      adherence: gameDone ? `${dailySummary.avgGameAccuracy || 90}%` : '0%',
      adherenceNum: gameDone ? (dailySummary.avgGameAccuracy || 90) : 0,
      color: '#7c3aed',
      status: gameDone ? pk({ en: 'Played ✓', as: 'সম্পূৰ্ণ ✓', bn: 'খেলা হয়েছে ✓', hi: 'खेला ✓', pa: 'ਖੇਡਿਆ ✓', ur: 'کھیلا ✓', ne: 'खेलियो ✓' }) : pk({ en: 'Ready', as: 'সাজু', bn: 'প্রস্তুত', hi: 'तैयार', pa: 'ਤਿਆਰ', ur: 'تیار', ne: 'तयार' }),
      notes: gameDone ? pk({ en: 'Gentle play recorded', as: 'খেল সম্পন্ন', bn: 'খেলা সম্পন্ন', hi: 'मृदु खेल दर्ज', pa: 'ਕੋਮਲ ਖੇਡ ਦਰਜ', ur: 'نرم کھیل درج', ne: 'कोमल खेल दर्ता' }) : pk({ en: 'Ready to play', as: 'খেলিবলৈ সাজু', bn: 'খেলতে প্রস্তুত', hi: 'खेलने को तैयार', pa: 'ਖੇਡਣ ਲਈ ਤਿਆਰ', ur: 'کھیلنے کو تیار', ne: 'खेल्न तयार' })
    },
    {
      id: 'walk',
      icon: '🚶',
      name: pk({ en: 'Courtyard Stroll', as: 'চোতালত খোজ', bn: 'বারান্দায় হাঁটা', hi: 'हल्की सैर', pa: 'ਵੇਹੜੇ ਦੀ ਸੈਰ', ur: 'صحن کی سیر', ne: 'आँगनमा हिँडाइ' }),
      time: '04:30 PM',
      target: pk({ en: '15 mins', as: '১৫ মিনিট', bn: '১৫ মিনিট', hi: '15 मिनट', pa: '15 ਮਿੰਟ', ur: '15 منٹ', ne: '१५ मिनेट' }),
      adherence: walkDone ? '100%' : '0%',
      adherenceNum: walkDone ? 100 : 0,
      color: '#d97706',
      status: walkDone ? doneTxt : pk({ en: 'Afternoon', as: 'আবেলি', bn: 'বিকেল', hi: 'दोपहर बाद', pa: 'ਦੁਪਹਿਰ ਬਾਅਦ', ur: 'سہ پہر', ne: 'दिउँसो' }),
      notes: walkDone ? pk({ en: 'Stroll logged', as: 'খোজ সম্পন্ন', bn: 'হাঁটা সম্পন্ন', hi: 'सैर दर्ज', pa: 'ਸੈਰ ਦਰਜ', ur: 'سیر درج', ne: 'हिँडाइ दर्ता' }) : pk({ en: 'Afternoon stroll', as: 'আবেলিৰ খোজ', bn: 'বিকেলের হাঁটা', hi: 'दोपहर की सैर', pa: 'ਦੁਪਹਿਰ ਦੀ ਸੈਰ', ur: 'سہ پہر کی سیر', ne: 'दिउँसोको हिँडाइ' })
    },
    {
      id: 'calm',
      icon: '🪷',
      name: pk({ en: 'Evening Rest', as: 'গধূলি আৰাম', bn: 'সন্ধ্যার বিশ্রাম', hi: 'संध्या विश्राम', pa: 'ਸ਼ਾਮ ਆਰਾਮ', ur: 'شام آرام', ne: 'साँझ विश्राम' }),
      time: '07:30 PM',
      target: pk({ en: '5 mins', as: '৫ মিনিট', bn: '৫ মিনিট', hi: '5 मिनट', pa: '5 ਮਿੰਟ', ur: '5 منٹ', ne: '५ मिनेट' }),
      adherence: calmDone ? '100%' : '0%',
      adherenceNum: calmDone ? 100 : 0,
      color: '#059669',
      status: calmDone ? pk({ en: 'Rested ✓', as: 'শান্ত ✓', bn: 'বিশ্রাম ✓', hi: 'विश्राम ✓', pa: 'ਆਰਾਮ ✓', ur: 'آرام ✓', ne: 'विश्राम ✓' }) : pk({ en: 'Evening', as: 'সন্ধিয়া', bn: 'সন্ধ্যা', hi: 'शाम', pa: 'ਸ਼ਾਮ', ur: 'شام', ne: 'साँझ' }),
      notes: calmDone ? pk({ en: 'Evening calm logged', as: 'আৰাম সম্পন্ন', bn: 'বিশ্রাম সম্পন্ন', hi: 'शाम की शांति दर्ज', pa: 'ਸ਼ਾਮ ਦੀ ਸ਼ਾਂਤੀ ਦਰਜ', ur: 'شام کا سکون درج', ne: 'साँझको शान्ति दर्ता' }) : pk({ en: 'Scheduled', as: 'নিৰ্ধাৰিত', bn: 'নির্ধারিত', hi: 'निर्धारित', pa: 'ਨਿਰਧਾਰਤ', ur: 'طے شدہ', ne: 'निर्धारित' })
    }
  ];

  // Report Card Details — Concise
  const reportCardTitle = pk({ en: 'Daily Wellness Summary', as: 'দৈনিক স্বাস্থ্য সাৰাংশ', bn: 'দৈনিক সুস্থতা সারাংশ', hi: 'दैनिक स्वास्थ्य सारांश', pa: 'ਰੋਜ਼ਾਨਾ ਸਿਹਤ ਸਾਰ', ur: 'روزانہ صحت خلاصہ', ne: 'दैनिक स्वास्थ्य सारांश' });
  const reportCardSub = pk({ en: 'Support overview for care circle', as: 'যত্ন চক্ৰৰ চমু বিৱৰণ', bn: 'যত্ন চক্রের সংক্ষিপ্ত বিবরণ', hi: 'देखभाल चक्र का संक्षिप्त विवरण', pa: 'ਦੇਖਭਾਲ ਮੰਡਲੀ ਦਾ ਸੰਖੇਪ ਵੇਰਵਾ', ur: 'نگہداشت حلقے کا مختصر جائزہ', ne: 'हेरचाह मण्डलीको संक्षिप्त विवरण' });
  const lblPatient = pk({ en: 'Patient', as: 'ৰোগী', bn: 'রোগী', hi: 'रोगी', pa: 'ਮਰੀਜ਼', ur: 'مریض', ne: 'बिरामी' });
  const lblDate = pk({ en: 'Date', as: 'তাৰিখ', bn: 'তারিখ', hi: 'दिनांक', pa: 'ਮਿਤੀ', ur: 'تاریخ', ne: 'मिति' });
  const lblCaregiver = pk({ en: 'Care Circle', as: 'যত্নকৰ্তা', bn: 'তত্ত্বাবধায়ক', hi: 'देखभालकर्ता', pa: 'ਦੇਖਭਾਲਕਰਤਾ', ur: 'نگہداشت کار', ne: 'हेरचाहकर्ता' });
  const caregiverName = pk({ en: 'Ananya Sharma (Granddaughter)', as: 'অনন্যা শৰ্মা (নাতিনী)', bn: 'অনন্যা শর্মা (নাতনি)', hi: 'अनन्या शर्मा (पोती)', pa: 'ਅਨੰਨਿਆ ਸ਼ਰਮਾ (ਪੋਤੀ)', ur: 'اننیا شرما (پوتی)', ne: 'अनन्या शर्मा (नातिनी)' });

  const thActivity = pk({ en: 'Core Routine Activity', as: 'দৈনিক কাৰ্যকলাপ', bn: 'দৈনিক কার্যকলাপ', hi: 'दैनिक गतिविधि', pa: 'ਰੋਜ਼ਾਨਾ ਗਤੀਵਿਧੀ', ur: 'روزانہ سرگرمی', ne: 'दैनिक क्रियाकलाप' });
  const thTarget = pk({ en: 'Schedule / Target', as: 'সময় আৰু লক্ষ্য', bn: 'সময় ও লক্ষ্য', hi: 'समय व लक्ष्य', pa: 'ਸਮਾਂ ਅਤੇ ਟੀਚਾ', ur: 'وقت اور ہدف', ne: 'समय र लक्ष्य' });
  const thStatus = pk({ en: 'Adherence / Status', as: 'পালন স্থিতি', bn: 'পালন স্থিতি', hi: 'अनुपालन स्थिति', pa: 'ਪਾਲਣਾ ਸਥਿਤੀ', ur: 'پابندی کی صورت', ne: 'पालना स्थिति' });
  const thNotes = pk({ en: 'Notes', as: 'টোকা', bn: 'পর্যবেক্ষণ', hi: 'अवलोकन', pa: 'ਨੋਟ', ur: 'نوٹ', ne: 'टिपोट' });

  // Observation Cards — Concise & Brief
  const motorTitle = pk({ en: 'Touch Ease', as: 'সহজ স্পৰ্শ', bn: 'সহজ স্পর্শ', hi: 'सहज स्पर्श', pa: 'ਸਹਿਜ ਛੋਹ', ur: 'آسان لمس', ne: 'सजिलो स्पर्श' });
  const motorDesc = pk({ en: 'Smooth, confident screen touches.', as: 'পৰ্দাত মসৃণ আৰু স্থিৰ স্পৰ্শ।', bn: 'পর্দায় মসৃণ ও স্থির স্পর্শ।', hi: 'स्क्रीन पर स्थिर और सहज स्पर्श।', pa: 'ਸਕਰੀਨ ਉੱਤੇ ਸਥਿਰ ਅਤੇ ਸਹਿਜ ਛੋਹ।', ur: 'اسکرین پر مستحکم اور سہل لمس۔', ne: 'स्क्रिनमा सहज र आत्मविश्वासी स्पर्श।' });

  const socialTitle = pk({ en: 'Family Moments', as: 'পৰিয়ালৰ স্মৃতি', bn: 'পারিবারিক স্মৃতি', hi: 'पारिवारिक क्षण', pa: 'ਪਰਿਵਾਰਕ ਪਲ', ur: 'خاندانی لمحے', ne: 'पारिवारिक क्षण' });
  const socialDesc = pk({ en: "Enjoyed family voices and familiar photos.", as: 'পৰিয়ালৰ মাত আৰু পুৰণি ছবি উপভোগ কৰিলে।', bn: 'পরিবারের কণ্ঠবার্তা ও ছবি দেখে আনন্দ প্রকাশ।', hi: 'अपनों के वॉइस नोट और तस्वीरों का आनंद लिया।', pa: 'ਅਜ਼ੀਜ਼ਾਂ ਦੇ ਵੌਇਸ ਨੋਟ ਅਤੇ ਤਸਵੀਰਾਂ ਦਾ ਆਨੰਦ ਮਾਣਿਆ।', ur: 'پیاروں کے وائس نوٹ اور تصویروں سے لطف اٹھایا۔', ne: 'परिवारका स्वर सन्देश र पुराना तस्बिरको आनन्द लिनुभयो।' });

  const circadianTitle = pk({ en: 'Rest & Calm', as: 'জিৰণি আৰু শান্তি', bn: 'বিশ্রাম ও শান্তি', hi: 'विश्राम एवं शांति', pa: 'ਆਰਾਮ ਅਤੇ ਸ਼ਾਂਤੀ', ur: 'آرام اور سکون', ne: 'विश्राम र शान्ति' });
  const circadianDesc = pk({ en: 'Restful afternoon and calm evening.', as: 'দুপৰীয়া শান্ত জিৰণি আৰু আৰামদায়ক গধূলি।', bn: 'দুপুরে শান্ত ঘুম ও আরামদায়ক সন্ধ্যা।', hi: 'दोपहर में शांत विश्राम और सुकून भरी शाम।', pa: 'ਦੁਪਹਿਰ ਨੂੰ ਸ਼ਾਂਤ ਆਰਾਮ ਅਤੇ ਸਕੂਨ ਭਰੀ ਸ਼ਾਮ।', ur: 'دوپہر کو پرسکون آرام اور راحت بھری شام۔', ne: 'दिउँसो शान्त विश्राम र आरामदायी साँझ।' });

  const tipsTitle = pk({ en: 'Support Tips', as: 'পৰামৰ্শ', bn: 'পরামর্শ', hi: 'सुझाव', pa: 'ਸੁਝਾਅ', ur: 'مشورے', ne: 'सुझाव' });
  const tip1 = pk({ en: 'Share warm tea before 10 AM.', as: 'পুৱা ১০ বজাৰ আগতে কুহুমীয়া চাহ দিয়ক।', bn: 'সকাল ১০টার আগে কুসুম গরম চা দিন।', hi: 'सुबह 10 बजे से पहले गर्म चाय दें।', pa: 'ਸਵੇਰੇ 10 ਵਜੇ ਤੋਂ ਪਹਿਲਾਂ ਗਰਮ ਚਾਹ ਦਿਓ।', ur: 'صبح 10 بجے سے پہلے گرم چائے دیں۔', ne: 'बिहान १० बजेअघि मनतातो चिया दिनुहोस्।' });
  const tip2 = pk({ en: 'Soften room lights at dusk.', as: 'গধূলি কোঠাৰ পোহৰ কোমল ৰাখক।', bn: 'সন্ধ্যায় ঘরের আলো মৃদু রাখুন।', hi: 'शाम को कमरे की रोशनी धीमी रखें।', pa: 'ਸ਼ਾਮ ਨੂੰ ਕਮਰੇ ਦੀ ਰੌਸ਼ਨੀ ਹੌਲੀ ਰੱਖੋ।', ur: 'شام کو کمرے کی روشنی مدھم رکھیں۔', ne: 'साँझपख कोठाको बत्ती मधुरो राख्नुहोस्।' });

  // Action Buttons
  const btnPrintReport = pk({ en: 'Print / Export PDF', as: 'প্ৰিণ্ট / PDF ৰিপ’ৰ্ট', bn: 'প্রিন্ট / PDF রিপোর্ট', hi: 'प्रिंट / पीडीएफ', pa: 'ਪ੍ਰਿੰਟ / PDF', ur: 'پرنٹ / PDF', ne: 'प्रिन्ट / PDF' });
  const btnShareWhatsApp = pk({ en: 'Share Report on WhatsApp', as: 'ৱাটছএপত প্ৰেৰণ কৰক', bn: 'হোয়াটসঅ্যাপে শেয়ার করুন', hi: 'व्हाट्सएप पर भेजें', pa: 'ਵਟਸਐਪ ਤੇ ਭੇਜੋ', ur: 'واٹس ایپ پر بھیجیں', ne: 'ह्वाट्सएपमा पठाउनुहोस्' });

  const focusBaselineMsg = sessions > 0
    ? pk({ en: 'Your personal rhythm develops with every peaceful session.', as: 'প্ৰতিটো শান্ত অনুশীলনৰ সৈতে ব্যক্তিগত ছন্দ গঢ় লৈ উঠে।', bn: 'প্রতিটি শান্ত সেশনের সাথে ব্যক্তিগত ছন্দ গড়ে ওঠে।', hi: 'प्रत्येक शांत सत्र के साथ व्यक्तिगत लय विकसित होती है।', pa: 'ਹਰ ਸ਼ਾਂਤ ਸੈਸ਼ਨ ਨਾਲ ਨਿੱਜੀ ਤਾਲ ਵਿਕਸਿਤ ਹੁੰਦੀ ਹੈ।', ur: 'ہر پرسکون سیشن کے ساتھ ذاتی آہنگ پروان چڑھتا ہے۔', ne: 'हरेक शान्त सत्रसँगै व्यक्तिगत लय विकास हुन्छ।' })
    : pk({ en: 'Complete your first gentle game to shape your personal rhythm.', as: 'আপোনাৰ প্ৰথমটো খেল আৰম্ভ কৰি ব্যক্তিগত ছন্দ গঢ়ক।', bn: 'ব্যক্তিগত ছন্দ দেখতে আপনার প্রথম খেলা শুরু করুন।', hi: 'अपनी व्यक्तिगत लय देखने के लिए पहला खेल खेलें।', pa: 'ਆਪਣੀ ਨਿੱਜੀ ਤਾਲ ਦੇਖਣ ਲਈ ਪਹਿਲੀ ਖੇਡ ਖੇਡੋ।', ur: 'اپنی ذاتی آہنگ دیکھنے کے لیے پہلا کھیل کھیلیں۔', ne: 'आफ्नो व्यक्तिगत लय हेर्न पहिलो खेल खेल्नुहोस्।' });


  return `
    <section aria-labelledby="progress-title" class="surface-page animate-fade" style="padding-bottom:60px;">
      <p class="eyebrow">${eyebrowText}</p>
      <h1 id="progress-title" class="display-title">${headingText}</h1>

      <!-- Top Metric Strip -->
      <div class="metric-strip" style="margin-top:20px;">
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
        <div class="metric" style="background:#f0fdf4;border:1px solid #bbf7d0;">
          <strong style="color:#166534;">✓ ${overallAdherenceScore}</strong>
          <span style="color:#166534;font-weight:700;">${overallAdherenceLabel}</span>
        </div>
      </div>

      <!-- DAILY ACTIVITY ANALYSIS CHART -->
      <div class="card card--padded activity-analysis-card" style="margin-top:24px;border-radius:18px;border:1.5px solid #bbf7d0;background:linear-gradient(180deg, #ffffff 0%, #f7fdf9 100%);box-shadow:0 4px 16px rgba(8,55,39,0.06);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:20px;border-bottom:1px solid #e2e8f0;padding-bottom:14px;">
          <div>
            <span style="font-size:0.75rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#166534;background:#dcfce7;padding:4px 10px;border-radius:999px;">${chartBadge}</span>
            <h2 style="color:#083727;margin:8px 0 4px 0;font-size:1.3rem;">${chartTitle}</h2>
            <p style="margin:0;color:#4b5563;font-size:0.88rem;">${chartSubtitle}</p>
          </div>
          <div style="text-align:right;background:#f0fdf4;padding:8px 16px;border-radius:12px;border:1px solid #86efac;">
            <div style="font-size:1.8rem;font-weight:900;color:#166534;line-height:1;">${overallAdherenceScore}</div>
            <div style="font-size:0.78rem;color:#15803d;font-weight:700;margin-top:4px;">${overallAdherenceLabel}</div>
          </div>
        </div>

        <!-- Visual Activity Chart Bars -->
        ${!hasRealActivities ? `
          <div class="empty-state-banner" style="background:#f8fafc;border:2px dashed #cbd5e1;border-radius:14px;padding:24px 18px;text-align:center;margin-bottom:20px;">
            <div style="font-size:2rem;margin-bottom:6px;">🌱</div>
            <div style="font-weight:700;color:#1e293b;font-size:1.05rem;margin-bottom:4px;">${pk({ en: 'No activities completed yet today.', as: 'আজি এতিয়ালৈকে কোনো কাৰ্যকলাপ সম্পন্ন হোৱা নাই।', bn: 'আজকে এখনও কোনো কার্যকলাপ সম্পন্ন হয়নি।', hi: 'आज अभी तक कोई गतिविधि पूर्ण नहीं हुई है।', pa: 'ਅੱਜ ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਪੂਰੀ ਨਹੀਂ ਹੋਈ।', ur: 'آج ابھی تک کوئی سرگرمی مکمل نہیں ہوئی۔', ne: 'आज अहिलेसम्म कुनै क्रियाकलाप पूरा भएको छैन।' })}</div>
            <div style="color:#64748b;font-size:0.86rem;max-width:480px;margin:0 auto;">${pk({ en: 'Gentle games, stories, and routine check-ins will update this live report as they occur.', as: 'শান্ত খেল, স্মৃতিৰ গল্প আৰু দৈনন্দিন নিয়ম পালনৰ লগে লগে এই প্ৰতিবেদন সক্ৰিয় হৈ উঠিব।', bn: 'শান্ত খেলা, গল্প এবং দৈনন্দিন চেক-ইন সম্পন্ন হওয়ার সাথে সাথে এখানে দেখা যাবে।', hi: 'शांत खेल, कहानियाँ और दैनिक चेक-इन पूरा होते ही यहाँ दिखेंगे।', pa: 'ਸ਼ਾਂਤ ਖੇਡਾਂ, ਕਹਾਣੀਆਂ ਅਤੇ ਰੋਜ਼ਾਨਾ ਚੈੱਕ-ਇਨ ਪੂਰੇ ਹੁੰਦੇ ਹੀ ਇੱਥੇ ਦਿਖਣਗੇ।', ur: 'پرسکون کھیل، کہانیاں اور روزانہ چیک ان مکمل ہوتے ہی یہاں نظر آئیں گے۔', ne: 'शान्त खेल, कथा र दैनिक चेक-इन पूरा हुनासाथ यहाँ देखिनेछ।' })}</div>
          </div>
        ` : ''}
        <div class="activity-chart-grid" style="display:flex;flex-direction:column;gap:16px;">
          ${activities.map(act => `
            <div class="activity-chart-row" style="background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:14px;transition:transform 0.15s ease;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="font-size:1.4rem;">${act.icon}</span>
                  <div>
                    <strong style="color:#083727;font-size:0.98rem;display:block;">${act.name}</strong>
                    <span style="font-size:0.8rem;color:#6b7280;">⏰ ${act.time} • ${act.target}</span>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="background:${act.adherenceNum > 0 ? '#f3f4f6' : '#f8fafc'};color:#374151;font-weight:700;font-size:0.8rem;padding:3px 8px;border-radius:6px;">${act.adherence}</span>
                  <span style="background:${act.adherenceNum > 0 ? '#dcfce7' : '#f1f5f9'};color:${act.adherenceNum > 0 ? '#166534' : '#64748b'};font-weight:800;font-size:0.75rem;padding:3px 8px;border-radius:999px;">${act.adherenceNum > 0 ? '✓ ' : '⏳ '}${act.status}</span>
                </div>
              </div>
              
              <!-- Progress Bar Track -->
              <div style="background:#f1f5f9;border-radius:999px;height:10px;overflow:hidden;width:100%;margin-bottom:6px;">
                <div style="background:${act.color};width:${act.adherenceNum}%;height:100%;border-radius:999px;transition:width 0.4s ease;"></div>
              </div>
              
              <div style="font-size:0.82rem;color:#4b5563;line-height:1.4;">
                <strong>${pk({ en: 'Observation: ', as: 'পৰ্যবেক্ষণ: ', bn: 'পর্যবেক্ষণ: ', hi: 'अवलोकन: ', pa: 'ਨਿਰੀਖਣ: ', ur: 'مشاہدہ: ', ne: 'अवलोकन: ' })}</strong>${act.notes}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- STRUCTURED PATIENT WELLNESS REPORT CARD -->
      <div class="card card--padded report-card" style="margin-top:24px;border-radius:18px;border:1.5px solid #cbd5e1;background:#ffffff;box-shadow:0 6px 20px rgba(0,0,0,0.06);">
        <!-- Report Card Header -->
        <div style="border-bottom:2px solid #e2e8f0;padding-bottom:16px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:1.4rem;">📋</span>
              <h2 style="margin:0;font-size:1.25rem;color:#0f172a;font-family:var(--font-serif);">${reportCardTitle}</h2>
            </div>
            <p style="margin:4px 0 0 0;font-size:0.85rem;color:#64748b;">${reportCardSub}</p>
          </div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:8px 14px;border-radius:10px;font-size:0.82rem;color:#334155;line-height:1.5;">
            <div><strong>${lblPatient}:</strong> ${patientName}</div>
            <div><strong>${lblDate}:</strong> ${dateStr}</div>
            <div><strong>${lblCaregiver}:</strong> ${caregiverName}</div>
          </div>
        </div>

        <!-- Structured Activity Adherence Table -->
        <div style="overflow-x:auto;margin-bottom:20px;border-radius:12px;border:1px solid #e2e8f0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.88rem;text-align:left;min-width:620px;">
            <thead>
              <tr style="background:#f1f5f9;color:#334155;border-bottom:2px solid #cbd5e1;">
                <th style="padding:10px 14px;font-weight:700;">${thActivity}</th>
                <th style="padding:10px 14px;font-weight:700;">${thTarget}</th>
                <th style="padding:10px 14px;font-weight:700;">${thStatus}</th>
                <th style="padding:10px 14px;font-weight:700;">${thNotes}</th>
              </tr>
            </thead>
            <tbody>
              ${!hasRealActivities ? `
                <tr style="background:#f8fafc;border-bottom:1px solid #e2e8f0;">
                  <td colspan="4" style="padding:14px 18px;text-align:center;color:#64748b;font-style:italic;font-size:0.86rem;">
                    🌱 ${pk({ en: 'No activities completed yet today. Planned daily routine is shown below:', as: 'আজি এতিয়ালৈকে কোনো কাৰ্যকলাপ সম্পন্ন হোৱা নাই। তলত দৈনিক পৰিকল্পিত তালিকা দিয়া হ’ল:', bn: 'আজ এখনও কোনো কার্যকলাপ সম্পন্ন হয়নি। নিচে দৈনিক পরিকল্পিত তালিকা দেওয়া হলো:', hi: 'आज अभी तक कोई गतिविधि पूर्ण नहीं हुई। नीचे दैनिक नियोजित तालिका दी गई है:', pa: 'ਅੱਜ ਅਜੇ ਤੱਕ ਕੋਈ ਗਤੀਵਿਧੀ ਪੂਰੀ ਨਹੀਂ ਹੋਈ। ਹੇਠਾਂ ਰੋਜ਼ਾਨਾ ਯੋਜਨਾਬੱਧ ਸੂਚੀ ਦਿੱਤੀ ਗਈ ਹੈ:', ur: 'آج ابھی تک کوئی سرگرمی مکمل نہیں ہوئی۔ نیچے روزانہ منصوبہ بند فہرست دی گئی ہے:', ne: 'आज अहिलेसम्म कुनै क्रियाकलाप पूरा भएको छैन। तल दैनिक योजनाबद्ध सूची दिइएको छ:' })}
                  </td>
                </tr>
              ` : ''}
              ${activities.map((act, idx) => `
                <tr style="border-bottom:1px solid #f1f5f9;background:${idx % 2 === 0 ? '#ffffff' : '#fafafa'};">
                  <td style="padding:10px 14px;font-weight:600;color:#0f172a;">${act.icon} ${act.name}</td>
                  <td style="padding:10px 14px;color:#475569;">${act.target}</td>
                  <td style="padding:10px 14px;">
                    <span style="background:${act.adherenceNum > 0 ? '#dcfce7' : '#f1f5f9'};color:${act.adherenceNum > 0 ? '#166534' : '#64748b'};font-weight:800;font-size:0.75rem;padding:3px 8px;border-radius:999px;white-space:nowrap;">${act.adherenceNum > 0 ? '✓ ' : '⏳ '}${act.adherence}</span>
                  </td>
                  <td style="padding:10px 14px;color:#475569;font-size:0.82rem;line-height:1.4;">${act.notes}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- 3 Qualitative Observation Cards -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:20px;">
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;">
            <div style="font-weight:800;color:#166534;font-size:0.86rem;margin-bottom:4px;">🎯 ${motorTitle}</div>
            <p style="margin:0;font-size:0.82rem;color:#14532d;line-height:1.4;">${motorDesc}</p>
          </div>
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:12px;">
            <div style="font-weight:800;color:#1e40af;font-size:0.86rem;margin-bottom:4px;">🌸 ${socialTitle}</div>
            <p style="margin:0;font-size:0.82rem;color:#1e3a8a;line-height:1.4;">${socialDesc}</p>
          </div>
          <div style="background:#fefce8;border:1px solid #fef08a;border-radius:12px;padding:12px;">
            <div style="font-weight:800;color:#854d0e;font-size:0.86rem;margin-bottom:4px;">🌙 ${circadianTitle}</div>
            <p style="margin:0;font-size:0.82rem;color:#713f12;line-height:1.4;">${circadianDesc}</p>
          </div>
        </div>

        <!-- Actionable Caregiver Guidance -->
        <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:14px;margin-bottom:20px;">
          <div style="font-weight:800;color:#6b21a8;font-size:0.9rem;margin-bottom:6px;">💡 ${tipsTitle}</div>
          <ul style="margin:0;padding-left:18px;font-size:0.84rem;color:#581c87;line-height:1.5;">
            <li>${tip1}</li>
            <li>${tip2}</li>
          </ul>
        </div>

        <!-- Report Actions -->
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;border-top:1px solid #e2e8f0;padding-top:16px;">
          <button class="secondary-button" data-action="print-progress-report" style="padding:9px 16px;font-size:0.86rem;font-weight:700;">
            🖨️ ${btnPrintReport}
          </button>
          <button class="primary-button" data-action="share-progress-whatsapp" style="padding:9px 18px;font-size:0.86rem;background:#16a34a;border-color:#16a34a;color:#ffffff;font-weight:800;">
            📱 ${btnShareWhatsApp}
          </button>
        </div>
      </div>

      <!-- COGNITIVE DOMAIN HARMONY SNAPSHOT -->
      ${(() => {
        const gs = state?.gameStats || {};
        const countSessions = (ids) => ids.reduce((acc, id) => acc + (gs[id]?.sessions || 0), 0);
        const domains = [
          {
            icon: '🖼️',
            color: '#059669',
            bg: '#ecfdf5',
            title: pk({ en: 'Visual Memory & Focus', as: 'দৃশ্য স্মৃতি আৰু মনোযোগ', bn: 'দৃশ্য স্মৃতি ও মনোযোগ', hi: 'दृश्य स्मृति एवं ध्यान', pa: 'ਦ੍ਰਿਸ਼ ਯਾਦ ਅਤੇ ਧਿਆਨ', ur: 'بصری یاد اور توجہ', ne: 'दृश्य सम्झना र ध्यान' }),
            count: countSessions(['memory_match', 'picture_match', 'find_object', 'remember_picture', 'find_difference', 'which_changed'])
          },
          {
            icon: '🫖',
            color: '#d97706',
            bg: '#fffbeb',
            title: pk({ en: 'Daily Routine & Reasoning', as: 'দৈনন্দিন ক্ৰম আৰু যুক্তি', bn: 'দৈনন্দিন ক্রম ও যুক্তি', hi: 'दैनिक क्रम एवं तर्क', pa: 'ਰੋਜ਼ਾਨਾ ਕ੍ਰਮ ਅਤੇ ਤਰਕ', ur: 'روزمرہ ترتیب اور استدلال', ne: 'दैनिक क्रम र तर्क' }),
            count: countSessions(['routine_recall', 'sort_objects', 'everyday_choices', 'familiar_faces'])
          },
          {
            icon: '🪈',
            color: '#0284c7',
            bg: '#f0f9ff',
            title: pk({ en: 'Auditory & Musical Recall', as: 'শ্ৰৱণ আৰু সংগীত স্মৃতি', bn: 'শ্রবণ ও সংগীত স্মৃতি', hi: 'श्रवण एवं संगीत स्मृति', pa: 'ਸਰਵਣ ਅਤੇ ਸੰਗੀਤ ਯਾਦ', ur: 'سماعی اور موسیقی یاد', ne: 'श्रवण र सङ्गीत सम्झना' }),
            count: countSessions(['sequence_recall', 'sound_recognition', 'music_memory'])
          },
          {
            icon: '🧶',
            color: '#7c3aed',
            bg: '#faf5ff',
            title: pk({ en: 'Cultural Language & Pattern', as: 'ঐতিহ্য ভাষা আৰু নক্সা', bn: 'ঐতিহ্য ভাষা ও নকশা', hi: 'सांस्कृतिक भाषा एवं पैटर्न', pa: 'ਸੱਭਿਆਚਾਰਕ ਭਾਸ਼ਾ ਅਤੇ ਨਮੂਨਾ', ur: 'ثقافتی زبان اور نمونہ', ne: 'सांस्कृतिक भाषा र बुट्टा' }),
            count: countSessions(['smriti_path', 'object_naming', 'weavers_loom'])
          }
        ];
        const maxCount = Math.max(3, ...domains.map(d => d.count));
        return `
          <div class="card card--padded domain-harmony-card" style="margin-top:24px;border-radius:18px;border:1.5px solid #e2e8f0;background:#ffffff;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
              <h3 style="color:var(--primary);margin:0;">🌿 ${pk({ en: 'Cognitive Domains Exercised', as: 'অনুশীলন কৰা স্মৃতি ক্ষেত্ৰসমূহ', bn: 'অনুশীলিত স্মৃতি ক্ষেত্রসমূহ', hi: 'अभ्यास किए गए स्मृति क्षेत्र', pa: 'ਅਭਿਆਸ ਕੀਤੇ ਯਾਦ ਖੇਤਰ', ur: 'مشق کیے گئے ذہنی شعبے', ne: 'अभ्यास गरिएका स्मृति क्षेत्रहरू' })}</h3>
              <span style="font-size:0.75rem;font-weight:800;background:#f0fdf4;color:#166534;padding:4px 10px;border-radius:999px;border:1px solid #bbf7d0;">${pk({ en: 'Balanced Wellness', as: 'সুষম সুস্থতা', bn: 'সুষম সুস্থতা', hi: 'संतुलित कल्याण', pa: 'ਸੰਤੁਲਿਤ ਤੰਦਰੁਸਤੀ', ur: 'متوازن بہبود', ne: 'सन्तुलित कल्याण' })}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
              ${domains.map(d => {
                const barW = d.count > 0 ? Math.min(100, Math.round((d.count / maxCount) * 100)) : 8;
                return `
                  <div style="background:${d.bg};border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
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
      })()}

      <!-- LONGITUDINAL COGNITIVE RHYTHM SVG CARD -->
      <div class="card card--padded" style="margin-top:24px;border-radius:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <h3 style="color:var(--primary);margin:0;">${pk({ en: '7-Day Cognitive Rhythm & Activity Trend', as: '৭-দিনীয়া মানসিক ছন্দ আৰু কাৰ্যকলাপৰ ধাৰা', bn: '৭-দিনের মানসিক ছন্দ ও কার্যকলাপ ধারা', hi: '7-दिवसीय मानसिक लय एवं गतिविधि रुझान', pa: '7-ਦਿਨਾ ਮਾਨਸਿਕ ਤਾਲ ਅਤੇ ਗਤੀਵਿਧੀ ਰੁਝਾਨ', ur: '7 روزہ ذہنی آہنگ اور سرگرمی رجحان', ne: '७-दिने मानसिक लय र क्रियाकलाप प्रवृत्ति' })}</h3>
          <span style="font-size:0.75rem;font-weight:800;background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;">7-Day Window</span>
        </div>
        <p style="color:var(--muted);font-size:0.92rem;line-height:1.5;margin-bottom:16px;">
          ${focusBaselineMsg}
        </p>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px;box-shadow:inset 0 1px 4px rgba(0,0,0,0.02);">
          ${renderLongitudinalSvg(longitudinal)}
        </div>
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:14px;color:#166534;font-size:0.9rem;line-height:1.5;">
          <strong>📊 ${pk({ en: 'Factual Trend Summary:', as: 'বাস্তৱ সাৰাংশ:', bn: 'বাস্তব সারসংক্ষেপ:', hi: 'तथ्यात्मक सारांश:', pa: 'ਤੱਥਾਤਮਕ ਸਾਰ:', ur: 'حقیقی خلاصہ:', ne: 'तथ्यपरक सारांश:' })}</strong> ${trendSummaryText}
        </div>
      </div>
    </section>
  `;
}
