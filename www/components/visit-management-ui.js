/**
 * Visit Management UI for ASHA/Nurse Portal
 * ==========================================
 * 
 * Complete visit scheduling, documentation, and tracking interface.
 */

import {
  VISIT_TYPES,
  getTodayVisits,
  getUpcomingVisits,
  getVisitAlerts,
} from '../services/visit-management.js';
import { normLang, pick } from '../services/language.js';

// Screen chrome in all 7 offered languages. Standardised clinical terms
// (SOAP, PHC, ABHA) stay in English per PHC practice.
const visitChrome = (state) => {
  const lang = normLang(state?.preferences?.language || 'en');
  const pk = (m) => pick(lang, m);
  return { lang, pk,
    schedule: pk({ en: 'Visit Schedule', as: 'পৰিদৰ্শন তালিকা', bn: 'পরিদর্শন তালিকা', hi: 'विज़िट अनुसूची', pa: 'ਮੁਲਾਕਾਤ ਸੂਚੀ', ur: 'وزٹ شیڈول', ne: 'भ्रमण तालिका' }),
    scheduleVisit: pk({ en: '+ Schedule Visit', as: '+ পৰিদৰ্শন নিৰ্ধাৰণ', bn: '+ পরিদর্শন নির্ধারণ', hi: '+ विज़िट निर्धारित करें', pa: '+ ਮੁਲਾਕਾਤ ਤੈਅ ਕਰੋ', ur: '+ وزٹ طے کریں', ne: '+ भ्रमण तोक्नुहोस्' }),
    todaySchedule: pk({ en: "Today's Schedule", as: 'আজিৰ তালিকা', bn: 'আজকের তালিকা', hi: 'आज की अनुसूची', pa: 'ਅੱਜ ਦੀ ਸੂਚੀ', ur: 'آج کا شیڈول', ne: 'आजको तालिका' }),
    noToday: pk({ en: 'No visits scheduled for today', as: 'আজিৰ বাবে কোনো পৰিদৰ্শন নাই', bn: 'আজকের জন্য কোনো পরিদর্শন নেই', hi: 'आज के लिए कोई विज़िट नहीं', pa: 'ਅੱਜ ਲਈ ਕੋਈ ਮੁਲਾਕਾਤ ਨਹੀਂ', ur: 'آج کے لیے کوئی وزٹ نہیں', ne: 'आजका लागि कुनै भ्रमण छैन' }),
    next7: pk({ en: 'Next 7 Days', as: 'পৰৱৰ্তী ৭ দিন', bn: 'পরবর্তী ৭ দিন', hi: 'अगले 7 दिन', pa: 'ਅਗਲੇ 7 ਦਿਨ', ur: 'اگلے 7 دن', ne: 'अर्को ७ दिन' }),
    noUpcoming: pk({ en: 'No upcoming visits scheduled', as: 'আগন্তুক কোনো পৰিদৰ্শন নাই', bn: 'আসন্ন কোনো পরিদর্শন নেই', hi: 'कोई आगामी विज़िट नहीं', pa: 'ਕੋਈ ਆਉਣ ਵਾਲੀ ਮੁਲਾਕਾਤ ਨਹੀਂ', ur: 'کوئی آنے والا وزٹ نہیں', ne: 'कुनै आगामी भ्रमण छैन' }),
    docTitle: pk({ en: 'Visit Documentation', as: 'পৰিদৰ্শন বিৱৰণ', bn: 'পরিদর্শন বিবরণ', hi: 'विज़िट दस्तावेज़ीकरण', pa: 'ਮੁਲਾਕਾਤ ਦਸਤਾਵੇਜ਼', ur: 'وزٹ دستاویزات', ne: 'भ्रमण दस्तावेजीकरण' }),
    checklist: pk({ en: 'Visit Checklist', as: 'পৰিদৰ্শন তালিকা', bn: 'পরিদর্শন তালিকা', hi: 'विज़िट चेकलिस्ट', pa: 'ਮੁਲਾਕਾਤ ਚੈੱਕਲਿਸਟ', ur: 'وزٹ چیک لسٹ', ne: 'भ्रमण चेकलिस्ट' }),
    newVisit: pk({ en: 'Schedule New Visit', as: 'নতুন পৰিদৰ্শন নিৰ্ধাৰণ', bn: 'নতুন পরিদর্শন নির্ধারণ', hi: 'नई विज़िट निर्धारित करें', pa: 'ਨਵੀਂ ਮੁਲਾਕਾਤ ਤੈਅ ਕਰੋ', ur: 'نیا وزٹ طے کریں', ne: 'नयाँ भ्रमण तोक्नुहोस्' }),
    cancel: pk({ en: 'Cancel', as: 'বাতিল', bn: 'বাতিল', hi: 'रद्द करें', pa: 'ਰੱਦ ਕਰੋ', ur: 'منسوخ کریں', ne: 'रद्द गर्नुहोस्' })
  };
};

