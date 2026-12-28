import { useState } from 'react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Lets a caregiver independently create a new patient profile without hospital involvement.
export default function ManagePatientModal({ isOpen, onClose, caregiverName, onSave }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [history, setHistory] = useState('');
  const [allergies, setAllergies] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Cheat: Creates a caregiver-owned patient object and adds it to the caregiver's patient list.
  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !age.trim()) return;
    onSave({
      id: makeId('pat'),
      onboardingSource: 'CAREGIVER',
      name: name.trim(),
      age: Number(age),
      dob: '',
      gender,
      bloodGroup,
      loginId: `CARE-${Math.floor(3000 + Math.random() * 6900)}`,
      pin: '1234',
      medicalHistory: history.trim() || 'No history entered yet',
      allergies: allergies.trim() || 'None reported',
      hospital: null, // Caregiver-created profiles never require a hospital
      doctor: {
        name: doctorName.trim() || 'Not assigned',
        specialty: 'Family Physician',
        phone: '',
      },
      emergencyContacts: [
        {
          id: makeId('ec'),
          name: caregiverName || 'Primary Caregiver',
          relation: 'Caregiver (Primary)',
          phone: emergencyPhone.trim() || '+91 98765 43210',
        },
        { id: makeId('ec'), name: 'Ambulance', relation: 'Emergency Service', phone: '108' },
      ],
      caregivers: [
        { name: caregiverName || 'Caregiver', role: 'Admin Caregiver', consent: 'Full Access' },
      ],
      medicines: [],
      labHistory: [],
      summaries: [],
      documents: [],
    });
    setName('');
    setAge('');
    setHistory('');
    setAllergies('');
    setDoctorName('');
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Patient Profile (Independent)">
      <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-4">
        No hospital registration needed. You manage this patient&apos;s documents, reminders, and alerts directly.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          required
          placeholder="Patient Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300"
        />
        <div className="grid grid-cols-3 gap-2.5">
          <input
            required
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="px-3 py-3 rounded-xl border border-slate-300"
          />
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="px-3 py-3 rounded-xl border border-slate-300"
          >
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
          </select>
          <select
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="px-3 py-3 rounded-xl border border-slate-300"
          >
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>
        <input
          placeholder="Medical History"
          value={history}
          onChange={(e) => setHistory(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300"
        />
        <input
          placeholder="Known Allergies"
          value={allergies}
          onChange={(e) => setAllergies(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300"
        />
        <input
          placeholder="Assigned Doctor (optional)"
          value={doctorName}
          onChange={(e) => setDoctorName(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300"
        />
        <input
          placeholder="Emergency Contact Phone"
          value={emergencyPhone}
          onChange={(e) => setEmergencyPhone(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300"
        />
        <Button type="submit" variant="success" size="lg" className="w-full mt-2">
          Save Patient Profile
        </Button>
      </form>
    </Modal>
  );
}
