/**
 * Vitals Recording UI for ASHA/Nurse Portal
 * ==========================================
 * 
 * Professional interface for recording and monitoring vital signs.
 * Features:
 * - Quick vital entry forms
 * - Real-time validation and alerts
 * - Historical trends and charts
 * - Multi-language support (Hindi, English, Punjabi, Urdu, Nepali)
 */

import {
  getLatestVital,
  getVitalsAlert,
  getVitalsSummary
} from '../services/vitals-recording.js';
import { normLang, pick } from '../services/language.js';

// Screen chrome in all 7 offered languages. Standardised clinical terms
// (BP, SpO2, MoCA, MMSE, BMI) stay in English per PHC practice.
const chromeLang = (state) => normLang(state?.preferences?.language || 'en');
const vitalChrome = (lang) => ({
  title: pick(lang, { en: 'Vital Signs', as: 'ভাইটেল চিহ্ন', bn: 'ভাইটাল সাইন', hi: 'वाइटल साइन', pa: 'ਵਾਇਟਲ ਸੰਕੇਤ', ur: 'وائٹل علامات', ne: 'भाइटल चिह्न' }),
  monitoringFor: pick(lang, { en: 'Monitoring for', as: 'নিৰীক্ষণ:', bn: 'পর্যবেক্ষণ:', hi: 'निगरानी:', pa: 'ਨਿਗਰਾਨੀ:', ur: 'نگرانی:', ne: 'निगरानी:' }),
  recordVitals: pick(lang, { en: 'Record Vitals', as: 'ভাইটেল লিখক', bn: 'ভাইটাল লিখুন', hi: 'वाइटल दर्ज करें', pa: 'ਵਾਇਟਲ ਦਰਜ ਕਰੋ', ur: 'وائٹل درج کریں', ne: 'भाइटल दर्ता गर्नुहोस्' }),
  criticalAlerts: pick(lang, { en: 'Critical Alerts', as: 'জৰুৰী সতৰ্কবাণী', bn: 'জরুরি সতর্কতা', hi: 'गंभीर चेतावनी', pa: 'ਗੰਭੀਰ ਚੇਤਾਵਨੀ', ur: 'شدید انتباہ', ne: 'गम्भीर चेतावनी' }),
  recordTitle: pick(lang, { en: 'Record Vital Signs', as: 'ভাইটেল চিহ্ন লিখক', bn: 'ভাইটাল সাইন লিখুন', hi: 'वाइटल साइन दर्ज करें', pa: 'ਵਾਇਟਲ ਸੰਕੇਤ ਦਰਜ ਕਰੋ', ur: 'وائٹل علامات درج کریں', ne: 'भाइटल चिह्न दर्ता गर्नुहोस्' }),
  summary7: pick(lang, { en: '7-Day Summary', as: '৭-দিনীয়া সাৰাংশ', bn: '৭-দিনের সারাংশ', hi: '7-दिवसीय सारांश', pa: '7-ਦਿਨਾ ਸਾਰ', ur: '7 روزہ خلاصہ', ne: '७-दिने सारांश' })
});

