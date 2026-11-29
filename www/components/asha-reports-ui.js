/**
 * Reports & Analytics UI for ASHA/Nurse Portal
 * =============================================
 */

import {
  generatePatientProgressReport,
  generateAshaPerformanceReport,
  generateCohortAnalysis,
} from '../services/asha-reports-analytics.js';
import { normLang, pick } from '../services/language.js';

// Screen chrome in all 7 offered languages. Standardised clinical and metric
// terms stay in English per PHC practice.
const reportsChrome = (state) => {
  const lang = normLang(state?.preferences?.language || 'en');
  const pk = (m) => pick(lang, m);
  return { lang, pk,
    title: pk({ en: 'Reports & Analytics', as: 'প্ৰতিবেদন আৰু বিশ্লেষণ', bn: 'প্রতিবেদন ও বিশ্লেষণ', hi: 'रिपोर्ट और विश्लेषण', pa: 'ਰਿਪੋਰਟਾਂ ਅਤੇ ਵਿਸ਼ਲੇਸ਼ਣ', ur: 'رپورٹیں اور تجزیات', ne: 'प्रतिवेदन र विश्लेषण' }),
    exp: pk({ en: 'Export', as: 'ৰপ্তানি', bn: 'রপ্তানি', hi: 'निर्यात', pa: 'ਨਿਰਯਾਤ', ur: 'برآمد', ne: 'निर्यात' }),
    print: pk({ en: 'Print', as: 'প্ৰিণ্ট', bn: 'প্রিন্ট', hi: 'प्रिंट', pa: 'ਪ੍ਰਿੰਟ', ur: 'پرنٹ', ne: 'प्रिन्ट' }),
    patientReport: pk({ en: 'Patient Progress Report', as: 'ৰোগীৰ অগ্ৰগতি প্ৰতিবেদন', bn: 'রোগীর অগ্রগতি প্রতিবেদন', hi: 'रोगी प्रगति रिपोर्ट', pa: 'ਮਰੀਜ਼ ਤਰੱਕੀ ਰਿਪੋਰਟ', ur: 'مریض ترقی رپورٹ', ne: 'बिरामी प्रगति प्रतिवेदन' }),
    monthSummary: pk({ en: '6 Month Summary', as: '৬ মাহৰ সাৰাংশ', bn: '৬ মাসের সারাংশ', hi: '6 माह का सारांश', pa: '6 ਮਹੀਨੇ ਦਾ ਸਾਰ', ur: '6 ماہ کا خلاصہ', ne: '६ महिनाको सारांश' })
  };
};

