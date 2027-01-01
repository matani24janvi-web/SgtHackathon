import { useState } from 'react';
import { ArrowLeft, Globe, ShieldCheck } from 'lucide-react';
import Logo from '../../components/Logo.jsx';
import { LANGUAGES } from '../../data/translations.js';
import { makeId } from '../../utils/helpers.js';

// Cheat: Renders a full-height split-screen Caregiver registration/sign-in page matching the uploaded reference with zero hospital prerequisite.
export default function CaregiverAuthPage({
  lang,
  onLangChange,
  onBack,
  onAuthComplete,
  onAuthenticate,
}) {
  const [mode, setMode] = useState('login');
  const [caregiverName, setCaregiverName] = useState('Yami Khan');
  const [email, setEmail] = useState('yami.khan@example.test');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [familyRole, setFamilyRole] = useState('Primary Caregiver');
  const [password, setPassword] = useState('EasyCareDemo123!');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');

  // Cheat: The backend registers or signs in the caregiver, then loads linked patients.
  async function handleSubmit(e) {
    e.preventDefault();
    await onAuthenticate(mode, { name: caregiverName.trim(), email: email.trim(), phoneNumber: phone.trim(), password });
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-2 bg-[#FAF8F5]">
      {/* Left photo panel — deep warm teal matching the uploaded reference */}
      <div className="relative min-h-[260px] lg:min-h-full overflow-hidden flex flex-col justify-between p-6 sm:p-10 text-white bg-[#0A3D37]">
        <img
          src="/caregiver-hero.jpg"
          alt="Young family caregiver hugging and showing smartphone to smiling grandmother"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#093A34]/55 via-[#0B4A42]/45 to-[#062622]/92" />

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

        {/* Bottom editorial message matching reference */}
        <div className="relative z-10 max-w-md mt-12 lg:mt-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            Independent — No Hospital Needed
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            Start your family&apos;s care circle
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-teal-50/90 leading-relaxed">
            Younger family members can organize medicines, verify lab reports, and keep elders supported on the same page.
          </p>
        </div>
      </div>

      {/* Right clean ivory form panel matching reference */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:px-16 lg:py-6 overflow-y-auto">
        <div className="flex justify-end">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E2DBD2] rounded-xl px-3 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#0E6F64]" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value)}
              aria-label="Select Language"
              className="bg-transparent text-xs font-bold text-[#1D3230] focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-5 lg:my-auto">
          <h1 className="text-3xl font-extrabold text-[#16201F] tracking-tight">
            {mode === 'register' ? 'Create your account' : 'Sign in as caregiver'}
          </h1>
          <p className="text-sm text-[#636B69] mt-1">
            {mode === 'register'
              ? 'Takes less than a minute. No hospital registration required.'
              : 'Welcome back to your family care workspace.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' && <div>
              <label className="block text-sm font-semibold text-[#232F2D] mb-1">
                Full name
              </label>
              <input
                required
                value={caregiverName}
                onChange={(e) => setCaregiverName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5CC] bg-white text-sm sm:text-base focus:border-[#0E6F64]"
              />
            </div>}

            <div>
              <label className="block text-sm font-semibold text-[#232F2D] mb-1">
                Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5CC] bg-white text-sm sm:text-base focus:border-[#0E6F64]"
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-[#232F2D] mb-1">
                      Phone (optional)
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5CC] bg-white text-sm focus:border-[#0E6F64]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#232F2D] mb-1">
                      Your role
                    </label>
                    <select
                      value={familyRole}
                      onChange={(e) => setFamilyRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5CC] bg-white text-sm focus:border-[#0E6F64]"
                    >
                      <option>Primary Caregiver</option>
                      <option>Daughter / Son</option>
                      <option>Family Viewer</option>
                    </select>
                  </div>
                </div>

              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#232F2D] mb-1">
                Password (min 8 characters)
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5CC] bg-white text-sm sm:text-base focus:border-[#0E6F64]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-[#0E6F64] hover:bg-[#0A5950] text-white font-bold text-base shadow-sm transition active:scale-[0.99] cursor-pointer mt-1"
            >
              {mode === 'register' ? 'Create account' : 'Sign in to Caregiver Dashboard'}
            </button>
          </form>

          <p className="mt-4 text-sm text-[#636B69] text-center lg:text-left">
            {mode === 'register' ? 'Already have an account? ' : 'New to EasyCare? '}
            <button
              type="button"
              onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
              className="font-bold text-[#0E6F64] hover:underline cursor-pointer"
            >
              {mode === 'register' ? 'Sign in' : 'Create account'}
            </button>
          </p>
        </div>

        <p className="text-xs text-[#828A88] text-center lg:text-left">
          Synthetic demo data only • Consent-based family access
        </p>
      </div>
    </div>
  );
}
