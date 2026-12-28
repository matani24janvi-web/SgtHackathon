import { useState } from 'react';
import { Building2, KeyRound, UserPlus } from 'lucide-react';
import Header from '../../components/Header.jsx';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Modal from '../../components/Modal.jsx';
import Badge from '../../components/Badge.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Handles login for hospital-created patient accounts plus an optional initial hospital setup demo modal.
export default function PatientLoginPage({
  lang,
  onLangChange,
  onBack,
  patients,
  onLoginSuccess,
  onCreateHospitalPatient,
}) {
  const hospitalPatients = patients.filter((p) => p.onboardingSource === 'HOSPITAL');
  const [loginId, setLoginId] = useState(hospitalPatients[0]?.loginId || 'EASY-1042');
  const [pin, setPin] = useState('1234');
  const [error, setError] = useState('');
  const [showSetup, setShowSetup] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newBlood, setNewBlood] = useState('O+');
  const [newHistory, setNewHistory] = useState('');
  const [newAllergies, setNewAllergies] = useState('');
  const [newDoctor, setNewDoctor] = useState('');
  const [newHospital, setNewHospital] = useState('Sunrise Care Hospital');

  // Cheat: Validates the patient Login ID and PIN and opens the Patient Dashboard.
  function handleLogin(e) {
    e.preventDefault();
    const match = hospitalPatients.find(
      (p) => p.loginId.toLowerCase() === loginId.trim().toLowerCase() && p.pin === pin.trim()
    );
    if (!match) {
      setError('Invalid Patient ID or PIN. Try demo ID EASY-1042 and PIN 1234.');
      return;
    }
    setError('');
    onLoginSuccess(match.id);
  }

  // Cheat: Simulates the hospital desk creating a new patient profile and login ID.
  function handleHospitalSetup(e) {
    e.preventDefault();
    if (!newName.trim() || !newAge.trim()) return;
    const generatedId = `EASY-${Math.floor(1100 + Math.random() * 8800)}`;
    const patient = {
      id: makeId('pat'),
      onboardingSource: 'HOSPITAL',
      name: newName.trim(),
      avatar: null,
      age: Number(newAge),
      dob: '',
      gender: 'Not specified',
      bloodGroup: newBlood,
      loginId: generatedId,
      pin: '1234',
      medicalHistory: newHistory.trim() || 'No history entered yet',
      allergies: newAllergies.trim() || 'None reported',
      hospital: {
        name: newHospital.trim() || 'Partner Hospital',
        phone: '+91 124 400 2200',
        deskNote: 'Initial profile created at hospital desk',
      },
      doctor: {
        name: newDoctor.trim() || 'Assigned Doctor',
        specialty: 'General Medicine',
        phone: '+91 98111 00000',
      },
      emergencyContacts: [
        { id: makeId('ec'), name: 'Ambulance', relation: 'Emergency Service', phone: '108' },
      ],
      caregivers: [],
      medicines: [],
      labHistory: [],
      summaries: [],
      documents: [],
    };
    onCreateHospitalPatient(patient);
    setShowSetup(false);
    setLoginId(generatedId);
    setPin('1234');
    onLoginSuccess(patient.id);
  }

  return (
    <div className="min-h-screen app-aura flex flex-col">
      <Header
        title="Patient Login"
        subtitle="For hospital-created profiles"
        lang={lang}
        onLangChange={onLangChange}
        onBack={onBack}
      />

      <main className="flex-1 max-w-md w-full mx-auto px-4 py-10">
        <Card>
          <div className="flex items-center gap-3.5 mb-5">
            <img
              src="/avatar-ramesh.jpg"
              alt="Patient avatar"
              className="w-14 h-14 rounded-full object-cover ring-4 ring-[#F1E9F9]"
            />
            <div>
              <h2 className="text-xl font-extrabold text-[#1F1630]">Welcome Back</h2>
              <p className="text-sm text-[#6B5F7A]">Sign in with your Patient ID</p>
            </div>
          </div>

          <Badge tone="brand" className="mb-4">
            <Building2 className="w-3.5 h-3.5" />
            Demo: EASY-1042 / PIN 1234
          </Badge>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#3C2F4B] mb-1.5">
                Patient Login ID
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="EASY-1042"
                className="w-full px-4 py-3.5 rounded-2xl border border-[#DFD2EC] bg-[#FCF9FE] text-base font-medium focus:border-[#5B2A86]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#3C2F4B] mb-1.5">
                4-Digit PIN
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="1234"
                className="w-full px-4 py-3.5 rounded-2xl border border-[#DFD2EC] bg-[#FCF9FE] text-base font-medium focus:border-[#5B2A86]"
              />
            </div>

            {error && (
              <p className="text-sm text-[#B42323] bg-[#FDECEC] border border-[#F5C5C5] rounded-xl p-3">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full">
              <KeyRound className="w-5 h-5" />
              Login to Patient Dashboard
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#EFE8F6]">
            <p className="text-xs text-[#786C88] mb-3">
              Hospital only handles initial setup — not ongoing uploads or reminders.
            </p>
            <Button
              variant="pillOutline"
              size="sm"
              className="w-full"
              onClick={() => setShowSetup(true)}
            >
              <UserPlus className="w-4 h-4" />
              Demo: Hospital Initial Patient Setup
            </Button>
          </div>
        </Card>
      </main>

      <Modal
        isOpen={showSetup}
        onClose={() => setShowSetup(false)}
        title="Hospital Initial Patient Setup"
      >
        <p className="text-sm text-[#4C2370] mb-4 bg-[#F2EAF9] border border-[#E2D2F1] rounded-2xl p-3">
          Creates the initial patient profile and login credentials only. After this, the patient uploads and manages their own reports.
        </p>
        <form onSubmit={handleHospitalSetup} className="space-y-3">
          <input
            required
            placeholder="Patient Full Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              placeholder="Age"
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
            />
            <select
              value={newBlood}
              onChange={(e) => setNewBlood(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
            >
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <input
            placeholder="Initial Medical History"
            value={newHistory}
            onChange={(e) => setNewHistory(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
          />
          <input
            placeholder="Known Allergies"
            value={newAllergies}
            onChange={(e) => setNewAllergies(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
          />
          <input
            placeholder="Assigned Doctor Name"
            value={newDoctor}
            onChange={(e) => setNewDoctor(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
          />
          <input
            placeholder="Hospital Name"
            value={newHospital}
            onChange={(e) => setNewHospital(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC]"
          />
          <Button type="submit" size="lg" className="w-full mt-2">
            Create Profile & Open Patient Dashboard
          </Button>
        </form>
      </Modal>
    </div>
  );
}
