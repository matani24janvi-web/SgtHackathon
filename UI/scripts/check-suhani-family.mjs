import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

const origin = process.env.EASYCARE_UI_URL || 'http://127.0.0.1:5173';
const nativeFetch = globalThis.fetch;
globalThis.fetch = (url, options) => nativeFetch(
  typeof url === 'string' && url.startsWith('/') ? origin + url : url, options);
async function api(path, body) {
  const response = await fetch(origin + '/api' + path, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  } : undefined);
  assert.equal(response.status, 200, path + ' HTTP status');
  return response.json();
}
let server;
try {
  const account = await api('/caregivers/login', { email: 'yami.khan@example.test', password: 'EasyCareDemo123!' });
  assert.equal(account.name, 'Yami Khan');
  const linked = await api('/caregivers/' + account.caregiverId + '/patients');
  const names = ['Suhani Shah', 'Meera Shah', 'Rajesh Shah'];
  assert.deepEqual(linked.map(p => p.name).sort(), [...names].sort());
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  const { loadPatient } = await server.ssrLoadModule('/src/api/easycare.js');
  const { default: Dashboard } = await server.ssrLoadModule('/src/features/caregiver/CaregiverDashboard.jsx');
  const patients = await Promise.all(linked.map(p => loadPatient(p.patientId)));
  for (const patient of patients) {
    assert.ok(patient.labHistory.length >= 3, patient.name + ' trend dates');
    assert.ok(patient.medicines.length >= 2, patient.name + ' doses');
    assert.ok(patient.documents.length >= 3, patient.name + ' documents');
    assert.ok(patient.summaries.length >= 3, patient.name + ' summaries');
    for (const doc of patient.documents.filter(d => d.url?.startsWith('/demo-reports/'))) {
      assert.equal((await fetch(origin + doc.url)).status, 200, doc.url);
    }
    await api('/patients/login', { email: patient.name.split(' ')[0].toLowerCase() + '.shah@example.test', password: 'EasyCareDemo123!' });
    for (const initialTab of ['home', 'medicines', 'insights', 'family']) {
      const noop = () => {};
      const html = renderToString(React.createElement(Dashboard, {
        initialTab, caregiverName: account.name, caregiverId: account.caregiverId,
        patients, activePatientId: patient.id, lang: 'en', onSelectPatient: noop,
        onLangChange: noop, onSwitchRole: noop, onDoseAction: noop, onConfirmExtraction: noop,
        onAddMedicine: noop, onAddPatient: noop, onAddCaregiverLink: noop,
        onSaveFamilyVoiceClip: noop, onGenerateReport: noop, onShareReport: noop, onDoctorQuestions: noop
      }));
      assert.ok(html.includes('Yami Khan') && html.includes('Family'), initialTab + ' render');
    }
    console.log('PASS', patient.name, patient.labHistory.length + ' trend dates, 4 caregiver tabs');
  }
  console.log('PASS caregiver login, patient logins, linked profiles, PDFs and dashboard renders');
} finally {
  globalThis.fetch = nativeFetch;
  if (server) await server.close();
}
