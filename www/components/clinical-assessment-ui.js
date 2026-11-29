/**
 * Clinical Assessment UI for ASHA/Nurse Portal
 * =============================================
 * 
 * Interactive interface for conducting MoCA and MMSE assessments.
 * Features:
 * - Step-by-step guided assessment
 * - Real-time scoring
 * - Voice instructions in local languages
 * - Visual aids and reference materials
 * - Automatic report generation
 */

import { 
  MOCA_ASSESSMENT, 
  MMSE_ASSESSMENT, 
  CLOCK_DRAWING_TEST,
  getPatientAssessments,
  ensureStarterAssessments
} from '../services/clinical-assessment.js';
import { normLang, pick } from '../services/language.js';

// Screen chrome in all 7 offered languages. Standardised instrument names and
// clinical content (MoCA, MMSE, point scales) stay in English per PHC practice.
const assessChrome = (state) => {
  const lang = normLang(state?.preferences?.language || 'en');
  const pk = (m) => pick(lang, m);
  return { lang, pk,
    title: pk({ en: 'Clinical Assessment', as: 'ক্লিনিক মূল্যায়ন', bn: 'ক্লিনিক্যাল মূল্যায়ন', hi: 'क्लिनिकल मूल्यांकन', pa: 'ਕਲੀਨਿਕਲ ਮੁਲਾਂਕਣ', ur: 'کلینیکل جائزہ', ne: 'क्लिनिकल मूल्याङ्कन' }),
    selectFor: pk({ en: 'Select an assessment tool for', as: 'মূল্যায়ন সঁজুলি বাছক:', bn: 'মূল্যায়ন সরঞ্জাম বেছে নিন:', hi: 'मूल्यांकन उपकरण चुनें:', pa: 'ਮੁਲਾਂਕਣ ਔਜ਼ਾਰ ਚੁਣੋ:', ur: 'جائزہ آلہ منتخب کریں:', ne: 'मूल्याङ्कन उपकरण छान्नुहोस्:' }),
    recent: pk({ en: 'Recent Assessments', as: 'শেহতীয়া মূল্যায়ন', bn: 'সাম্প্রতিক মূল্যায়ন', hi: 'हाल के मूल्यांकन', pa: 'ਹਾਲ ਦੇ ਮੁਲਾਂਕਣ', ur: 'حالیہ جائزے', ne: 'भर्खरका मूल्याङ्कन' }),
    complete: pk({ en: 'Assessment Complete', as: 'মূল্যায়ন সম্পূৰ্ণ', bn: 'মূল্যায়ন সম্পূর্ণ', hi: 'मूल्यांकन पूर्ण', pa: 'ਮੁਲਾਂਕਣ ਪੂਰਾ', ur: 'جائزہ مکمل', ne: 'मूल्याङ्कन पूरा' })
  };
};

