# PHC Print Verification — ASHA Patient Report (upgrade #14 prep)

What shipped: a `@media print` block at the end of `www/app.css` covering the
ASHA report views (`renderReportsDashboard` / `renderPatientReport` in
`www/components/asha-reports-ui.js`). It hides app chrome (header, bottom nav,
header pills, speech/audio controls, toasts, clinical sub-nav, report action
buttons), expands report cards to full width, and forces black-on-white.

How to verify print output: open the Reports → Patient Progress Report view,
use the Print button (or browser Print → Save as PDF), and confirm only the
report content appears on white, readable when printed in greyscale.

> Scope reminder: SmritiSetu is a **wellness-adaptation companion, not a
> clinical diagnostic tool**. Nothing in the printed report may claim or imply
> a diagnosis, prescription, insurance eligibility, or ABDM-linked health
> record. Confirm every item below with a real ASHA worker before PHC use.

## Open questions for a real ASHA worker

### 1. Field names in Assamese (and the other 6 languages)
- [ ] Is "Patient Progress Report / ৰোগীৰ অগ্ৰগতি প্ৰতিবেদন" the term the PHC
      register uses, or should it match an existing form name?
- [ ] "Cognitive Status / Assessments / Latest Score /30 / Trend" — are these
      the right Assamese words, or do PHC staff expect the English clinical
      terms (as kept on screen) even on the printed page?
- [ ] "Visit Compliance — Total / Completed / Missed / Compliance Rate" — confirm
      wording and whether a % or a raw count is preferred.
- [ ] "Clinical Recommendations" — confirm heading; is "recommendation" too
      strong (implies prescription)? Would "suggested next steps" be safer?
- [ ] Patient identifier on print: preferred name only, or must it include
      full legal name + age/sex + village + ASHA worker name + date?

### 2. Units and numbers
- [ ] Cognitive scores print as `X/30` — confirm the denominator is always 30
      for both MoCA and MMSE in PHC practice, or label per test type.
- [ ] Dates print via `toLocaleDateString('en-IN')` (DD/MM/YYYY) — confirm this
      matches the PHC register format.
- [ ] Visit durations print in minutes (`avgDuration min`) — confirm unit.
- [ ] Trend values (`improving / stable / declining`) — confirm these words do
      not overstate; should the printout show raw score history only?

### 3. Signature line
- [ ] Printed report currently has **no signature block** — confirm required
      lines, e.g. ASHA signature + date, patient/family acknowledgement, and
      supervising ANM/CHO countersign (name + designation + date).
- [ ] Does the PHC require a stamp/seal box on the printout?

### 4. Consent wording
- [ ] Confirm the exact consent sentence for sharing a printed home-visit
      summary with the PHC (Assamese + English), including who consents
      (patient or family caregiver) and where the tick/signature goes.
- [ ] Confirm data-minimisation: should photos, full memory stories, or chat
      transcripts ever appear on print? (Current report excludes them — keep?)
- [ ] Confirm retention: how long may the family keep the printout, and how
      are reprints handled if details change?

### 5. ABDM non-claim reminder
- [ ] Confirm the printed page must carry a footer such as: "SmritiSetu is a
      wellness companion, not a medical device. This summary is not a
      diagnosis, prescription, or ABDM-linked health record."
- [ ] Confirm the footer wording in Assamese (and whether Hindi/English must
      also appear for PHC filing).
- [ ] Confirm no ABHA ID, ABDM claim, insurance, or reimbursement language
      appears anywhere on the printout.

## Print QA checklist (technical)
- [ ] Header, bottom nav, audio/speech buttons, toasts, and report action
      buttons are hidden on the printed page.
- [ ] Report cards span the full page width; no clipped tables or charts.
- [ ] Greyscale print remains legible (severity colours degrade to readable
      black-on-white; no information carried by colour alone).
- [ ] Multi-page reports break cleanly (no orphaned headings) on A4.
