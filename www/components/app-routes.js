/**
 * SmritiSetu — Route table (app-routes.js, split from app.js)
 * -------------------------------------------------------------
 * Maps (route, role) to surface renderers. Pure render except for the
 * injected `store` used by the ASHA clinical dashboards.
 */
import { escapeHTML } from '../shared/react-ui.js';
import { patientFor } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';
import { renderPatientHome } from './patient-home.js';
import { renderAshaActivities } from './asha-activities.js';
import { renderCaregiverOverview } from './caregiver-overview.js';
import { renderGames } from './games-library.js';
import { renderProgress } from './progress-insights.js';
import { renderMemorySpace } from './memory-space.js';
import { renderCarePortal } from './care-portal.js';
import { renderMultiPatient } from './care-multi-patient.js';
import { renderSettings } from './settings-governance.js';
import { renderAssessmentSelection } from './clinical-assessment-ui.js';
import { ensureStarterAssessments } from '../services/clinical-assessment.js';
import { renderVitalsDashboard } from './vitals-recording-ui.js';
import { ensureStarterVitals } from '../services/vitals-recording.js';
import { renderVisitCalendar } from './visit-management-ui.js';
import { ensureStarterVisits } from '../services/visit-management.js';
import { renderReportsDashboard, renderPatientReport } from './asha-reports-ui.js';

export function renderRoute(state, t, store) {
  const role = state.profile?.role || 'elder';
  if (state.route === 'home') return role === 'elder' ? renderPatientHome(state) : (role === 'asha' ? renderAshaActivities(state) : renderCaregiverOverview(state));
  if (state.route === 'games') return renderGames(state, t);
  if (state.route === 'progress') return renderProgress(state, t);
  if (state.route === 'companion') return renderMemorySpace(state);
  if (state.route === 'care-multi') return role === 'asha' ? renderMultiPatient(state) : renderCaregiverOverview(state);
  if (state.route === 'care') return renderCarePortal(state);
  if (state.route === 'settings') return renderSettings(state, t);

  // ASHA Clinical Routes — always resolve the SELECTED patient, never the first roster entry.
  const patients = state.careRecords?.patients || [];
  const ashaPatient = (state.selectedPatientId ? patientFor(state.careRecords, state.selectedPatientId) : null) || patients.find(p => p.id === state.selectedPatientId) || patients[0] || { id: 'elder_001', name: 'Patient' };
  const lang = normLang(state.preferences?.language || 'en');

  if (store) {
    if (typeof ensureStarterAssessments === 'function' && ashaPatient.id) {
      ensureStarterAssessments(store, ashaPatient.id);
    }
    if (typeof ensureStarterVitals === 'function' && ashaPatient.id) {
      ensureStarterVitals(store, ashaPatient.id, state.profile?.name || 'ASHA Worker');
    }
    if (typeof ensureStarterVisits === 'function') {
      ensureStarterVisits(store, state.profile?.id || 'asha_001', ashaPatient.id || 'elder_001');
    }
  }

  if (state.route === 'assessments') return renderAshaClinicalNav('assessments', lang, ashaPatient, patients) + renderAssessmentSelection(ashaPatient, state, store);
  if (state.route === 'vitals') return renderAshaClinicalNav('vitals', lang, ashaPatient, patients) + renderVitalsDashboard(ashaPatient, state, store);
  if (state.route === 'visits') return renderAshaClinicalNav('visits', lang, ashaPatient, patients) + renderVisitCalendar(state, store);
  if (state.route === 'reports') return renderAshaClinicalNav('reports', lang, ashaPatient, patients) + renderReportsDashboard(state, store);
  if (state.route === 'patient-report') {
    const rp = (state.reportPatientId ? patientFor(state.careRecords, state.reportPatientId) : null) || ashaPatient;
    return renderAshaClinicalNav('reports', lang, rp, patients) + renderPatientReport(rp, store, state);
  }

  return role === 'elder' ? renderPatientHome(state) : (role === 'asha' ? renderCarePortal(state) : renderCaregiverOverview(state));
}

export function renderAshaClinicalNav(activeRoute, lang, patient) {
  const pName = (patient && (patient.preferredName || patient.name)) || 'Patient';
  const navTabs = [
    {
      route: 'care',
      label: { en: 'Overview', as: 'সামগ্ৰিক', bn: 'সারসংক্ষেপ', hi: 'अवलोकन', pa: 'ਸੰਖੇਪ', ur: 'جائزہ', ne: 'समग्र' },
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    {
      route: 'assessments',
      label: { en: 'Assessments', as: 'মূল্যায়ন', bn: 'মূল্যায়ন', hi: 'मूल्यांकन', pa: 'ਮੁਲਾਂਕਣ', ur: 'جائزے', ne: 'मूल्याङ्कन' },
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>'
    },
    {
      route: 'vitals',
      label: { en: 'Vitals', as: 'ভাইটেল', bn: 'ভাইটাল', hi: 'वाइटल', pa: 'ਵਾਇਟਲ', ur: 'وائٹل', ne: 'भाइटल' },
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
    },
    {
      route: 'visits',
      label: { en: 'Visits', as: 'পৰিদৰ্শন', bn: 'পরিদর্শন', hi: 'विज़िट', pa: 'ਮੁਲਾਕਾਤਾਂ', ur: 'وزٹ', ne: 'भ्रमण' },
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>'
    },
    {
      route: 'reports',
      label: { en: 'Reports', as: 'প্ৰতিবেদন', bn: 'প্রতিবেদন', hi: 'रिपोर्ट', pa: 'ਰਿਪੋਰਟਾਂ', ur: 'رپورٹیں', ne: 'प्रतिवेदन' },
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>'
    }
  ];
  const isReportsActive = activeRoute === 'reports' || activeRoute === 'patient-report';
  return `
    <nav class="asha-clinical-nav" aria-label="Clinical tools" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 18px;padding:10px 14px;background:#fff;border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        ${navTabs.map(t => {
          const isActive = (t.route === activeRoute) || (t.route === 'reports' && isReportsActive);
          const lbl = pick(lang, t.label);
          return `<button class="btn-nav ${isActive ? 'is-active' : ''}" data-route="${t.route}">${t.icon} ${escapeHTML(lbl)}</button>`;
        }).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-left:auto;">
        <span style="font-size:0.85rem;color:#0b6b44;font-weight:700;background:#e8f5ed;padding:6px 14px;border-radius:999px;border:1px solid #a7f3d0;display:inline-flex;align-items:center;gap:6px;">
          <span>🩺</span><span>${escapeHTML(pName)}</span>
        </span>
        <button class="btn-nav" data-route="care" style="padding:6px 12px;font-size:0.82rem;border-color:#cbd5e1;background:#f8fafc;" title="Back to roster">
          ← ${pick(lang, { en: 'Patients', as: 'ৰোগী তালিকা', bn: 'রোগী তালিকা', hi: 'रोगी', pa: 'ਮਰੀਜ਼', ur: 'مریض', ne: 'बिरामी' })}
        </button>
      </div>
    </nav>
  `;
}