const escape = value => String(value ?? '').replace(/[&<>'>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

function icon(name) {
  const paths = {
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    checkSquare: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    mapPin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;max-width:24px;max-height:24px;flex-shrink:0;vertical-align:middle;display:inline-block;">${paths[name] || ''}</svg>`;
}

// ============================================
// Visit Calendar View
// ============================================

export function renderVisitCalendar(state, store) {
  const V = visitChrome(state);
  const ashaId = state.profile?.id || 'asha_001';
  const todayVisits = getTodayVisits(store, ashaId);
  const upcomingVisits = getUpcomingVisits(store, ashaId, 7);
  const alerts = getVisitAlerts(store, ashaId);
  
  return `
    <div class="visit-calendar">
      <div class="calendar-header">
        <h2>${icon('calendar')} ${V.schedule}</h2>
        <button class="btn-primary" data-action="schedule-new-visit">
          ${V.scheduleVisit}
        </button>
      </div>

      ${alerts.length > 0 ? `
        <div class="visit-alerts">
          ${alerts.map(alert => `
            <div class="alert-banner alert-banner--${escape(alert.severity)}">
              ${escape(alert.message)}
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Today's Visits -->
      <div class="today-visits">
        <h3>${V.todaySchedule}</h3>
        ${todayVisits.length > 0 ? `
          <div class="visit-list">
            ${todayVisits.map(visit => renderVisitCard(visit, store)).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <p>${V.noToday}</p>
          </div>
        `}
      </div>

      <!-- Upcoming Week -->
      <div class="upcoming-visits">
        <h3>${V.next7}</h3>
        ${upcomingVisits.length > 0 ? `
          <div class="visit-list">
            ${upcomingVisits.map(visit => renderVisitCard(visit, store)).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <p>${V.noUpcoming}</p>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderVisitCard(visit, store) {
  const patient = store.get('careRecords', {}).patients?.find(p => p.id === visit.patientId);
  const patientName = patient ? escape(patient.preferredName || patient.name) : 'Unknown Patient';
  const visitTime = new Date(visit.scheduledFor);
  
  return `
    <div class="visit-card visit-card--${escape(visit.status)}" data-visit-id="${escape(visit.id)}">
      <div class="visit-card__time">
        <span class="visit-time">${visitTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
        <span class="visit-duration">${visit.estimatedDuration}min</span>
      </div>
      <div class="visit-card__content">
        <h4>${patientName}</h4>
        <p class="visit-type">${escape(visit.visitTypeName)}</p>
        ${visit.status === 'scheduled' ? `
          <button class="btn-small btn-primary" data-action="start-visit" data-visit-id="${escape(visit.id)}">
            ${icon('play')} Start Visit
          </button>
        ` : visit.status === 'in_progress' ? `
          <button class="btn-small btn-success" data-action="complete-visit" data-visit-id="${escape(visit.id)}">
            ${icon('checkSquare')} Complete
          </button>
        ` : `
          <span class="status-badge status-badge--${escape(visit.status)}">${escape(visit.status)}</span>
        `}
      </div>
    </div>
  `;
}

// ============================================
// Visit Documentation Form
// ============================================

export function renderVisitDocumentation(visit, patient, state) {
  const V = visitChrome(state);
  const patientName = escape(patient.preferredName || patient.name);
  
  return `
    <div class="visit-documentation">
      <div class="documentation-header">
        <h2>${V.docTitle}</h2>
        <p>${patientName} • ${escape(visit.visitTypeName)}</p>
      </div>

      <form class="soap-form" data-form="visit-documentation" data-visit-id="${escape(visit.id)}">
        
        <!-- Checklist -->
        <div class="checklist-section">
          <h3>${icon('checkSquare')} ${V.checklist}</h3>
          <div class="checklist">
            ${visit.checklist.map((item, idx) => `
              <label class="checklist-item ${item.completed ? 'is-complete' : ''}">
                <input 
                  type="checkbox" 
                  name="checklist_${idx}" 
                  ${item.completed ? 'checked' : ''}
                  data-action="toggle-checklist-item"
                  data-index="${idx}">
                <span>${escape(item.item)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <!-- SOAP Notes -->
        <div class="soap-section">
          <h3>SOAP Documentation</h3>
          
          <!-- Subjective -->
          <div class="soap-field">
            <label>Subjective (S)</label>
            <p class="field-hint">Patient/family reports, complaints, symptoms</p>
            <textarea name="subjective" rows="3" placeholder="Patient reports...">${escape(visit.subjective || '')}</textarea>
          </div>

          <!-- Objective -->
          <div class="soap-field">
            <label>Objective (O)</label>
            <p class="field-hint">Observations, vital signs, cognitive status</p>
            <textarea name="objective" rows="3" placeholder="On examination...">${escape(visit.objective || '')}</textarea>
          </div>

          <!-- Assessment -->
          <div class="soap-field">
            <label>Assessment (A)</label>
            <p class="field-hint">Clinical impression, progress evaluation</p>
            <textarea name="assessment" rows="3" placeholder="Clinical assessment...">${escape(visit.assessment || '')}</textarea>
          </div>

          <!-- Plan -->
          <div class="soap-field">
            <label>Plan (P)</label>
            <p class="field-hint">Interventions, medications, referrals, follow-up</p>
            <textarea name="plan" rows="4" placeholder="Treatment plan...">${escape(visit.plan || '')}</textarea>
          </div>
        </div>

        <!-- Interventions -->
        <div class="form-section">
          <label>Interventions Provided</label>
          <div class="checkbox-group">
            <label><input type="checkbox" name="intervention_education" value="patient_education"> Patient Education</label>
            <label><input type="checkbox" name="intervention_medication" value="medication_review"> Medication Review</label>
            <label><input type="checkbox" name="intervention_counseling" value="family_counseling"> Family Counseling</label>
            <label><input type="checkbox" name="intervention_cognitive" value="cognitive_exercises"> Cognitive Exercises</label>
            <label><input type="checkbox" name="intervention_safety" value="safety_assessment"> Safety Assessment</label>
          </div>
        </div>

        <!-- Follow-up -->
        <div class="form-section">
          <label class="checkbox-label">
            <input type="checkbox" name="follow_up_required" ${visit.followUpRequired ? 'checked' : ''}>
            Follow-up Required
          </label>
          <div class="form-row">
            <div class="form-field">
              <label>Follow-up Date</label>
              <input type="date" name="follow_up_date" value="${visit.followUpDate || ''}">
            </div>
            <div class="form-field">
              <label>Follow-up Notes</label>
              <input type="text" name="follow_up_notes" placeholder="Next visit purpose..." value="${escape(visit.followUpNotes || '')}">
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" data-action="save-draft">
            ${icon('save')} Save Draft
          </button>
          <button type="submit" class="btn-primary">
            ${icon('checkSquare')} Complete Visit
          </button>
        </div>
      </form>
    </div>
  `;
}

// ============================================
// Schedule Visit Form
// ============================================

export function renderScheduleVisitForm(patients, state) {
  const V = visitChrome(state);
  return `
    <div class="schedule-visit-form">
      <h2>${V.newVisit}</h2>
      
      <form data-form="schedule-visit">
        <div class="form-field">
          <label>Patient</label>
          <select name="patient_id" required>
            <option value="">Select patient...</option>
            ${patients.map(p => `
              <option value="${escape(p.id)}">${escape(p.preferredName || p.name)}</option>
            `).join('')}
          </select>
        </div>

        <div class="form-field">
          <label>Visit Type</label>
          <select name="visit_type" required>
            ${Object.values(VISIT_TYPES).map(type => `
              <option value="${escape(type.id)}">${escape(type.name)} (${type.duration}min)</option>
            `).join('')}
          </select>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label>Date</label>
            <input type="date" name="visit_date" required>
          </div>
          <div class="form-field">
            <label>Time</label>
            <input type="time" name="visit_time" required>
          </div>
        </div>

        <div class="form-field">
          <label>Notes (Optional)</label>
          <textarea name="visit_notes" rows="2" placeholder="Any special instructions..."></textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" data-action="close-schedule-form">${V.cancel}</button>
          <button type="submit" class="btn-primary">${V.newVisit.replace(/^\+ /, '')}</button>
        </div>
      </form>
    </div>
  `;
}

// Export for app.js integration
if (typeof window !== 'undefined') {
  window.SmritiVisits = {
    renderCalendar: renderVisitCalendar,
    renderDocumentation: renderVisitDocumentation,
    renderScheduleForm: renderScheduleVisitForm
  };
}
