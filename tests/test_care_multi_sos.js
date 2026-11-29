import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMultiPatient } from '../www/components/care-multi-patient.js';
import { renderSosCard } from '../www/components/sos-card.js';

// Render both components across all 7 languages x (empty / typical / rich).
const LANGS = ['en', 'as', 'bn', 'hi', 'pa', 'ur', 'ne'];

const emptyRecords = () => ({ patients: [], tasks: [], memories: [], activities: [], alerts: [], notes: [] });

const typicalRecords = () => ({
  patients: [{
    id: 'elder_001', name: 'Sushma Devi', preferredName: 'Aita', language: 'as',
    caregiverName: 'Rakesh Sharma', caregiverContact: '+91 98765 43210',
    status: 'active', preferences: { notes: '' }
  }],
  tasks: [
    { id: 't1', patientId: 'elder_001', title: 'Water', detail: 'Sip', due: '09:00', status: 'open' },
    { id: 't2', patientId: 'elder_001', title: 'Medicine', detail: 'As arranged', due: '09:30', status: 'done' },
    { id: 't3', patientId: 'elder_001', title: 'Call', detail: 'Family', due: '17:00', status: 'open' }
  ],
  memories: [],
  activities: [{ id: 'a1', patientId: 'elder_001', at: new Date().toISOString(), type: 'task_completed', label: 'Medicine' }],
  alerts: [],
  notes: []
});

const richRecords = () => ({
  patients: [
    {
      id: 'elder_001', name: 'Sushma Devi', preferredName: 'Aita',
      caregiverName: 'Rakesh Sharma', caregiverContact: '+91-98765-43210',
      status: 'active', preferences: { notes: '' }
    },
    {
      id: 'elder_002', name: 'Pranab Barua', preferredName: 'Pranab',
      caregiverName: 'Mina Saikia', caregiverContact: '',
      status: 'active', preferences: { notes: '' }
    },
    {
      id: 'elder_003', name: 'Dharitri Devi', preferredName: 'Dharitri',
      caregiverName: '', caregiverContact: '+91 99887 76655',
      status: 'paused', preferences: { notes: '' }
    }
  ],
  tasks: [
    { id: 't1', patientId: 'elder_001', title: 'Water', detail: '', due: '09:00', status: 'done' },
    { id: 't2', patientId: 'elder_001', title: 'Tea', detail: '', due: '08:00', status: 'done' },
    { id: 't3', patientId: 'elder_002', title: 'Walk', detail: '', due: '16:00', status: 'open' },
    { id: 't4', patientId: 'elder_003', title: 'Song', detail: '', due: '', status: 'open' },
    { id: 't5', patientId: 'elder_003', title: 'Water', detail: '', due: '', status: 'open' }
  ],
  memories: [],
  activities: [{ id: 'a1', patientId: 'elder_002', at: new Date().toISOString(), type: 'visit', label: 'Home visit' }],
  alerts: [],
  notes: []
});

const statesFor = lang => ({
  empty: { preferences: { language: lang }, profile: { role: 'caregiver', name: 'Tester' }, careRecords: emptyRecords(), selectedPatientId: '' },
  typical: { preferences: { language: lang }, profile: { role: 'caregiver', name: 'Tester' }, careRecords: typicalRecords(), selectedPatientId: 'elder_001' },
  rich: { preferences: { language: lang }, profile: { role: 'caregiver', name: 'Tester' }, careRecords: richRecords(), selectedPatientId: 'elder_002' }
});

const countOccurrences = (html, needle) => html.split(needle).length - 1;

for (const lang of LANGS) {
  for (const [kind, state] of Object.entries(statesFor(lang))) {
    test(`multi-patient [${lang}/${kind}] renders without undefined/NaN`, () => {
      const html = renderMultiPatient(state);
      assert.equal(typeof html, 'string');
      assert.ok(html.length > 0);
      assert.ok(!html.includes('undefined'), 'must never emit undefined');
      assert.ok(!html.includes('NaN'), 'must never emit NaN');
    });

    test(`sos-card [${lang}/${kind}] renders without undefined/NaN`, () => {
      const html = renderSosCard(state);
      assert.equal(typeof html, 'string');
      assert.ok(html.length > 0);
      assert.ok(!html.includes('undefined'), 'must never emit undefined');
      assert.ok(!html.includes('NaN'), 'must never emit NaN');
    });
  }

  test(`multi-patient [${lang}] cards match patient count`, () => {
    const states = statesFor(lang);
    const expected = { empty: 0, typical: 1, rich: 3 };
    for (const [kind, state] of Object.entries(states)) {
      const html = renderMultiPatient(state);
      assert.equal(countOccurrences(html, 'multi-patient__card'), expected[kind], `${kind}: card count`);
      assert.equal(countOccurrences(html, 'data-patient-id="'), expected[kind], `${kind}: switch-button count`);
      if (expected[kind] > 0) {
        assert.ok(html.includes('data-action="select-patient"'), `${kind}: uses select-patient action`);
      }
    }
  });

  test(`sos-card [${lang}] tel links incl. 108`, () => {
    for (const state of Object.values(statesFor(lang))) {
      const html = renderSosCard(state);
      assert.ok(html.includes('tel:'), 'a tel: link is present');
      assert.ok(html.includes('tel:108'), '108 emergency link is present');
      assert.ok(html.includes('sos-card'), 'sos-card shell present');
    }
    const typicalHtml = renderSosCard(statesFor(lang).typical);
    assert.ok(typicalHtml.includes('tel:+919876543210'), 'caregiver number is dialable');
  });
}

test('minimal state shapes do not throw', () => {
  for (const minimal of [{}, { preferences: {} }, { careRecords: {} }, { careRecords: { patients: [{}] } }]) {
    const a = renderMultiPatient(minimal);
    const b = renderSosCard(minimal);
    assert.equal(typeof a, 'string');
    assert.equal(typeof b, 'string');
    assert.ok(!a.includes('undefined') && !a.includes('NaN'));
    assert.ok(!b.includes('undefined') && !b.includes('NaN'));
    assert.ok(b.includes('tel:108'), '108 present even for minimal state');
  }
});
