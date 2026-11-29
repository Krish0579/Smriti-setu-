/**
 * SOS emergency card (upgrade #13).
 *
 * Pure render module — no side effects. Big-touch, high-contrast card for
 * the elder home screen: a prominent "Call caregiver" tel: link plus a
 * secondary "Call 108 (Emergency)" tel:108 button and a reassurance line.
 *
 * Number source: patient.caregiverContact. When absent, a localized
 * fallback text (caregiver name or "no number saved") is shown instead of
 * a dead link; the 108 button is always rendered.
 *
 * INTEGRATOR WIRING (suggested — do not apply here):
 *   patient-home.js: import { renderSosCard } from './sos-card.js';
 *   Suggested anchor: end of renderPatientHome(), immediately AFTER the
 *   "Today's Gentle Routine Checklist" block (section 4, `.patient-routine`)
 *   and BEFORE the "Calming Reassurance Note" block (section 5), i.e.
 *   insert `${renderSosCard(state)}` between those two blocks so the
 *   emergency card sits below the routine and above the footer note.
 */

import { patientFor } from '../services/care-records.js';
import { normLang, pick } from '../services/language.js';

const escape = value => String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);

function telHref(number) {
  const digits = String(number || '').replace(/[^+0-9]/g, '');
  return digits ? `tel:${digits}` : '';
}