const escape = value => String(value ?? '').replace(/[&<>'>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

function icon(name) {
  const paths = {
    clipboard: '<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>',
    brain: '<path d="M9.5 2a2.5 2.5 0 0 1 5 0v.5a2.5 2.5 0 0 1-5 0V2zM6.5 4.5a3 3 0 0 1 6 0v10a3 3 0 0 1-6 0v-10z"/><circle cx="9.5" cy="8" r="1"/><circle cx="12.5" cy="11" r="1"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    alertTriangle: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    trendingUp: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    trendingDown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;max-width:24px;max-height:24px;flex-shrink:0;vertical-align:middle;display:inline-block;">${paths[name] || ''}</svg>`;
}

// ============================================
// Assessment Selection Screen
// ============================================

export function renderAssessmentSelection(patient, state, store) {
  const A = assessChrome(state);
  const patientName = escape(patient.preferredName || patient.name);
  if (store && patient.id) ensureStarterAssessments(store, patient.id);
  const recentAssessments = (state.recentAssessments && state.recentAssessments.length > 0)
    ? state.recentAssessments
    : (store && patient.id ? getPatientAssessments(store, patient.id) : []);

  return `
    <div class="clinical-assessment-selection">
      <div class="assessment-header">
        <h2>${icon('clipboard')} ${A.title}</h2>
        <p>${A.selectFor} <strong>${patientName}</strong></p>
      </div>

      <div class="assessment-cards">
        <!-- MoCA Card -->
        <button class="assessment-card" data-action="start-assessment" data-assessment="moca" data-patient-id="${escape(patient.id)}">
          <div class="assessment-card__header">
            <div class="assessment-card__icon">${icon('brain')}</div>
            <div>
              <h3>MoCA Assessment</h3>
              <p>Montreal Cognitive Assessment</p>
            </div>
          </div>
          <div class="assessment-card__body">
            <ul>
              <li>30-point comprehensive test</li>
              <li>8 cognitive domains</li>
              <li>10-15 minutes</li>
              <li>Recommended for early detection</li>
            </ul>
          </div>
          <div class="assessment-card__footer">
            <span class="assessment-badge">Gold Standard</span>
            <span class="assessment-arrow">${icon('arrowRight')}</span>
          </div>
        </button>

        <!-- MMSE Card -->
        <button class="assessment-card" data-action="start-assessment" data-assessment="mmse" data-patient-id="${escape(patient.id)}">
          <div class="assessment-card__header">
            <div class="assessment-card__icon">${icon('clipboard')}</div>
            <div>
              <h3>MMSE Assessment</h3>
              <p>Mini-Mental State Examination</p>
            </div>
          </div>
          <div class="assessment-card__body">
            <ul>
              <li>30-point screening test</li>
              <li>5 cognitive areas</li>
              <li>7-10 minutes</li>
              <li>Quick cognitive screening</li>
            </ul>
          </div>
          <div class="assessment-card__footer">
            <span class="assessment-badge">Standard</span>
            <span class="assessment-arrow">${icon('arrowRight')}</span>
          </div>
        </button>

        <!-- Clock Drawing Test Card -->
        <button class="assessment-card" data-action="start-assessment" data-assessment="clock" data-patient-id="${escape(patient.id)}">
          <div class="assessment-card__header">
            <div class="assessment-card__icon">${icon('clock')}</div>
            <div>
              <h3>Clock Drawing Test</h3>
              <p>Visuospatial Assessment</p>
            </div>
          </div>
          <div class="assessment-card__body">
            <ul>
              <li>10-point visuospatial test</li>
              <li>Executive function</li>
              <li>2-3 minutes</li>
              <li>Quick screening tool</li>
            </ul>
          </div>
          <div class="assessment-card__footer">
            <span class="assessment-badge">Quick</span>
            <span class="assessment-arrow">${icon('arrowRight')}</span>
          </div>
        </button>
      </div>

      ${recentAssessments.length > 0 ? `
        <div class="recent-assessments">
          <h3>${A.recent}</h3>
          <div class="assessment-history-list">
            ${recentAssessments.slice(0, 3).map(assessment => `
              <div class="assessment-history-item">
                <div class="assessment-history-item__icon">${icon('fileText')}</div>
                <div class="assessment-history-item__content">
                  <strong>${escape(assessment.assessmentType.toUpperCase())}</strong>
                  <p>${new Date(assessment.completedAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div class="assessment-history-item__score">
                  <strong>${assessment.totalScore}/${assessment.maxScore}</strong>
                  <span class="severity-badge severity-badge--${escape(assessment.severity)}">${escape(assessment.severity)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

// ============================================
// MoCA Assessment Flow
// ============================================

export function getAssessmentConfig(type) {
  if (type === 'mmse') return MMSE_ASSESSMENT;
  if (type === 'clock' || type === 'clock_drawing') {
    return {
      id: 'clock',
      name: 'Clock Drawing Test (CDT)',
      totalPoints: 10,
      duration: '2-3 minutes',
      sections: [
        {
          id: 'clock_execution',
          name: 'Clock Face & Hand Placement',
          maxPoints: 10,
          tests: [
            {
              id: 'clock_drawing',
              name: 'Clock Drawing (10 past 11)',
              points: 10,
              instruction: 'Ask the patient to draw a circular clock face, fill in all numbers 1 to 12, and draw the hands pointing to 11:10 (ten past eleven).',
              scoring: 'Circle contour (1-2 pts), all 12 numbers in sequence & inside (1-4 pts), hour hand to 11 and minute hand to 2 (1-4 pts).'
            }
          ]
        }
      ]
    };
  }
  return MOCA_ASSESSMENT;
}

export function renderAssessmentFlow(patient, assessmentType = 'moca', state) {
  const A = assessChrome(state);
  const assessment = getAssessmentConfig(assessmentType);
  const currentSection = state.currentSection || 0;
  const responses = state.assessmentResponses || [];
  const section = assessment.sections[currentSection];
  
  if (!section) {
    return renderAssessmentResults(patient, assessmentType, responses, state);
  }
  
  const progress = Math.round((currentSection / assessment.sections.length) * 100);
  
  return `
    <div class="clinical-assessment-flow" style="display:flex;flex-direction:column;gap:16px;">
      <!-- Progress Header -->
      <div class="assessment-flow-header" style="display:flex;align-items:center;justify-content:space-between;border-bottom:1.5px solid #e2e8f0;padding-bottom:14px;flex-wrap:wrap;gap:10px;">
        <button class="btn-back" data-action="cancel-assessment" style="padding:6px 14px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;">${icon('arrowLeft')} ${A.pk({ en: 'Cancel', as: 'বাতিল', bn: 'বাতিল', hi: 'रद्द करें', pa: 'ਰੱਦ ਕਰੋ', ur: 'منسوخ کریں', ne: 'रद्द गर्नुहोस्' })}</button>
        <div class="assessment-progress" style="flex:1;min-width:200px;text-align:center;">
          <div class="assessment-progress__bar" style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-bottom:6px;">
            <div class="assessment-progress__fill" style="width: ${progress}%;height:100%;background:#059669;border-radius:999px;transition:width 0.3s;"></div>
          </div>
          <p style="margin:0;font-size:0.82rem;color:#64748b;font-weight:600;">${A.pk({ en: 'Section', as: 'খণ্ড', bn: 'অংশ', hi: 'खंड', pa: 'ਭਾਗ', ur: 'حصہ', ne: 'खण्ड' })} ${currentSection + 1} / ${assessment.sections.length}: <strong>${escape(section.name)}</strong></p>
        </div>
        <span style="font-size:0.75rem;font-weight:800;background:#f0fdf4;color:#059669;border:1px solid #86efac;padding:3px 10px;border-radius:999px;">${escape(assessment.name.split('(')[0].trim())}</span>
      </div>

      <!-- Section Content -->
      <div class="assessment-section">
        <div class="assessment-section__header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h3 style="margin:0;font-size:1.15rem;font-weight:800;color:#0f172a;">${escape(section.name)}</h3>
          <span class="points-badge" style="background:#e0f2fe;color:#0369a1;font-weight:800;font-size:0.8rem;padding:4px 10px;border-radius:999px;">Max ${section.maxPoints} pts</span>
        </div>

        ${renderAssessmentSectionContent(section, currentSection, state)}

        <!-- Navigation -->
        <div class="assessment-navigation" style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
          ${currentSection > 0 ? `
            <button type="button" class="btn-secondary" data-action="prev-section" style="padding:9px 18px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;font-weight:700;cursor:pointer;">
              ${icon('arrowLeft')} ${A.pk({ en: 'Previous', as: 'পূৰ্বৱৰ্তী', bn: 'পূর্ববর্তী', hi: 'पिछला', pa: 'ਪਿਛਲਾ', ur: 'پچھلا', ne: 'अघिल्लो' })}
            </button>
          ` : '<div></div>'}
          <button type="button" class="primary-button" data-action="next-section" style="padding:10px 22px;border-radius:12px;background:#059669;border-color:#059669;color:#fff;font-weight:800;cursor:pointer;">
            ${currentSection < assessment.sections.length - 1 ? A.pk({ en: 'Next Section', as: 'পৰৱৰ্তী খণ্ড', bn: 'পরবর্তী অংশ', hi: 'अगला खंड', pa: 'ਅਗਲਾ ਭਾਗ', ur: 'اگلا حصہ', ne: 'अर्को खण्ड' }) : A.pk({ en: 'Finish Assessment', as: 'মূল্যায়ন সম্পূৰ্ণ', bn: 'মূল্যায়ন শেষ করুন', hi: 'मूल्यांकन पूरा करें', pa: 'ਮੁਲਾਂਕਣ ਪੂਰਾ ਕਰੋ', ur: 'جائزہ مکمل کریں', ne: 'मूल्याङ्कन पूरा गर्नुहोस्' })} ${icon('arrowRight')}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderMocaAssessment(patient, state) {
  return renderAssessmentFlow(patient, 'moca', state);
}

function renderAssessmentSectionContent(section, sectionIndex, state) {
  const responses = state.assessmentResponses || [];
  const tests = section.tests || [];
  
  return `
    <div class="assessment-tests" style="display:flex;flex-direction:column;gap:14px;">
      ${tests.map((test, testIndex) => {
        const assignedScore = responses[sectionIndex]?.[testIndex]?.score;
        return `
        <div class="assessment-test-card" data-section="${sectionIndex}" data-test="${testIndex}" style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:16px;padding:16px;">
          <div class="assessment-test-card__header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h4 style="margin:0;font-size:1rem;font-weight:800;color:#0f172a;">${escape(test.name)}</h4>
            <span class="test-points" style="font-size:0.8rem;color:#059669;font-weight:700;">${test.points} ${test.points === 1 ? 'point' : 'points'}</span>
          </div>
          
          <div class="assessment-test-card__instruction" style="margin-bottom:12px;">
            <p style="margin:0;font-size:0.88rem;color:#475569;line-height:1.45;"><strong>Instruction:</strong> ${escape(test.instruction || '')}</p>
          </div>

          ${test.id === 'clock_drawing' ? `
            <div class="drawing-area" style="text-align:center;margin:12px 0;">
              <canvas id="clock-canvas" width="280" height="280" style="border: 2px dashed #94a3b8; border-radius: 14px; background: white; cursor: crosshair; touch-action: none; display: inline-block;"></canvas>
              <div style="margin-top:8px;">
                <button type="button" class="btn-secondary" data-action="clear-canvas" style="padding:6px 14px;border-radius:8px;font-size:0.8rem;border:1px solid #cbd5e1;cursor:pointer;">Clear Drawing</button>
              </div>
            </div>
          ` : ''}

          ${test.words ? `
            <div class="word-list" style="margin-bottom:10px;">
              <p style="margin:0 0 6px 0;font-size:0.82rem;font-weight:700;color:#334155;">Words to repeat:</p>
              <div class="word-chips" style="display:flex;gap:6px;flex-wrap:wrap;">
                ${test.words.map(w => `<span class="word-chip" style="background:#e0f2fe;color:#0369a1;padding:4px 10px;border-radius:8px;font-weight:700;font-size:0.85rem;">${escape(w)}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          ${test.questions ? `
            <div class="sub-questions" style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
              ${test.questions.map(q => `
                <div style="font-size:0.85rem;color:#334155;background:#fff;padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;">
                  <strong>•</strong> ${escape(q.q || q)}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Scoring Interface -->
          <div class="test-scoring" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;border-top:1px solid #e2e8f0;padding-top:10px;">
            <label class="scoring-label" style="font-size:0.84rem;font-weight:700;color:#0f172a;">Award score:</label>
            <div class="scoring-buttons" style="display:flex;gap:6px;flex-wrap:wrap;">
              ${Array.from({ length: (test.points || 1) + 1 }, (_, i) => `
                <button 
                  type="button"
                  class="scoring-btn ${assignedScore === i ? 'active' : ''}" 
                  data-action="score-test" 
                  data-section="${sectionIndex}" 
                  data-test="${testIndex}" 
                  data-points="${i}"
                  style="min-width:36px;height:36px;border-radius:8px;border:1.5px solid ${assignedScore === i ? '#059669' : '#cbd5e1'};background:${assignedScore === i ? '#059669' : '#ffffff'};color:${assignedScore === i ? '#ffffff' : '#0f172a'};font-weight:800;font-size:0.88rem;cursor:pointer;padding:0 8px;">
                  ${i}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;}).join('')}
    </div>
  `;
}

// ============================================
// Assessment Results
// ============================================

export function renderAssessmentResults(patient, assessmentType, responses, state) {
  const A = assessChrome(state);
  const assessment = getAssessmentConfig(assessmentType);
  
  let totalScore = 0;
  responses.forEach(sectionResponses => {
    if (Array.isArray(sectionResponses)) {
      sectionResponses.forEach(test => {
        if (test && typeof test.score === 'number') {
          totalScore += test.score;
        }
      });
    }
  });
  
  const maxPts = assessment.totalPoints || 30;
  const percentageScore = Math.round((totalScore / maxPts) * 100);
  
  let severity = 'normal';
  let interpretation = 'Comfortable and steady response pattern observed today.';
  let severityColor = '#059669';
  
  if (percentageScore >= 80) {
    severity = 'normal';
    interpretation = 'Responses completed comfortably and steadily.';
    severityColor = '#059669';
  } else if (percentageScore >= 60) {
    severity = 'mild';
    interpretation = 'A few cognitive moments required extra gentle encouragement.';
    severityColor = '#d97706';
  } else {
    severity = 'moderate';
    interpretation = 'Supportive assistance and follow-up observations recommended.';
    severityColor = '#dc2626';
  }
  
  return `
    <div class="assessment-results animate-fade" style="display:flex;flex-direction:column;gap:18px;">
      <div class="results-header" style="display:flex;align-items:center;gap:14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:18px;padding:16px;">
        <div class="results-icon" style="width:48px;height:48px;border-radius:12px;background:#059669;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:24px;">
          ${icon('clipboard')}
        </div>
        <div>
          <h2 style="margin:0;font-size:1.3rem;font-weight:800;color:#064e3b;">${A.complete}</h2>
          <p style="margin:2px 0 0;font-size:0.88rem;color:#047857;">${escape(patient.preferredName || patient.name)} • ${escape(assessment.name)}</p>
        </div>
      </div>

      <!-- Score Card -->
      <div class="score-card" style="display:flex;justify-content:space-between;align-items:center;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:18px;padding:20px;box-shadow:0 2px 10px rgba(0,0,0,0.04);flex-wrap:wrap;gap:16px;">
        <div class="score-card__main" style="display:flex;align-items:baseline;gap:8px;">
          <span style="font-size:2.8rem;font-weight:900;color:#0f172a;line-height:1;">${totalScore}</span>
          <span style="font-size:1.1rem;color:#64748b;font-weight:700;">/ ${maxPts} pts</span>
          <span style="font-size:1.2rem;font-weight:800;color:${severityColor};margin-left:12px;">(${percentageScore}%)</span>
        </div>
        <div class="score-card__interpretation" style="flex:1;min-width:240px;text-align:right;">
          <span class="severity-badge" style="background:${severityColor}15;color:${severityColor};border:1.5px solid ${severityColor}40;font-weight:800;font-size:0.8rem;padding:4px 12px;border-radius:999px;text-transform:uppercase;">
            ${severity.toUpperCase()}
          </span>
          <p style="margin:6px 0 0;font-size:0.88rem;color:#475569;">${escape(interpretation)}</p>
        </div>
      </div>

      <!-- Section Breakdown -->
      <div class="results-breakdown" style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:18px;padding:18px;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;font-weight:800;color:#0f172a;">Section Breakdown</h3>
        <div class="breakdown-list" style="display:flex;flex-direction:column;gap:10px;">
          ${assessment.sections.map((sec, idx) => {
            const secScore = responses[idx]?.reduce((sum, test) => sum + (test?.score || 0), 0) || 0;
            const pct = Math.round((secScore / (sec.maxPoints || 1)) * 100);
            return `
              <div class="breakdown-item">
                <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:700;color:#334155;margin-bottom:4px;">
                  <span>${escape(sec.name)}</span>
                  <span>${secScore} / ${sec.maxPoints} pts</span>
                </div>
                <div style="height:6px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
                  <div style="width:${pct}%;height:100%;background:#059669;border-radius:999px;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Actions -->
      <div class="results-actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px;">
        <button type="button" class="btn-secondary" data-action="print-report" style="padding:10px 18px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;font-weight:700;cursor:pointer;">
          ${icon('fileText')} ${A.pk({ en: 'Print Summary', as: 'সাৰাংশ প্ৰিণ্ট', bn: 'সারাংশ প্রিন্ট', hi: 'सारांश प्रिंट', pa: 'ਸਾਰ ਪ੍ਰਿੰਟ', ur: 'خلاصہ پرنٹ', ne: 'सारांश प्रिन्ट' })}
        </button>
        <button type="button" class="primary-button" data-action="save-assessment" 
                data-patient-id="${escape(patient.id)}"
                data-assessment-type="${escape(assessmentType)}"
                data-total-score="${totalScore}"
                data-severity="${escape(severity)}"
                style="padding:10px 24px;border-radius:12px;background:#059669;border-color:#059669;color:#fff;font-weight:800;cursor:pointer;">
          ${icon('save')} ${A.pk({ en: 'Save Assessment to Record', as: 'মূল্যায়ন ৰেকৰ্ডত ৰাখক', bn: 'রেকর্ডে সংরক্ষণ করুন', hi: 'रिकॉर्ड में सहेजें', pa: 'ਰਿਕਾਰਡ ਵਿੱਚ ਸੰਭਾਲੋ', ur: 'ریکارڈ میں محفوظ کریں', ne: 'रेकर्डमा सुरक्षित गर्नुहोस्' })}
        </button>
      </div>
      <p style="font-size:0.75rem;color:#94a3b8;text-align:center;margin:0;font-style:italic;">${A.pk({ en: 'Supportive community observation record — not a diagnostic determination.', as: 'সহায়ক সামূহিক পৰ্যবেক্ষণ — কোনো ৰোগ নিৰ্ণয় নহয়।', bn: 'সহায়ক পর্যবেক্ষণ রেকর্ড — কোনো রোগ নির্ণয় নয়।', hi: 'सहायक अवलोकन रिकॉर्ड — कोई नैदानिक निदान नहीं।', pa: 'ਸਹਾਇਕ ਨਿਰੀਖਣ ਰਿਕਾਰਡ — ਕੋਈ ਡਾਕਟਰੀ ਜਾਂਚ ਨਹੀਂ।', ur: 'امدادی مشاہداتی ریکارڈ — کوئی طبی تشخیص نہیں۔', ne: 'सहयोगी अवलोकन रेकर्ड — कुनै निदान होइन।' })}</p>
    </div>
  `;
}

// Export for app.js integration
if (typeof window !== 'undefined') {
  window.SmritiClinicalAssessment = {
    renderSelection: renderAssessmentSelection,
    renderFlow: renderAssessmentFlow,
    renderMoca: renderMocaAssessment,
    renderResults: renderAssessmentResults,
    getConfig: getAssessmentConfig
  };
}

