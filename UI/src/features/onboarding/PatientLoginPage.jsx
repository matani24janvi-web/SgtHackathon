import { useState } from 'react';
import { ArrowLeft, Building2, Globe, KeyRound, UserPlus } from 'lucide-react';
import Logo from '../../components/Logo.jsx';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { LANGUAGES } from '../../data/translations.js';
import { makeId } from '../../utils/helpers.js';

// Cheat: Renders a full-height split-screen Patient Login page with warm photography on the left and clean hospital-account sign-in on the right.
export default function PatientLoginPage({
  lang,
  onLangChange,
  onBack,
  onLogin,
  onSetup,
}) {
  const [loginId, setLoginId] = useState('aarav.patient@example.test');
  const [pin, setPin] = useState('EasyCareDemo123!');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [error, setError] = useState('');
  const [showSetup, setShowSetup] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newBlood, setNewBlood] = useState('O+');
  const [newHistory, setNewHistory] = useState('');
  const [newAllergies, setNewAllergies] = useState('');
  const [newDoctor, setNewDoctor] = useState('');
  const [newHospital, setNewHospital] = useState('Sunrise Care Hospital');

  // Cheat: Spring Boot checks the email and password and loads the patient dashboard.
  async function handleLogin(e) {
    e.preventDefault();
    const ok = await onLogin(loginId.trim(), pin);
    if (!ok) setError('Sign in failed. Check your email, password, and backend connection.');
  }

  // Cheat: Hospital setup creates a database account and patient profile.
  async function handleHospitalSetup(e) {
    e.preventDefault();
    const ok = await onSetup({ name: newName.trim(), email: setupEmail.trim(),
      password: setupPassword, dateOfBirth: newAge, gender: 'OTHER', bloodGroup: newBlood,
      medicalHistory: newHistory, allergies: newAllergies, preferredLanguage: 'ENGLISH' });
    if (ok) setShowSetup(false);
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-2 bg-[#FAF8F5]">
      {/* Left photo panel matching the calm editorial split reference */}
      <div className="relative min-h-[260px] lg:min-h-full overflow-hidden flex flex-col justify-between p-6 sm:p-10 text-white bg-[#2E1848]">
        <img
          src="/avatar-ramesh.jpg"
          alt="Smiling senior patient at home"
          className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2A1442]/60 via-[#321950]/45 to-[#1B0B2E]/92" />

        {/* Top back + EasyCare mark */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-sm font-semibold transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <Logo size={32} />
            <span className="font-extrabold tracking-wide text-sm">EASYCARE</span>
          </div>
        </div>

        {/* Bottom editorial message */}
        <div className="relative z-10 max-w-md mt-12 lg:mt-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5" />
            Hospital-Created Patient Access
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            Your health, made easy to understand
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-purple-100/90 leading-relaxed">
            Sign in with your Patient ID to check daily medicines, listen to simple report summaries, and reach family instantly.
          </p>
        </div>
      </div>

      {/* Right clean ivory form panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:px-16 lg:py-8 overflow-y-auto">
        <div className="flex justify-end">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E2DBD2] rounded-xl px-3 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#5B2A86]" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value)}
              aria-label="Select Language"
              className="bg-transparent text-xs font-bold text-[#2A2136] focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-6 lg:my-auto">
          <h1 className="text-3xl font-extrabold text-[#1C1628] tracking-tight">
            Sign in to your account
          </h1>
          <p className="text-sm text-[#6B6375] mt-1.5">
            Sign in with the email and password for your patient profile.
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2EBF9] text-[#5B2A86] text-xs font-bold mt-4">
            <KeyRound className="w-3.5 h-3.5" />
            Patient account
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#2E263B] mb-1.5">
                Patient email
              </label>
              <input
                type="email"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="patient@example.com"
                className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white text-base text-[#1C1628] focus:border-[#5B2A86]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2E263B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                placeholder="Your password"
                className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white text-base text-[#1C1628] focus:border-[#5B2A86]"
              />
            </div>

            {error && (
              <p className="text-sm text-[#B42323] bg-[#FDECEC] border border-[#F5C5C5] rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-[#5B2A86] hover:bg-[#461E6A] text-white font-bold text-base shadow-sm transition active:scale-[0.99] cursor-pointer"
            >
              Sign in to Patient Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E8E2DA] flex flex-col gap-2.5">
            <p className="text-xs text-[#6E6776]">
              Hospital only performs initial setup — not ongoing uploads or reminders.
            </p>
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#D8CFE4] bg-white hover:bg-[#F7F3FB] text-[#5B2A86] text-sm font-bold transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Demo: Hospital Initial Patient Setup
            </button>
          </div>
        </div>

        <p className="text-xs text-[#8A8294] text-center lg:text-left">
          Synthetic demo data only • Not a medical diagnosis tool
        </p>
      </div>

      {/* Optional hospital initial setup modal (no separate hospital dashboard) */}
      <Modal
        isOpen={showSetup}
        onClose={() => setShowSetup(false)}
        title="Hospital Initial Patient Setup"
      >
        <p className="text-sm text-[#4C2370] mb-4 bg-[#F2EAF9] border border-[#E2D2F1] rounded-2xl p-3">
          Creates the initial patient profile and login credentials only. After this, the patient uploads and manages their own reports.
        </p>
        <form onSubmit={handleHospitalSetup} className="space-y-3">
          <input required type="email" placeholder="Patient email" value={setupEmail} onChange={e => setSetupEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300" />
          <input required minLength={8} type="password" placeholder="Patient password" value={setupPassword} onChange={e => setSetupPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300" />
          <input
            required
            placeholder="Patient Full Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="date"
              aria-label="Date of birth"
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
            />
            <select
              value={newBlood}
              onChange={(e) => setNewBlood(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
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
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
          />
          <input
            placeholder="Known Allergies"
            value={newAllergies}
            onChange={(e) => setNewAllergies(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
          />
          <input
            placeholder="Assigned Doctor Name"
            value={newDoctor}
            onChange={(e) => setNewDoctor(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
          />
          <input
            placeholder="Hospital Name"
            value={newHospital}
            onChange={(e) => setNewHospital(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC] bg-white"
          />
          <Button type="submit" size="lg" className="w-full mt-2">
            Create Profile & Open Patient Dashboard
          </Button>
        </form>
      </Modal>
    </div>
  );
}
