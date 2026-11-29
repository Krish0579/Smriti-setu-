/**
 * SmritiSetu — ASHA patient registration wizard (asha-registration.js,
 * split from app.js). Self-contained 6-step clinical intake renderer.
 * Pure render of `state`; step actions live in app.js.
 */

export function renderAshaRegistrationModal(state) {
  const step = state.registrationStep || 1;
  const draft = state.registrationDraft || {
    name: '', age: '', gender: 'female', language: 'as', abha: '',
    address: '', phone: '', district: 'Sonitpur / Tezpur Sub-Centre', emergency: '',
    living: 'family', caregiverName: '', caregiverRelation: 'Son', caregiverPhone: '', background: '',
    stage: 'mild', diagnosis: 'Not recorded', sensory: 'none', mobility: 'independent',
    teaRoutine: 'Morning 7:30 AM warm Assam tea with ginger',
    calming: 'Tokari geet, Bihu folk rhythms & courtyard garden',
    comfort: 'Childhood Tezpur photo album, family voice notes',
    triggers: 'Sudden loud sounds or crowded rooms'
  };

  const stepsMeta = [
    { num: 1, title: 'Basic Information', icon: '👤' },
    { num: 2, title: 'Contact & Location', icon: '📍' },
    { num: 3, title: 'Caregiver & Household', icon: '🏡' },
    { num: 4, title: 'Clinical & Memory Profile', icon: '🩺' },
    { num: 5, title: 'Daily Habits & Comfort', icon: '🍵' },
    { num: 6, title: 'Confirmation & Enrollment', icon: '✓' }
  ];

  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="modal asha-reg-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="asha-reg-title" data-modal-panel style="max-width:580px;max-height:90vh;overflow-y:auto;padding:24px;border-radius:24px;background:#ffffff;box-shadow:0 12px 40px rgba(0,0,0,0.18);">
        
        <!-- Wizard Header -->
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <span style="font-size:0.75rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#0369a1;background:#e0f2fe;padding:4px 10px;border-radius:999px;">ASHA Field Clinical Intake</span>
            <h2 id="asha-reg-title" style="margin:8px 0 2px;font-size:1.35rem;color:#083727;">Step ${step} of 6: ${stepsMeta[step - 1].title}</h2>
            <p style="margin:0;font-size:0.84rem;color:#64748b;">Community Dementia Care Registration • Sub-Centre Tezpur</p>
          </div>
          <button class="btn-subnav" data-action="close-modal" aria-label="Close" style="padding:6px 12px;font-size:1rem;border-radius:8px;">✕</button>
        </div>

        <!-- Progress Bar -->
        <div style="width:100%;height:6px;background:#e2e8f0;border-radius:999px;margin-bottom:20px;overflow:hidden;">
          <div style="width:${(step / 6) * 100}%;height:100%;background:linear-gradient(90deg, #0284c7 0%, #16a34a 100%);border-radius:999px;transition:width 0.3s ease;"></div>
        </div>

        <!-- Step Indicator Pills -->
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:20px;">
          ${stepsMeta.map(m => `
            <div style="text-align:center;">
              <div style="width:28px;height:28px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:800;background:${step === m.num ? '#0284c7' : (step > m.num ? '#16a34a' : '#f1f5f9')};color:${step >= m.num ? '#ffffff' : '#64748b'};">
                ${step > m.num ? '✓' : m.num}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Step Content Forms -->
        <form data-form="asha-step-form" id="asha-reg-step-form" onsubmit="event.preventDefault();">
          ${step === 1 ? `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Patient Full Name (ৰোগীৰ সম্পূৰ্ণ নাম) *</label>
                <input type="text" id="reg-name" name="name" class="form-input" required value="${draft.name || ''}" placeholder="e.g. ধৰিত্ৰী দেৱী (Dharitri Devi)" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Age (বয়স) *</label>
                  <input type="number" id="reg-age" name="age" class="form-input" required value="${draft.age || ''}" placeholder="e.g. 72" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                </div>
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Gender (লিঙ্গ)</label>
                  <select id="reg-gender" name="gender" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                    <option value="female" ${draft.gender === 'female' ? 'selected' : ''}>Female (মহিলা)</option>
                    <option value="male" ${draft.gender === 'male' ? 'selected' : ''}>Male (পুৰুষ)</option>
                    <option value="other" ${draft.gender === 'other' ? 'selected' : ''}>Other (অন্যান্য)</option>
                  </select>
                </div>
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Primary Language (मातृभाषा)</label>
                <select id="reg-language" name="language" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                  <option value="en" ${draft.language === 'en' ? 'selected' : ''}>English</option>
                  <option value="as" ${draft.language === 'as' ? 'selected' : ''}>অসমীয়া (Assamese)</option>
                  <option value="bn" ${draft.language === 'bn' ? 'selected' : ''}>বাংলা (Bengali)</option>
                  <option value="hi" ${draft.language === 'hi' ? 'selected' : ''}>हिन्दी (Hindi)</option>
                </select>
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">ABHA / Health ID Number (আয়ুষ্মান ভাৰত স্বাস্থ্য একাউন্ট)</label>
                <input type="text" id="reg-abha" name="abha" class="form-input" value="${draft.abha || ''}" placeholder="e.g. 91-4829-1029-44" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
            </div>
          ` : ''}

          ${step === 2 ? `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Village / Ward / Residence Address (বাসস্থানৰ ঠিকনা) *</label>
                <input type="text" id="reg-address" name="address" class="form-input" required value="${draft.address || ''}" placeholder="e.g. House 14, Ward 4, Mahabhairab, Tezpur" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">District / PHC Sub-Centre</label>
                  <input type="text" id="reg-district" name="district" class="form-input" value="${draft.district || 'Sonitpur / Tezpur'}" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                </div>
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Contact Phone Number *</label>
                  <input type="tel" id="reg-phone" name="phone" class="form-input" required value="${draft.phone || ''}" placeholder="+91 94350 12345" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                </div>
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Emergency Contact & Relation (জৰুৰীকালীন যোগাযোগ)</label>
                <input type="text" id="reg-emergency" name="emergency" class="form-input" value="${draft.emergency || ''}" placeholder="e.g. Prabin Baruah (+91 98640 54321)" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
            </div>
          ` : ''}

          ${step === 3 ? `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Living Arrangement (বাসস্থানৰ ধৰণ)</label>
                <select id="reg-living" name="living" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                  <option value="family" ${draft.living === 'family' ? 'selected' : ''}>Lives with Family (পৰিয়ালৰ সৈতে থাকে)</option>
                  <option value="spouse" ${draft.living === 'spouse' ? 'selected' : ''}>Lives with Spouse only (স্বামী/স্ত্ৰীৰ সৈতে)</option>
                  <option value="attendant" ${draft.living === 'attendant' ? 'selected' : ''}>Lives alone with Attendant (সহায়কৰ সৈতে)</option>
                </select>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Primary Caregiver Name *</label>
                  <input type="text" id="reg-caregiverName" name="caregiverName" class="form-input" required value="${draft.caregiverName || ''}" placeholder="e.g. প্ৰণৱ বৰুৱা (Pranab Barua)" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                </div>
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Caregiver Relationship</label>
                  <input type="text" id="reg-caregiverRelation" name="caregiverRelation" class="form-input" value="${draft.caregiverRelation || 'Son'}" placeholder="e.g. Son / Daughter" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                </div>
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Caregiver Phone Number</label>
                <input type="tel" id="reg-caregiverPhone" name="caregiverPhone" class="form-input" value="${draft.caregiverPhone || ''}" placeholder="+91 98640 54321" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Past Profession & Cultural Background</label>
                <input type="text" id="reg-background" name="background" class="form-input" value="${draft.background || ''}" placeholder="e.g. Retired teacher, tea gardening enthusiast" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
            </div>
          ` : ''}

          ${step === 4 ? `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Dementia / Cognitive Support Stage *</label>
                <select id="reg-stage" name="stage" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                  <option value="mild" ${draft.stage === 'mild' ? 'selected' : ''}>Mild / Early Memory Support (প্ৰাথমিক স্তৰ)</option>
                  <option value="moderate" ${draft.stage === 'moderate' ? 'selected' : ''}>Moderate Memory Support (মধ্যম স্তৰ)</option>
                  <option value="advanced" ${draft.stage === 'advanced' ? 'selected' : ''}>Advanced / Comprehensive Care (উন্নত যত্ন স্তৰ)</option>
                </select>
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Known Clinical Diagnoses</label>
                <input type="text" id="reg-diagnosis" name="diagnosis" class="form-input" value="${draft.diagnosis || 'Early Cognitive Support'}" placeholder="e.g. Support needs, sensory notes (never a diagnosis)" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Sensory Support</label>
                  <select id="reg-sensory" name="sensory" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                    <option value="none" ${draft.sensory === 'none' ? 'selected' : ''}>No Impairments</option>
                    <option value="glasses" ${draft.sensory === 'glasses' ? 'selected' : ''}>Uses Reading Glasses</option>
                    <option value="hearing" ${draft.sensory === 'hearing' ? 'selected' : ''}>Hearing Support Needed</option>
                    <option value="both" ${draft.sensory === 'both' ? 'selected' : ''}>Both Vision & Hearing</option>
                  </select>
                </div>
                <div>
                  <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Mobility Status</label>
                  <select id="reg-mobility" name="mobility" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
                    <option value="independent" ${draft.mobility === 'independent' ? 'selected' : ''}>Independent Walking</option>
                    <option value="cane" ${draft.mobility === 'cane' ? 'selected' : ''}>Uses Walking Cane</option>
                    <option value="wheelchair" ${draft.mobility === 'wheelchair' ? 'selected' : ''}>Wheelchair / Assisted</option>
                  </select>
                </div>
              </div>
            </div>
          ` : ''}

          ${step === 5 ? `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Morning Tea & Wake Routine (Wake-up routine)</label>
                <input type="text" id="reg-teaRoutine" name="teaRoutine" class="form-input" value="${draft.teaRoutine || ''}" placeholder="e.g. 7:30 AM warm red tea with ginger & biscuits" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Calming Activities & Folk Songs (Quiet activities)</label>
                <input type="text" id="reg-calming" name="calming" class="form-input" value="${draft.calming || ''}" placeholder="e.g. soft folk melodies, courtyard garden walk" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Comfort Memories & Relatives (Cherished memories)</label>
                <input type="text" id="reg-comfort" name="comfort" class="form-input" value="${draft.comfort || ''}" placeholder="e.g. college days, granddaughter's voice" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
              <div>
                <label style="display:block;font-size:0.85rem;font-weight:700;color:#0f172a;margin-bottom:4px;">Discomfort / Distress Factors to Avoid (Things to avoid)</label>
                <input type="text" id="reg-triggers" name="triggers" class="form-input" value="${draft.triggers || ''}" placeholder="e.g. Sudden loud horn sounds, dark hallways" style="width:100%;padding:10px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:0.95rem;">
              </div>
            </div>
          ` : ''}

          ${step === 6 ? `
            <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:18px;padding:18px;margin-bottom:12px;">
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
                <div style="font-size:2.4rem;">👵</div>
                <div>
                  <h3 style="margin:0;font-size:1.15rem;color:#083727;font-weight:800;">${draft.name || 'New Patient'}</h3>
                  <span style="font-size:0.85rem;color:#64748b;">${draft.age || 70} yrs • ${draft.gender === 'female' ? 'Female' : 'Male'} • ABHA: ${draft.abha || 'Auto-assigned'}</span>
                </div>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;font-size:0.85rem;">
                <div>
                  <span style="color:#64748b;display:block;font-weight:700;">Location & Phone:</span>
                  <strong style="color:#0f172a;">${draft.address || 'Tezpur'}, ${draft.phone || 'N/A'}</strong>
                </div>
                <div>
                  <span style="color:#64748b;display:block;font-weight:700;">Primary Caregiver:</span>
                  <strong style="color:#0f172a;">${draft.caregiverName || 'Family Member'} (${draft.caregiverRelation || 'Caregiver'})</strong>
                </div>
                <div>
                  <span style="color:#64748b;display:block;font-weight:700;">Cognitive Support Level:</span>
                  <strong style="color:#166534;">${draft.stage === 'mild' ? 'Mild Memory Support' : (draft.stage === 'moderate' ? 'Moderate Memory Support' : 'Advanced Care')}</strong>
                </div>
                <div>
                  <span style="color:#64748b;display:block;font-weight:700;">Calming Habit:</span>
                  <strong style="color:#0f172a;">${draft.calming || 'Assam tea & gentle songs'}</strong>
                </div>
              </div>
              <div style="margin-top:14px;background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:10px 14px;display:flex;align-items:center;gap:8px;font-size:0.82rem;color:#166534;">
                <span>✓ Verified Community ASHA Record (wellness-adaptation-only)</span>
              </div>
            </div>
          ` : ''}

          <!-- Modal Navigation Buttons -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:16px;">
            ${step > 1 ? `
              <button type="button" class="secondary-button" data-action="prev-reg-step" style="padding:10px 20px;font-weight:800;border-radius:12px;">
                ◀ Back
              </button>
            ` : `<div></div>`}

            ${step < 6 ? `
              <button type="button" class="primary-button" data-action="next-reg-step" style="padding:10px 24px;font-weight:800;border-radius:12px;background:#0369a1;border-color:#0369a1;">
                Next Step ➔
              </button>
            ` : `
              <button type="button" class="primary-button" data-action="complete-asha-registration" style="padding:12px 28px;font-weight:800;border-radius:12px;background:#16a34a;border-color:#16a34a;font-size:1rem;box-shadow:0 4px 14px rgba(22,163,74,0.3);">
                ✓ Confirm & Enroll Patient
              </button>
            `}
          </div>
        </form>
      </div>
    </div>
  `;
}
