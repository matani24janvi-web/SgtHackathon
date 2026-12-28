import { useState } from 'react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Lets a caregiver independently create a new patient profile without hospital involvement.
export default function ManagePatientModal({ isOpen, onClose, caregiverName, onSave }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [history, setHistory] = useState('');
  const [allergies, setAllergies] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Cheat: Saves the patient profile and optional login through the caregiver API.
  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSave({ name: name.trim(), dateOfBirth: age, gender: gender.toUpperCase(),
      bloodGroup, medicalHistory: history, allergies, emergencyPhone, doctorName: doctorName.trim(),
      relationship: 'Primary caregiver', email: email.trim() || null, password: password || null });
    if (ok) { setName(''); setAge(''); setEmail(''); setPassword(''); onClose(); }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Patient Profile (Independent)">
      <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-4">
        No hospital registration needed. You manage this patient&apos;s documents, reminders, and alerts directly.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" placeholder="Patient email for sign in (optional)" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300" />
        <input type="password" minLength={8} required={!!email} placeholder="Patient password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300" />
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
            type="date"
            aria-label="Date of birth"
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
