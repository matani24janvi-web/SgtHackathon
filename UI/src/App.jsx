import { useEffect, useState } from 'react';
import { api, loadPatient, post, request } from './api/easycare.js';
import WelcomePage from './features/welcome/WelcomePage.jsx';
import ChooseDashboardPage from './features/welcome/ChooseDashboardPage.jsx';
import PatientLoginPage from './features/onboarding/PatientLoginPage.jsx';
import CaregiverAuthPage from './features/onboarding/CaregiverAuthPage.jsx';
import PatientDashboard from './features/patient/PatientDashboard.jsx';
import CaregiverDashboard from './features/caregiver/CaregiverDashboard.jsx';
import CaregiverErrorBoundary from './features/caregiver/CaregiverErrorBoundary.jsx';
import ManagePatientModal from './features/caregiver/ManagePatientModal.jsx';

// Cheat: Screens share the current account and load patient records from Spring Boot.
export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [lang, setLang] = useState('en');
  const [patients, setPatients] = useState([]);
  const [activePatientId, setActivePatientId] = useState(null);
  const [caregiver, setCaregiver] = useState(null);
  const [actorId, setActorId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(false);

  // Cheat: Refresh the open dashboard so a caregiver's saved voice and doses reach the patient device.
  useEffect(() => {
    if (!activePatientId || !screen.endsWith('-dashboard')) return;
    const timer = setInterval(() => {
      loadPatient(activePatientId).then(patient => {
        setPatients(prev => prev.map(p => p.id === patient.id ? patient : p));
      }).catch(() => { /* The next refresh retries after a temporary connection failure. */ });
    }, 30000);
    return () => clearInterval(timer);
  }, [activePatientId, screen]);

  // Cheat: Report API errors and keep the screen open so a failed save can be retried.
  async function run(work) {
    setError('');
    setBusy(true);
    try { return await work(); }
    catch (e) { setError(e.message || 'Could not connect to the backend.'); return null; }
    finally { setBusy(false); }
  }

  async function refreshPatient(id) {
    const patient = await loadPatient(id);
    setPatients(prev => [...prev.filter(p => p.id !== id), patient]);
    return patient;
  }
  async function loadCaregiver(id) {
    const links = await api.caregiverPatients(id);
    const records = await Promise.all(links.map(link => loadPatient(link.patientId)));
    setPatients(records);
    setActivePatientId(records[0]?.id || null);
    setActorId(id);
    setScreen('caregiver-dashboard');
  }
  async function patientLogin(email, password) {
    return run(async () => {
      const account = await api.loginPatient(email, password);
      const patient = await loadPatient(account.patient_id);
      setPatients([patient]);
      setActivePatientId(patient.id);
      setActorId(account.user_id);
      setScreen('patient-dashboard');
      return true;
    });
  }
  async function setupPatient(body) {
    return run(async () => {
      const row = await api.setupPatient(body);
      const patient = await loadPatient(row.patientId);
      setPatients([patient]);
      setActivePatientId(patient.id);
      setActorId(patient.userId);
      setScreen('patient-dashboard');
      return true;
    });
  }
  async function caregiverAuth(mode, body) {
    return run(async () => {
      const account = await api.caregiverAuth(mode, body);
      setCaregiver(account);
      await loadCaregiver(account.caregiverId);
      return true;
    });
  }
  async function addPatient(body) {
    return run(async () => {
      const row = await api.createPatient(caregiver.caregiverId, body);
      await refreshPatient(row.patientId);
      setActivePatientId(row.patientId);
      setShowAdd(false);
      setNotice('Patient saved');
      return true;
    });
  }
  async function doseAction(id, medId, action) {
    return run(async () => {
      const med = patients.find(p => p.id === id)?.medicines.find(m => m.id === medId);
      if (!med?.reminderId) throw new Error('No saved dose reminder for this medicine.');
      await api.action(id, med.reminderId, ({ taken: 'TAKEN', snoozed: 'SNOOZE', skipped: 'SKIP' })[action]);
      await refreshPatient(id);
      setNotice('Dose updated');
      return true;
    });
  }
  async function addMedicine(id, body) {
    return run(async () => {
      await api.addMedicine(id, body);
      await refreshPatient(id);
      setNotice('Medicine reminder saved');
      return true;
    });
  }
  async function saveVoice(id, clip) {
    return run(async () => {
      await api.saveVoice(id, clip);
      await refreshPatient(id);
      setNotice('Family voice saved');
      return true;
    });
  }
  async function generateReport(id) {
    return run(async () => {
      const report = await api.generateReport(id);
      await refreshPatient(id);
      return report;
    });
  }
  async function shareReport(id, reportId) {
    return run(async () => {
      const share = await api.shareReport(id, reportId);
      return window.location.origin + '/?share=' + encodeURIComponent(share.shareToken);
    });
  }
  async function doctorQuestions(id, reportId) {
    return run(async () => post(api.patient(id) + '/summaries/' + reportId + '/doctor-questions'));
  }
  async function confirmExtraction(id, data) {
    return run(async () => {
      const file = data.file || samplePdf(data.docName);
      const doc = await api.upload(id, file, data.docType, actorId);
      const fields = data.docType === 'Prescription'
        ? data.medicines.flatMap(m => [
          { fieldName: m.name, value: m.dosage, needsReview: false, confidence: 1 },
          { fieldName: m.name + ' timing', value: m.time, needsReview: false, confidence: 1 }
        ])
        : data.labs.map(l => ({ fieldName: l.name, value: String(l.value), unit: l.unit,
          referenceRange: l.refRange, needsReview: false, confidence: 1 }));
      await api.confirm(doc.documentId, fields);
      if (data.docType !== 'Prescription') await api.summarize(id, doc.documentId);
      if (data.docType === 'Prescription') {
        for (const med of data.medicines) await api.addMedicine(id, { ...med, stockCount: 0 });
      }
      await refreshPatient(id);
      setNotice('Verified data saved');
      return true;
    });
  }
  function switchRole() {
    setPatients([]);
    setCaregiver(null);
    setActorId(null);
    setActivePatientId(null);
    setScreen('choose');
    setError('');
  }

  const patient = patients.find(p => p.id === activePatientId);
  const common = { lang, onLangChange: setLang, onSwitchRole: switchRole,
    onDoseAction: doseAction, onConfirmExtraction: confirmExtraction,
    onGenerateReport: generateReport, onShareReport: shareReport, onDoctorQuestions: doctorQuestions };
  const shareToken = new URLSearchParams(window.location.search).get('share');
  if (shareToken) return <SharedReport token={shareToken} />;
  return <>
    {(error || notice || busy) && <div role="status" className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] max-w-[90vw] rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
      {error || (busy ? 'Connecting to backend…' : notice)}
      {!busy && <button className="ml-3 font-bold" onClick={() => { setError(''); setNotice(''); }}>Close</button>}
    </div>}
    {screen === 'welcome' && <WelcomePage lang={lang} onLangChange={setLang} onStart={() => setScreen('choose')} />}
    {screen === 'choose' && <ChooseDashboardPage lang={lang} onLangChange={setLang}
      onBack={() => setScreen('welcome')} onSelectPatient={() => setScreen('patient-login')}
      onSelectCaregiver={() => setScreen('caregiver-auth')} />}
    {screen === 'patient-login' && <PatientLoginPage lang={lang} onLangChange={setLang}
      onBack={() => setScreen('choose')} onLogin={patientLogin} onSetup={setupPatient} />}
    {screen === 'caregiver-auth' && <CaregiverAuthPage lang={lang} onLangChange={setLang}
      onBack={() => setScreen('choose')} onAuthenticate={caregiverAuth} />}
    {screen === 'patient-dashboard' && patient && <PatientDashboard {...common} patient={patient} />}
    {screen === 'caregiver-dashboard' && (patient
      ? <CaregiverErrorBoundary onReturn={switchRole}><CaregiverDashboard {...common} caregiverName={caregiver?.name} caregiverId={caregiver?.caregiverId} patients={patients}
          activePatientId={activePatientId} onSelectPatient={setActivePatientId}
          onAddMedicine={addMedicine} onSaveFamilyVoiceClip={saveVoice}
          onAddPatient={addPatient} onAddCaregiverLink={async (id, person) => run(async () => {
            if (!person.caregiverId) throw new Error('A caregiver account ID and consent are required.');
            await api.putConsent(person.caregiverId, id);
            await refreshPatient(id);
            return true;
          })} /></CaregiverErrorBoundary>
      : <div className="min-h-screen app-aura p-8"><h1 className="text-2xl font-bold">Caregiver dashboard</h1>
          <p className="my-4">Add a patient to start managing reminders.</p>
          <button className="rounded-xl bg-purple-800 px-4 py-3 text-white" onClick={() => setShowAdd(true)}>Add Patient</button>
          <button className="ml-4" onClick={switchRole}>Switch dashboard</button>
          <ManagePatientModal isOpen={showAdd} onClose={() => setShowAdd(false)} caregiverName={caregiver?.name}
            onSave={addPatient} /></div>)}
  </>;
}