const escape = value => String(value ?? '').replace(/[&<>'>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

function icon(name) {
  const paths = {
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    thermometer: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
    weight: '<circle cx="12" cy="5" r="3"/><path d="M2 20h20"/><path d="M10 20c0-1.5.8-2.8 2-3.4M14 20c0-1.5-.8-2.8-2-3.4M12 13v3.6"/>',
    trendingUp: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    trendingDown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    alertCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;max-width:24px;max-height:24px;flex-shrink:0;vertical-align:middle;display:inline-block;">${paths[name] || ''}</svg>`;
}

// ============================================
// Vitals Dashboard Overview
// ============================================

export function renderVitalsDashboard(patient, state, store) {
  const lang = chromeLang(state);
  const C = vitalChrome(lang);
  const patientName = escape(patient.preferredName || patient.name);
  const summary = getVitalsSummary(store, patient.id, 7);
  const alerts = getVitalsAlert(store, patient.id);
  
  const latestBP = getLatestVital(store, patient.id, 'bp');
  const latestSpO2 = getLatestVital(store, patient.id, 'spo2');
  const latestPulse = getLatestVital(store, patient.id, 'pulse');
  const latestGlucose = getLatestVital(store, patient.id, 'glucose');
  const latestTemp = getLatestVital(store, patient.id, 'temperature');
  const latestWeight = getLatestVital(store, patient.id, 'weight');
  
  return `
    <div class="vitals-dashboard">
      <!-- Header -->
      <div class="vitals-header">
        <div>
          <h2>${icon('activity')} ${C.title}</h2>
          <p>${C.monitoringFor} <strong>${patientName}</strong></p>
        </div>
        <button class="btn-primary" data-action="open-vitals-recorder">
          ${icon('plus')} ${C.recordVitals}
        </button>
      </div>

      <!-- Critical Alerts -->
      ${alerts.length > 0 ? `
        <div class="vitals-alerts">
          <h3>${icon('alertCircle')} ${C.criticalAlerts}</h3>
          ${alerts.map(alert => `
            <div class="alert-card alert-card--${escape(alert.severity)}">
              <div class="alert-card__icon">${icon('alertCircle')}</div>
              <div class="alert-card__content">
                <strong>${escape(alert.message)}</strong>
                <p>${new Date(alert.time).toLocaleString('en-IN')}</p>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Quick Stats Grid -->
      <div class="vitals-grid">
        <!-- Blood Pressure Card -->
        <div class="vital-card ${latestBP?.severity === 'critical' ? 'vital-card--alert' : ''}">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--bp">${icon('heart')}</div>
            <h3>Blood Pressure</h3>
          </div>
          ${latestBP ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestBP.value.systolic}/${latestBP.value.diastolic}</span>
              <span class="vital-unit">mmHg</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${timeAgo(latestBP.recordedAt)}</span>
              ${latestBP.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestBP.severity)}">${escape(latestBP.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="bp">
            View History →
          </button>
        </div>

        <!-- SpO2 Card -->
        <div class="vital-card ${latestSpO2?.severity === 'critical' ? 'vital-card--alert' : ''}">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--spo2">${icon('activity')}</div>
            <h3>Oxygen Saturation</h3>
          </div>
          ${latestSpO2 ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestSpO2.value}</span>
              <span class="vital-unit">%</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${timeAgo(latestSpO2.recordedAt)}</span>
              ${latestSpO2.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestSpO2.severity)}">${escape(latestSpO2.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="spo2">
            View History →
          </button>
        </div>

        <!-- Pulse Card -->
        <div class="vital-card">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--pulse">${icon('heart')}</div>
            <h3>Pulse Rate</h3>
          </div>
          ${latestPulse ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestPulse.value}</span>
              <span class="vital-unit">bpm</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${timeAgo(latestPulse.recordedAt)}</span>
              ${latestPulse.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestPulse.severity)}">${escape(latestPulse.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="pulse">
            View History →
          </button>
        </div>

        <!-- Glucose Card -->
        <div class="vital-card ${latestGlucose?.severity === 'critical' ? 'vital-card--alert' : ''}">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--glucose">${icon('droplet')}</div>
            <h3>Blood Glucose</h3>
          </div>
          ${latestGlucose ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestGlucose.value}</span>
              <span class="vital-unit">mg/dL</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${escape(latestGlucose.metadata.glucoseType || '')} • ${timeAgo(latestGlucose.recordedAt)}</span>
              ${latestGlucose.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestGlucose.severity)}">${escape(latestGlucose.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="glucose">
            View History →
          </button>
        </div>

        <!-- Temperature Card -->
        <div class="vital-card">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--temp">${icon('thermometer')}</div>
            <h3>Temperature</h3>
          </div>
          ${latestTemp ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestTemp.value}</span>
              <span class="vital-unit">°C</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${timeAgo(latestTemp.recordedAt)}</span>
              ${latestTemp.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestTemp.severity)}">${escape(latestTemp.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="temperature">
            View History →
          </button>
        </div>

        <!-- Weight/BMI Card -->
        <div class="vital-card">
          <div class="vital-card__header">
            <div class="vital-card__icon vital-card__icon--weight">${icon('weight')}</div>
            <h3>Weight & BMI</h3>
          </div>
          ${latestWeight ? `
            <div class="vital-card__value">
              <span class="vital-number">${latestWeight.value.weight}</span>
              <span class="vital-unit">kg</span>
              <span class="vital-bmi">BMI: ${latestWeight.value.bmi}</span>
            </div>
            <div class="vital-card__meta">
              <span class="vital-time">${timeAgo(latestWeight.recordedAt)}</span>
              ${latestWeight.flags.length > 0 ? `
                <span class="vital-flag vital-flag--${escape(latestWeight.severity)}">${escape(latestWeight.flags[0])}</span>
              ` : ''}
            </div>
          ` : `
            <div class="vital-card__empty">
              <p>No readings recorded</p>
            </div>
          `}
          <button class="vital-card__action" data-action="view-vital-history" data-vital-type="weight">
            View History →
          </button>
        </div>
      </div>

      <!-- Week Summary -->
      <div class="vitals-summary">
        <h3>${C.summary7}</h3>
        <div class="summary-stats">
          <div class="summary-stat">
            <span class="summary-stat__label">BP Readings</span>
            <span class="summary-stat__value">${summary.bloodPressure.readings}</span>
            <span class="summary-stat__avg">Avg: ${summary.bloodPressure.averageSystolic}/${summary.bloodPressure.averageDiastolic}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-stat__label">SpO2 Readings</span>
            <span class="summary-stat__value">${summary.spo2.readings}</span>
            <span class="summary-stat__avg">Avg: ${summary.spo2.average}%</span>
          </div>
          <div class="summary-stat">
            <span class="summary-stat__label">Pulse Readings</span>
            <span class="summary-stat__value">${summary.pulse.readings}</span>
            <span class="summary-stat__avg">Avg: ${summary.pulse.average} bpm</span>
          </div>
          <div class="summary-stat">
            <span class="summary-stat__label">Total Alerts</span>
            <span class="summary-stat__value">${summary.bloodPressure.alerts + summary.spo2.alerts}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================
// Vitals Recording Form
// ============================================

export function renderVitalsRecorder(patient, state) {
  const lang = chromeLang(state);
  const C = vitalChrome(lang);
  const patientName = escape(patient.preferredName || patient.name);
  const ashaName = state.profile?.name || 'ASHA Worker';
  
  return `
    <div class="vitals-recorder">
      <div class="recorder-header">
        <h2>${C.recordTitle}</h2>
        <p>${pick(lang, { en: 'Patient', as: 'ৰোগী', bn: 'রোগী', hi: 'रोगी', pa: 'ਮਰੀਜ਼', ur: 'مریض', ne: 'बिरामी' })}: <strong>${patientName}</strong> • ${pick(lang, { en: 'Recorded by', as: 'লিখিলে', bn: 'লিখেছেন', hi: 'दर्ज किया', pa: 'ਦਰਜ ਕੀਤਾ', ur: 'درج کیا', ne: 'दर्ता गर्नुभयो' })}: <strong>${escape(ashaName)}</strong></p>
      </div>

      <form class="vitals-form" data-form="record-vitals" data-patient-id="${escape(patient.id)}">
        
        <!-- Blood Pressure -->
        <div class="form-section">
          <div class="form-section__header">
            <div class="form-section__icon">${icon('heart')}</div>
            <h3>Blood Pressure</h3>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label>Systolic (mmHg)</label>
              <input type="number" name="bp_systolic" min="60" max="250" placeholder="120" class="input-large">
            </div>
            <div class="form-field">
              <label>Diastolic (mmHg)</label>
              <input type="number" name="bp_diastolic" min="40" max="150" placeholder="80" class="input-large">
            </div>
            <div class="form-field">
              <label>Position</label>
              <select name="bp_position">
                <option value="sitting">Sitting</option>
                <option value="standing">Standing</option>
                <option value="lying">Lying Down</option>
              </select>
            </div>
          </div>
        </div>

        <!-- SpO2 & Pulse -->
        <div class="form-section">
          <div class="form-section__header">
            <div class="form-section__icon">${icon('activity')}</div>
            <h3>Oxygen Saturation & Pulse</h3>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label>SpO2 (%)</label>
              <input type="number" name="spo2" min="70" max="100" placeholder="98" class="input-large">
            </div>
            <div class="form-field">
              <label>Pulse (bpm)</label>
              <input type="number" name="pulse" min="40" max="200" placeholder="72" class="input-large">
            </div>
            <div class="form-field">
              <label>On Oxygen</label>
              <select name="on_oxygen">
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Blood Glucose -->
        <div class="form-section">
          <div class="form-section__header">
            <div class="form-section__icon">${icon('droplet')}</div>
            <h3>Blood Glucose</h3>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label>Glucose (mg/dL)</label>
              <input type="number" name="glucose" min="40" max="500" placeholder="95" class="input-large">
            </div>
            <div class="form-field">
              <label>Test Type</label>
              <select name="glucose_type">
                <option value="fasting">Fasting</option>
                <option value="random">Random</option>
                <option value="postprandial">Post-Prandial</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Temperature -->
        <div class="form-section">
          <div class="form-section__header">
            <div class="form-section__icon">${icon('thermometer')}</div>
            <h3>Temperature</h3>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label>Temperature (°C)</label>
              <input type="number" name="temperature" min="32" max="43" step="0.1" placeholder="36.5" class="input-large">
            </div>
            <div class="form-field">
              <label>Site</label>
              <select name="temp_site">
                <option value="oral">Oral</option>
                <option value="axillary">Axillary</option>
                <option value="temporal">Temporal</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Weight & Height -->
        <div class="form-section">
          <div class="form-section__header">
            <div class="form-section__icon">${icon('weight')}</div>
            <h3>Weight & Height</h3>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label>Weight (kg)</label>
              <input type="number" name="weight" min="20" max="200" step="0.1" placeholder="65" class="input-large">
            </div>
            <div class="form-field">
              <label>Height (cm)</label>
              <input type="number" name="height" min="100" max="220" placeholder="160" class="input-large">
            </div>
          </div>
        </div>

        <!-- Clinical Notes -->
        <div class="form-section">
          <label>Clinical Notes (Optional)</label>
          <textarea name="notes" rows="3" placeholder="Any observations or patient concerns..."></textarea>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" data-action="cancel-vitals-recording">
            Cancel
          </button>
          <button type="submit" class="btn-primary">
            ${icon('save')} Save All Vitals
          </button>
        </div>
      </form>
    </div>
  `;
}

// ============================================
// Helper Functions
// ============================================

function timeAgo(timestamp) {
  const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  
  return new Date(timestamp).toLocaleDateString('en-IN');
}

// Export for app.js integration
if (typeof window !== 'undefined') {
  window.SmritiVitals = {
    renderDashboard: renderVitalsDashboard,
    renderRecorder: renderVitalsRecorder
  };
}