export function renderSosCard(state) {
  const s = state || {};
  const lang = normLang((s.preferences && s.preferences.language) || 'en');
  const pk = m => pick(lang, m);

  const raw = (s.careRecords) || {};
  const records = {
    patients: Array.isArray(raw.patients) ? raw.patients : [],
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    memories: Array.isArray(raw.memories) ? raw.memories : [],
    activities: Array.isArray(raw.activities) ? raw.activities : [],
    alerts: Array.isArray(raw.alerts) ? raw.alerts : [],
    notes: Array.isArray(raw.notes) ? raw.notes : []
  };
  let patient = null;
  try {
    patient = patientFor(records, s.selectedPatientId || (s.profile && s.profile.id) || '') || null;
  } catch (_) {
    patient = records.patients[0] || null;
  }
  const p = patient || {};
  const caregiverName = p.caregiverName || '';
  const number = String(p.caregiverContact || '').trim();
  const href = telHref(number);

  const STR = {
    title: { en: 'Need help?', as: 'সহায় লাগে নেকি?', bn: 'সাহায্য লাগবে?', hi: 'मदद चाहिए?', pa: 'ਮਦਦ ਚਾਹੀਦੀ ਹੈ?', ur: 'مدد چاہیے؟', ne: 'मद्दत चाहियो?' },
    sub: { en: 'Tap a button below to call someone you trust.', as: 'বিশ্বাসৰ মানুহক ফোন কৰিবলৈ তলৰ বুটাম টিপক।', bn: 'বিশ্বস্ত কাউকে ফোন করতে নিচের বোতাম চাপুন।', hi: 'किसी भरोसेमंद व्यक्ति को फोन करने के लिए नीचे बटन दबाएँ।', pa: 'ਕਿਸੇ ਭਰੋਸੇਮੰਦ ਵਿਅਕਤੀ ਨੂੰ ਫ਼ੋਨ ਕਰਨ ਲਈ ਹੇਠਾਂ ਬਟਨ ਦੱਬੋ।', ur: 'کسی قابل اعتماد شخص کو فون کرنے کے لیے نیچے بٹن دبائیں۔', ne: 'विश्वासिलो व्यक्तिलाई फोन गर्न तलको बटन थिच्नुहोस्।' },
    callCaregiver: { en: 'Call caregiver', as: 'যত্নকৰ্তালৈ ফোন কৰক', bn: 'সেবাদানকারীকে ফোন করুন', hi: 'देखभालकर्ता को फोन करें', pa: 'ਦੇਖਭਾਲਕਰਤਾ ਨੂੰ ਫ਼ੋਨ ਕਰੋ', ur: 'نگہداشت کار کو فون کریں', ne: 'हेरचाहकर्तालाई फोन गर्नुहोस्' },
    call108: { en: 'Call 108 (Emergency)', as: '১০৮ লৈ ফোন কৰক (জৰুৰী)', bn: '১০৮-এ ফোন করুন (জরুরি)', hi: '108 पर फोन करें (आपातकाल)', pa: '108 ਤੇ ਫ਼ੋਨ ਕਰੋ (ਐਮਰਜੈਂਸੀ)', ur: '108 پر فون کریں (ایمرجنسی)', ne: '१०८ मा फोन गर्नुहोस् (आपतकालीन)' },
    reassure: { en: 'You are safe. Help is one tap away.', as: 'আপুনি নিৰাপদ। সহায় মাথোঁ এটা টিপৰ দূৰত।', bn: 'আপনি নিরাপদে আছেন। সাহায্য এক ট্যাপ দূরে।', hi: 'आप सुरक्षित हैं। मदद बस एक टैप दूर है।', pa: 'ਤੁਸੀਂ ਸੁਰੱਖਿਅਤ ਹੋ। ਮਦਦ ਬਸ ਇੱਕ ਟੈਪ ਦੂਰ ਹੈ।', ur: 'آپ محفوظ ہیں۔ مدد بس ایک ٹیپ کی دوری پر ہے۔', ne: 'तपाईं सुरक्षित हुनुहुन्छ। मद्दत एक ट्याप टाढा छ।' },
    noNumber: { en: 'No caregiver number saved', as: 'যত্নকৰ্তাৰ নম্বৰ দিয়া হোৱা নাই', bn: 'সেবাদানকারীর নম্বর দেওয়া হয়নি', hi: 'देखभालकर्ता का नंबर दर्ज नहीं', pa: 'ਦੇਖਭਾਲਕਰਤਾ ਦਾ ਨੰਬਰ ਦਰਜ ਨਹੀਂ', ur: 'نگہداشت کار کا نمبر درج نہیں', ne: 'हेरचाहकर्ताको नम्बर राखिएको छैन' }
  };

  const caregiverBlock = href
    ? `<a class="sos-card__btn sos-card__btn--primary" href="${escape(href)}" style="display:flex;align-items:center;justify-content:center;gap:10px;min-height:64px;border-radius:16px;background:#065f46;color:#ffffff;font-weight:800;font-size:1.15rem;text-decoration:none;padding:14px 18px;" aria-label="${pk(STR.callCaregiver)}${caregiverName ? ` — ${escape(caregiverName)}` : ''}">📞 ${pk(STR.callCaregiver)}${caregiverName ? ` · ${escape(caregiverName)}` : ''}</a>`
    : `<p class="sos-card__fallback" style="margin:0 0 4px;min-height:64px;display:flex;align-items:center;justify-content:center;border-radius:16px;background:#f1f5f9;color:#334155;font-weight:700;font-size:1rem;border:2px dashed #94a3b8;padding:14px 18px;text-align:center;">${caregiverName ? escape(caregiverName) : ''}${caregiverName ? ' · ' : ''}${pk(STR.noNumber)}</p>`;

  return `
    <section class="sos-card" aria-labelledby="sos-title" style="background:#ffffff;border:3px solid #065f46;border-radius:22px;padding:22px;margin:0 0 20px;box-shadow:0 4px 16px rgba(6,95,70,0.12);">
      <h2 id="sos-title" style="margin:0 0 6px;font-size:1.4rem;font-weight:800;color:#064e3b;">🆘 ${pk(STR.title)}</h2>
      <p style="margin:0 0 16px;font-size:1rem;color:#334155;font-weight:600;">${pk(STR.sub)}</p>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${caregiverBlock}
        <a class="sos-card__btn sos-card__btn--emergency" href="tel:108" style="display:flex;align-items:center;justify-content:center;gap:10px;min-height:64px;border-radius:16px;background:#ffffff;color:#7f1d1d;font-weight:800;font-size:1.15rem;text-decoration:none;border:3px solid #7f1d1d;padding:14px 18px;" aria-label="${pk(STR.call108)}">🚨 ${pk(STR.call108)}</a>
      </div>
      <p style="margin:14px 0 0;font-size:0.95rem;color:#065f46;font-weight:700;text-align:center;">🌿 ${pk(STR.reassure)}</p>
    </section>`;
}
