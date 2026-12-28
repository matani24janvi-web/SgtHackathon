import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

// Render the real dashboard against local API data without changing patient records.
const nativeFetch = globalThis.fetch;
globalThis.fetch = (url, options) => nativeFetch(
  typeof url === 'string' && url.startsWith('/') ? 'http://127.0.0.1:5173' + url : url, options
);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { loadPatient } = await server.ssrLoadModule('/src/api/easycare.js');
  const { default: Dashboard } = await server.ssrLoadModule('/src/features/caregiver/CaregiverDashboard.jsx');
  const patient = await loadPatient('40000000-0000-4000-8000-000000000001');
  const noop = () => {};
  for (const initialTab of ['home', 'medicines', 'insights', 'family']) {
  const html = renderToString(React.createElement(Dashboard, {
    initialTab,
    caregiverName: 'Vivan Sharma', caregiverId: 'acaa0d7a-d55c-4a5b-be18-27d9ba341ee8',
    patients: [patient], activePatientId: patient.id, lang: 'en',
    onSelectPatient: noop, onLangChange: noop, onSwitchRole: noop, onDoseAction: noop,
    onConfirmExtraction: noop, onAddMedicine: noop, onAddPatient: noop,
    onAddCaregiverLink: noop, onSaveFamilyVoiceClip: noop,
    onGenerateReport: noop, onShareReport: noop, onDoctorQuestions: noop
  }));
  if (!html.includes('Vivan')) throw new Error('Caregiver name missing');
  console.log('Caregiver tab rendered:', initialTab);
  }
} finally {
  globalThis.fetch = nativeFetch;
  await server.close();
}