const escape = value => String(value ?? '').replace(/[&<>'>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

function icon(name) {
  const paths = {
    barChart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    pieChart: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    trendingUp: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;max-width:24px;max-height:24px;flex-shrink:0;vertical-align:middle;display:inline-block;">${paths[name] || ''}</svg>`;
}

export function renderReportsDashboard(state, store) {
  const R = reportsChrome(state);
  const ashaId = state.profile?.id || 'asha_001';
  const performanceReport = generateAshaPerformanceReport(store, ashaId, 30);
  const cohortAnalysis = generateCohortAnalysis(store);
  
  return `
    <div class="reports-dashboard">
      <div class="reports-header">
        <h2>${icon('barChart')} ${R.title}</h2>
        <div class="report-actions">
          <button class="btn-secondary" data-action="export-reports">
            ${icon('download')} ${R.exp}
          </button>
          <button class="btn-secondary" data-action="print-reports">
            ${icon('printer')} ${R.print}
          </button>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="stats-grid">
        <div class="stat-card stat-card--primary">
          <div class="stat-icon">${icon('barChart')}</div>
          <div class="stat-content">
            <h3>${performanceReport.patients.total}</h3>
            <p>Total Patients</p>
          </div>
        </div>
        <div class="stat-card stat-card--success">
          <div class="stat-icon">${icon('trendingUp')}</div>
          <div class="stat-content">
            <h3>${performanceReport.visits.completionRate}%</h3>
            <p>Visit Completion Rate</p>
          </div>
        </div>
        <div class="stat-card stat-card--info">
          <div class="stat-icon">${icon('pieChart')}</div>
          <div class="stat-content">
            <h3>${performanceReport.assessments.total}</h3>
            <p>Assessments This Month</p>
          </div>
        </div>
        <div class="stat-card stat-card--warning">
          <div class="stat-icon">${icon('barChart')}</div>
          <div class="stat-content">
            <h3>${performanceReport.vitals.total}</h3>
            <p>Vital Signs Recorded</p>
          </div>
        </div>
      </div>

      <!-- Performance Breakdown -->
      <div class="performance-section">
        <h3>30-Day Performance</h3>
        <div class="performance-grid">
          <div class="performance-card">
            <h4>Visits</h4>
            <div class="performance-stats">
              <div class="stat-row">
                <span>Completed</span>
                <strong>${performanceReport.visits.completed}</strong>
              </div>
              <div class="stat-row">
                <span>Missed</span>
                <strong>${performanceReport.visits.missed}</strong>
              </div>
              <div class="stat-row">
                <span>Avg Duration</span>
                <strong>${performanceReport.visits.avgDuration} min</strong>
              </div>
            </div>
          </div>
          <div class="performance-card">
            <h4>Clinical Work</h4>
            <div class="performance-stats">
              <div class="stat-row">
                <span>MoCA Tests</span>
                <strong>${performanceReport.assessments.moca}</strong>
              </div>
              <div class="stat-row">
                <span>MMSE Tests</span>
                <strong>${performanceReport.assessments.mmse}</strong>
              </div>
              <div class="stat-row">
                <span>BP Readings</span>
                <strong>${performanceReport.vitals.bp}</strong>
              </div>
            </div>
          </div>
          <div class="performance-card">
            <h4>Quality Metrics</h4>
            <div class="performance-stats">
              <div class="stat-row">
                <span>Documentation Rate</span>
                <strong>${performanceReport.quality.documentationRate}%</strong>
              </div>
              <div class="stat-row">
                <span>Timeliness Score</span>
                <strong>${performanceReport.quality.timelinessScore}%</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Cohort Analysis -->
      <div class="cohort-section">
        <h3>Patient Population Overview</h3>
        <div class="cohort-grid">
          <div class="cohort-card">
            <h4>Severity Distribution</h4>
            <div class="severity-bars">
              ${Object.entries(cohortAnalysis.severityDistribution).map(([severity, count]) => `
                <div class="severity-bar">
                  <span class="severity-label">${escape(severity)}</span>
                  <div class="bar-track">
                    <div class="bar-fill bar-fill--${escape(severity)}" style="width: ${(count / cohortAnalysis.totalPatients) * 100}%"></div>
                  </div>
                  <span class="severity-count">${count}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="cohort-card">
            <h4>Age Groups</h4>
            <div class="age-distribution">
              ${Object.entries(cohortAnalysis.ageGroups).map(([group, count]) => `
                <div class="age-group">
                  <span>${escape(group)} years</span>
                  <strong>${count}</strong>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Generate Patient Reports -->
      <div class="patient-reports-section">
        <h3>Patient Reports</h3>
        <button class="btn-primary" data-action="select-patient-for-report">
          Generate Patient Progress Report
        </button>
      </div>
    </div>
  `;
}

export function renderPatientReport(patient, store, state) {
  const R = reportsChrome(state || {});
  const report = generatePatientProgressReport(store, patient.id, 6);
  
  return `
    <div class="patient-report">
      <div class="report-header">
        <div>
          <h2>${R.patientReport}</h2>
          <p>${escape(patient.preferredName || patient.name)} • ${R.monthSummary}</p>
        </div>
        <div class="report-actions">
          <button class="btn-secondary" data-action="print-patient-report" data-patient-id="${escape(patient.id)}">
            ${icon('printer')} ${R.print}
          </button>
          <button class="btn-secondary" data-action="export-patient-report" data-patient-id="${escape(patient.id)}">
            ${icon('download')} ${R.exp}
          </button>
        </div>
      </div>

      <!-- Cognitive Status -->
      <div class="report-section">
        <h3>Cognitive Status</h3>
        <div class="cognitive-summary">
          <div class="summary-metric">
            <span>Assessments</span>
            <strong>${report.cognition.assessmentCount}</strong>
          </div>
          <div class="summary-metric">
            <span>Latest Score</span>
            <strong>${report.cognition.latestScore || 'N/A'}/30</strong>
          </div>
          <div class="summary-metric">
            <span>Trend</span>
            <strong class="trend-${escape(report.cognition.trend)}">${escape(report.cognition.trend)}</strong>
          </div>
        </div>
        
        ${report.cognition.assessments.length > 0 ? `
          <div class="assessment-timeline">
            ${report.cognition.assessments.map(assessment => `
              <div class="timeline-item">
                <span class="timeline-date">${new Date(assessment.date).toLocaleDateString('en-IN')}</span>
                <span class="timeline-type">${escape(assessment.type.toUpperCase())}</span>
                <span class="timeline-score">${assessment.score}/30</span>
                <span class="timeline-severity severity-${escape(assessment.severity)}">${escape(assessment.severity)}</span>
              </div>
            `).join('')}
          </div>
        ` : '<p>No assessments in this period</p>'}
      </div>

      <!-- Visit Compliance -->
      <div class="report-section">
        <h3>Visit Compliance</h3>
        <div class="compliance-metrics">
          <div class="metric">
            <span>Total Visits</span>
            <strong>${report.visits.total}</strong>
          </div>
          <div class="metric">
            <span>Completed</span>
            <strong>${report.visits.completed}</strong>
          </div>
          <div class="metric">
            <span>Missed</span>
            <strong>${report.visits.missed}</strong>
          </div>
          <div class="metric">
            <span>Compliance Rate</span>
            <strong>${report.visits.compliance}%</strong>
          </div>
        </div>
      </div>

      <!-- Recommendations -->
      ${report.recommendations.length > 0 ? `
        <div class="report-section">
          <h3>Clinical Recommendations</h3>
          <div class="recommendations-list">
            ${report.recommendations.map(rec => `
              <div class="recommendation-item recommendation-item--${escape(rec.priority)}">
                <span class="rec-priority">${escape(rec.priority)}</span>
                <p>${escape(rec.recommendation)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

if (typeof window !== 'undefined') {
  window.SmritiReports = {
    renderDashboard: renderReportsDashboard,
    renderPatientReport: renderPatientReport
  };
}