// Cheat: A shared link retrieves only the report allowed by its unexpired token.
function SharedReport({ token }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    request('/shared-reports/' + encodeURIComponent(token)).then(data => { if (active) setReport(data); })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [token]);
  return <main className="min-h-screen app-aura p-6">
    <section className="max-w-xl mx-auto bg-white rounded-2xl p-6 space-y-3">
      <h1 className="text-2xl font-bold">Shared health report</h1>
      {error ? <p role="alert">{error}</p> : report ? <><p className="whitespace-pre-line">{report.summary}</p><p>{report.generatedAt}</p></> : <p>Loading report…</p>}
      <a className="text-purple-800 underline" href="/">Open EasyCare</a>
    </section>
  </main>;
}

// Cheat: Demo samples have a synthetic file when the user chooses a sample instead of uploading one.
function samplePdf(name) {
  const stream = 'BT /F1 12 Tf 40 760 Td (Synthetic EasyCare demo document - manually reviewed) Tj ET';
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => { offsets.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n'; });
  const xref = pdf.length;
  pdf += 'xref\n0 6\n0000000000 65535 f \n' + offsets.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return new File([pdf], String(name || 'synthetic').replace(/[^a-zA-Z0-9_-]/g, '_') + '.pdf', { type: 'application/pdf' });
}
