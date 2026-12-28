import { useEffect, useState } from 'react';
import { INITIAL_PATIENTS } from './data/mockData.js';
import { getTodayISO, makeId } from './utils/helpers.js';
import WelcomePage from './features/welcome/WelcomePage.jsx';
import ChooseDashboardPage from './features/welcome/ChooseDashboardPage.jsx';
import PatientLoginPage from './features/onboarding/PatientLoginPage.jsx';
import CaregiverAuthPage from './features/onboarding/CaregiverAuthPage.jsx';
import PatientDashboard from './features/patient/PatientDashboard.jsx';
import CaregiverDashboard from './features/caregiver/CaregiverDashboard.jsx';

const STORAGE_KEY = 'easycare_patients_v1';

// Cheat: Loads saved demo patient data from localStorage or falls back to initial synthetic data.
function loadPatients() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_PATIENTS;
  } catch {
    return INITIAL_PATIENTS;
  }
}

// Cheat: Root component controlling language, screen navigation, and shared patient/medicine state.
export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [lang, setLang] = useState('en');
  const [patients, setPatients] = useState(loadPatients);
  const [activePatientId, setActivePatientId] = useState(INITIAL_PATIENTS[0].id);
  const [caregiverName, setCaregiverName] = useState('Priya Sharma');
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // Ignore storage quota errors
    }
  }, [patients]);

  // Cheat: Shows a brief floating confirmation message at the top of the screen.
  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(''), 2800);
  }

  // Cheat: Adds a newly created patient profile (from Hospital Setup or Caregiver onboarding).
  function handleAddPatient(newPatient) {
    setPatients((prev) => [newPatient, ...prev]);
    setActivePatientId(newPatient.id);
    showToast(`Profile created for ${newPatient.name}`);
  }

  // Cheat: Updates a medicine's status (taken, snoozed, or skipped) for the selected patient.
  function handleDoseAction(patientId, medId, newStatus) {
    setPatients((prev) =>
      prev.map((pat) => {
        if (pat.id !== patientId) return pat;
        return {
          ...pat,
          medicines: pat.medicines.map((med) => {
            if (med.id !== medId) return med;
            const decrement = newStatus === 'taken' && med.status !== 'taken' ? 1 : 0;
            return {
              ...med,
              status: newStatus,
              stockCount: Math.max(0, med.stockCount - decrement),
            };
          }),
        };
      })
    );
    showToast(`Marked as ${newStatus}`);
  }

  // Cheat: Adds a confirmed medicine reminder to a patient's daily schedule.
  function handleAddMedicine(patientId, newMed) {
    setPatients((prev) =>
      prev.map((pat) =>
        pat.id === patientId
          ? { ...pat, medicines: [...pat.medicines, newMed] }
          : pat
      )
    );
    showToast(`${newMed.name} reminder activated`);
  }

  // Cheat: Saves the caregiver's recorded family voice clip on the selected patient in this browser's demo data.
  function handleSaveFamilyVoiceClip(patientId, clipDataUrl) {
    setPatients((prev) => prev.map((pat) =>
      pat.id === patientId ? { ...pat, familyVoiceClip: clipDataUrl } : pat
    ));
    showToast('Family voice reminder saved');
  }

  // Cheat: Links an extra family caregiver with consent permissions to a patient.
  function handleAddCaregiverLink(patientId, caregiverObj) {
    setPatients((prev) =>
      prev.map((pat) =>
        pat.id === patientId
          ? { ...pat, caregivers: [...pat.caregivers, caregiverObj] }
          : pat
      )
    );
    showToast(`${caregiverObj.name} linked`);
  }

  // Cheat: Saves human-verified lab values, summaries, or prescription medicines after review.
  function handleConfirmExtraction(patientId, verifiedData) {
    const today = getTodayISO();
    const label = new Date().toLocaleString('en-US', { month: 'short' });

    setPatients((prev) =>
      prev.map((pat) => {
        if (pat.id !== patientId) return pat;

        const nextDocs = [
          {
            id: makeId('doc'),
            name: verifiedData.docName,
            type: verifiedData.docType,
            date: today,
            status: 'Verified',
          },
          ...pat.documents,
        ];

        // Save verified lab values into trend chart + plain language summary
        let nextLabs = [...pat.labHistory];
        let nextSummaries = [...pat.summaries];
        if (verifiedData.labs?.length > 0) {
          const sugar = verifiedData.labs.find((l) => l.name.toLowerCase().includes('sugar'));
          const hba1c = verifiedData.labs.find((l) => l.name.toLowerCase().includes('hba1c'));
          const bp = verifiedData.labs.find((l) => l.name.toLowerCase().includes('bp'));
          const latest = nextLabs[nextLabs.length - 1] || {
            fastingSugar: 110,
            hba1c: 5.8,
            bpSys: 122,
          };

          const sugarVal = sugar ? Number(sugar.value) : latest.fastingSugar;
          const hba1cVal = hba1c ? Number(hba1c.value) : latest.hba1c;
          const bpVal = bp ? Number(bp.value) : latest.bpSys;

          nextLabs.push({
            date: today,
            label: `${label}*`,
            fastingSugar: sugarVal,
            hba1c: hba1cVal,
            bpSys: bpVal,
            verified: true,
          });

          const isUrgent = sugarVal > 140 || hba1cVal > 6.5 || bpVal > 135;
          nextSummaries = [
            {
              id: makeId('sum'),
              docName: verifiedData.docName,
              date: today,
              verified: true,
              urgent: isUrgent,
              title: 'Verified Lab Report Summary',
              plainText: {
                en: `Verified values saved: Fasting Sugar ${sugarVal} mg/dL, HbA1c ${hba1cVal}%, Systolic BP ${bpVal} mmHg. ${isUrgent ? 'Some values appear above standard ranges — please discuss them with your doctor.' : 'Values look within typical reference ranges.'}`,
                hi: `सत्यापित मान सेव हुए: खाली पेट शुगर ${sugarVal} mg/dL, HbA1c ${hba1cVal}%, ब्लड प्रेशर ${bpVal} mmHg। ${isUrgent ? 'कुछ मान सामान्य से अधिक हैं — कृपया डॉक्टर से चर्चा करें।' : 'मान सामान्य सीमा के भीतर दिख रहे हैं।'}`,
                mr: `प्रमाणित मूल्ये जतन झाली: उपाशी पोटी साखर ${sugarVal} mg/dL, HbA1c ${hba1cVal}%, रक्तदाब ${bpVal} mmHg. ${isUrgent ? 'काही मूल्ये सामान्यपेक्षा जास्त आहेत — कृपया डॉक्टरांशी बोला.' : 'मूल्ये सामान्य मर्यादेत दिसत आहेत.'}`,
              },
              doctorQuestions: [
                `My verified fasting sugar is ${sugarVal} mg/dL — should we review my routine checkup plan?`,
                `How does my latest HbA1c (${hba1cVal}%) compare with my previous reports?`,
              ],
            },
            ...nextSummaries,
          ];
        }

        // Save confirmed prescription medicines to active reminders
        const addedMeds = (verifiedData.medicines || []).map((m) => ({
          id: makeId('med'),
          name: m.name,
          dosage: m.dosage,
          slot: m.slot || 'Morning',
          time: m.time || '08:00 AM',
          instruction: m.instruction || 'After food',
          status: 'pending',
          stockCount: 15,
          dosesPerDay: 1,
          verifiedFromDoc: verifiedData.docName,
        }));

        return {
          ...pat,
          documents: nextDocs,
          labHistory: nextLabs,
          summaries: nextSummaries,
          medicines: [...pat.medicines, ...addedMeds],
        };
      })
    );

    showToast('Verified data saved safely!');
  }

  const activePatient = patients.find((p) => p.id === activePatientId) || patients[0];

  return (
    <>
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-xl text-sm font-semibold">
          {toast}
        </div>
      )}

      {screen === 'welcome' && (
        <WelcomePage
          lang={lang}
          onLangChange={setLang}
          onStart={() => setScreen('choose')}
        />
      )}

      {screen === 'choose' && (
        <ChooseDashboardPage
          lang={lang}
          onLangChange={setLang}
          onBack={() => setScreen('welcome')}
          onSelectPatient={() => setScreen('patient-login')}
          onSelectCaregiver={() => setScreen('caregiver-auth')}
        />
      )}

      {screen === 'patient-login' && (
        <PatientLoginPage
          lang={lang}
          onLangChange={setLang}
          onBack={() => setScreen('choose')}
          patients={patients}
          onCreateHospitalPatient={handleAddPatient}
          onLoginSuccess={(id) => {
            setActivePatientId(id);
            setScreen('patient-dashboard');
          }}
        />
      )}

      {screen === 'caregiver-auth' && (
        <CaregiverAuthPage
          lang={lang}
          onLangChange={setLang}
          onBack={() => setScreen('choose')}
          onCreateCaregiverPatient={handleAddPatient}
          onAuthComplete={(name, newPatientId) => {
            setCaregiverName(name);
            if (newPatientId) setActivePatientId(newPatientId);
            setScreen('caregiver-dashboard');
          }}
        />
      )}

      {screen === 'patient-dashboard' && (
        <PatientDashboard
          patient={activePatient}
          lang={lang}
          onLangChange={setLang}
          onSwitchRole={() => setScreen('choose')}
          onDoseAction={handleDoseAction}
          onConfirmExtraction={handleConfirmExtraction}
        />
      )}

      {screen === 'caregiver-dashboard' && (
        <CaregiverDashboard
          caregiverName={caregiverName}
          patients={patients}
          activePatientId={activePatientId}
          onSelectPatient={setActivePatientId}
          lang={lang}
          onLangChange={setLang}
          onSwitchRole={() => setScreen('choose')}
          onDoseAction={handleDoseAction}
          onConfirmExtraction={handleConfirmExtraction}
          onAddMedicine={handleAddMedicine}
          onAddPatient={handleAddPatient}
          onAddCaregiverLink={handleAddCaregiverLink}
          onSaveFamilyVoiceClip={handleSaveFamilyVoiceClip}
        />
      )}
    </>
  );
}
