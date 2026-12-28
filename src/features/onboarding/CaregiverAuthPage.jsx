import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Header from '../../components/Header.jsx';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Handles independent caregiver registration and optional first patient creation without any hospital involvement.
export default function CaregiverAuthPage({
  lang,
  onLangChange,
  onBack,
  onAuthComplete,
  onCreateCaregiverPatient,
}) {
  const [mode, setMode] = useState('login');
  const [caregiverName, setCaregiverName] = useState('Priya Sharma');
  const [email, setEmail] = useState('priya.sharma@demo.com');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [allergies, setAllergies] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Cheat: Completes caregiver sign-in or creates a new caregiver-owned patient profile directly.
  function handleSubmit(e) {
    e.preventDefault();
    if (mode === 'register' && patientName.trim()) {
      const newPat = {
        id: makeId('pat'),
        onboardingSource: 'CAREGIVER',
        name: patientName.trim(),
        avatar: null,
        age: Number(patientAge) || 65,
        dob: '',
        gender: 'Not specified',
        bloodGroup: 'Not set',
        loginId: `CARE-${Math.floor(2100 + Math.random() * 7800)}`,
        pin: '1234',
        medicalHistory: 'Added by caregiver',
        allergies: allergies.trim() || 'None reported',
        hospital: null,
        doctor: {
          name: doctorName.trim() || 'Not assigned yet',
          specialty: 'Family Physician',
          phone: '',
        },
        emergencyContacts: [
          {
            id: makeId('ec'),
            name: caregiverName.trim() || 'Primary Caregiver',
            relation: 'Caregiver (Primary)',
            phone: emergencyPhone.trim() || '+91 98765 43210',
          },
          { id: makeId('ec'), name: 'Ambulance', relation: 'Emergency Service', phone: '108' },
        ],
        caregivers: [
          { name: caregiverName.trim() || 'Caregiver', role: 'Admin Caregiver', consent: 'Full Access' },
        ],
        medicines: [],
        labHistory: [],
        summaries: [],
        documents: [],
      };
      onCreateCaregiverPatient(newPat);
      onAuthComplete(caregiverName.trim() || 'Caregiver', newPat.id);
      return;
    }
    onAuthComplete(caregiverName.trim() || 'Priya Sharma');
  }

  return (
    <div className="min-h-screen app-aura flex flex-col">
      <Header
        title="Caregiver Access"
        subtitle="Independent onboarding — no hospital needed"
        lang={lang}
        onLangChange={onLangChange}
        onBack={onBack}
      />

      <main className="flex-1 max-w-lg w-full mx-auto px-4 py-10">
        <Card>
          <div className="flex items-center gap-3.5 mb-5">
            <img
              src="/avatar-priya.jpg"
              alt="Caregiver avatar"
              className="w-14 h-14 rounded-full object-cover ring-4 ring-[#E6F6EE]"
            />
            <div>
              <h2 className="text-xl font-extrabold text-[#1F1630]">Caregiver Portal</h2>
              <p className="text-sm text-[#6B5F7A]">Manage loved ones independently</p>
            </div>
          </div>

          <Badge tone="green" className="mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            Zero hospital prerequisite
          </Badge>

          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4EFF9] rounded-full mb-5">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2.5 rounded-full text-sm font-bold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#5B2A86] shadow-sm' : 'text-[#6B5F7A]'
              }`}
            >
              Demo Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2.5 rounded-full text-sm font-bold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#5B2A86] shadow-sm' : 'text-[#6B5F7A]'
              }`}
            >
              New Caregiver
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-sm font-semibold text-[#3C2F4B] mb-1">
                Your Name
              </label>
              <input
                required
                value={caregiverName}
                onChange={(e) => setCaregiverName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#DFD2EC] bg-[#FCF9FE]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#3C2F4B] mb-1">
                Email / Phone
              </label>
              <input
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#DFD2EC] bg-[#FCF9FE]"
              />
            </div>

            {mode === 'register' && (
              <div className="space-y-3 pt-3 border-t border-[#EFE8F6]">
                <p className="text-sm font-bold text-[#1F1630]">
                  Create Patient Profile (Optional now)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    placeholder="Patient Name"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="col-span-2 px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Age"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] text-sm"
                  />
                </div>
                <input
                  placeholder="Known Allergies"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] text-sm"
                />
                <input
                  placeholder="Assigned Doctor (optional)"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] text-sm"
                />
                <input
                  placeholder="Emergency Contact Phone"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] text-sm"
                />
              </div>
            )}

            <Button type="submit" variant="success" size="lg" className="w-full mt-2">
              {mode === 'register'
                ? 'Register & Open Caregiver Dashboard'
                : 'Open Caregiver Dashboard'}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
