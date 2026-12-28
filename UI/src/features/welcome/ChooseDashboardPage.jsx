import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  FileText,
  Globe,
  Heart,
  HeartHandshake,
  Lock,
  Pill,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  AlarmClock,
} from 'lucide-react';
import Logo from '../../components/Logo.jsx';
import { LANGUAGES } from '../../data/translations.js';
import { speakText, stopSpeaking } from '../../utils/helpers.js';

// Cheat: Renders the second screen ("Who is using EasyCare today?") matching the uploaded reference with real photos, working text-size toggle, and audio assist.
export default function ChooseDashboardPage({
  lang,
  onLangChange,
  onBack,
  onSelectPatient,
  onSelectCaregiver,
}) {
  const [largeText, setLargeText] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  // Cheat: Toggles larger elderly-friendly font sizing across the whole app.
  function handleTextSize(useLarge) {
    setLargeText(useLarge);
    document.documentElement.style.fontSize = useLarge ? '18px' : '16px';
  }

  // Cheat: Reads the dashboard choice screen aloud when Audio Assist is switched on.
  function handleToggleAudio() {
    if (audioOn) {
      stopSpeaking();
      setAudioOn(false);
      return;
    }
    const prompt =
      lang === 'hi'
        ? 'आज EasyCare कौन उपयोग कर रहा है? मरीज़ डैशबोर्ड या देखभालकर्ता डैशबोर्ड चुनें।'
        : lang === 'mr'
        ? 'आज EasyCare कोण वापरत आहे? रुग्ण डॅशबोर्ड किंवा काळजीवाहक डॅशबोर्ड निवडा.'
        : 'Who is using EasyCare today? Choose I am a Patient for a simplified senior view, or I am a Caregiver to manage family medicines and reports.';
    speakText(prompt, lang);
    setAudioOn(true);
  }

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex flex-col justify-between bg-[radial-gradient(circle_at_90%_28%,rgba(209,244,235,0.72)_0%,rgba(251,248,246,0)_42%),radial-gradient(circle_at_8%_85%,rgba(229,213,247,0.78)_0%,rgba(251,248,246,0)_44%),linear-gradient(180deg,#FBF9FD_0%,#F6F4FA_100%)]">
      {/* Clean top bar matching reference */}
      <header className="w-full bg-white/85 backdrop-blur-md border-b border-[#ECE6F3] shrink-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left brand + back */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to welcome screen"
              className="w-9 h-9 rounded-full bg-[#F5EEFB] hover:bg-[#EBDCF7] text-[#5B2A86] flex items-center justify-center cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#5B2A86] flex items-center justify-center shadow-sm">
                <Logo size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-extrabold text-[#1F1630] leading-none">
                    EASYCARE
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F6EE] text-[#0E7C52] text-[11px] font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    Trusted Care
                  </span>
                </div>
                <p className="text-[11px] text-[#6E637D] leading-tight mt-0.5">
                  Medical Report Companion
                </p>
              </div>
            </div>
          </div>

          {/* Right controls: Language, Text Size, Audio Assist */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E4DCEA] rounded-xl px-3 py-1.5 shadow-xs">
              <Globe className="w-3.5 h-3.5 text-[#5B2A86]" />
              <select
                value={lang}
                onChange={(e) => onLangChange(e.target.value)}
                aria-label="Select language"
                className="bg-transparent text-xs sm:text-sm font-semibold text-[#241A36] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E4DCEA] rounded-xl px-2.5 py-1 shadow-xs">
              <span className="text-xs font-medium text-[#6B5F7A]">Text Size:</span>
              <button
                type="button"
                onClick={() => handleTextSize(true)}
                className={`px-2 py-0.5 rounded-lg text-xs font-extrabold cursor-pointer transition ${
                  largeText ? 'bg-[#5B2A86] text-white' : 'text-[#241A36] hover:bg-[#F3EBFA]'
                }`}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => handleTextSize(false)}
                className={`px-2 py-0.5 rounded-lg text-xs font-extrabold cursor-pointer transition ${
                  !largeText ? 'bg-[#EFE8F6] text-[#5B2A86]' : 'text-[#241A36] hover:bg-[#F3EBFA]'
                }`}
              >
                A
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleAudio}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition shadow-xs ${
                audioOn
                  ? 'bg-[#0E7C52] border-[#0E7C52] text-white'
                  : 'bg-[#E9F7F0] border-[#BBE5D0] text-[#0E7C52] hover:bg-[#DBF2E6]'
              }`}
            >
              {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioOn ? 'Audio Assist On' : 'Audio Assist'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Content */}
      <main className="flex-1 min-h-0 max-w-4xl w-full mx-auto px-4 sm:px-6 py-4 md:py-3 flex flex-col items-center justify-center">
        <div className="text-center mb-5 md:mb-4">
          <h1 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#161E34] tracking-tight leading-tight">
            Who is using EasyCare today?
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#5E5A6D] max-w-lg mx-auto">
            Choose the dashboard designed for you. Safe, simple, and easy to navigate.
          </p>
        </div>

        {/* Two Equal Choice Cards with Real Photos */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: I am a Patient */}
          <section className="bg-white rounded-[26px] border-2 border-[#E3D5F2] shadow-[0_14px_38px_-16px_rgba(91,42,134,0.22)] p-5 flex flex-col items-center text-center hover:border-[#B694DC] transition">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1E8FA] text-[#5B2A86] text-[10px] font-extrabold tracking-wide uppercase">
              <Sparkles className="w-3 h-3" />
              Simplified for Seniors
            </span>

            {/* Real photo circle with floating pill & audio icons */}
            <div className="relative mt-3.5 mb-3">
              <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-br from-[#EFE6F9] to-[#D8C2EE] shadow-inner">
                <img
                  src="/avatar-meena.jpg"
                  alt="Smiling senior patient"
                  className="w-full h-full rounded-full object-cover object-top"
                />
              </div>
              <span className="absolute top-0 -right-1 w-9 h-9 rounded-full bg-white border border-[#E5D8F2] shadow-md text-[#5B2A86] flex items-center justify-center">
                <Volume2 className="w-4 h-4" />
              </span>
              <span className="absolute bottom-1 -left-1 w-9 h-9 rounded-full bg-white border border-[#E5D8F2] shadow-md text-[#5B2A86] flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#471D70] leading-tight">I am a Patient</h2>
            <p className="text-sm text-[#665E73] mt-0.5">
              Your health, made easy to understand.
            </p>
            <span className="mt-1 text-[11px] font-semibold text-[#6E568A]">
              Hospital creates your initial profile
            </span>

            {/* Simple feature list */}
            <ul className="w-full mt-3.5 space-y-2 text-left text-sm text-[#2D243C]">
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#F3EBFA] text-[#5B2A86] flex items-center justify-center shrink-0">
                  <Pill className="w-4 h-4" />
                </span>
                <span>See daily medicines & doses</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#F3EBFA] text-[#5B2A86] flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
                <span>Listen to report summaries out loud</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#F3EBFA] text-[#5B2A86] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <span>View medical reports & trends in large print</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onSelectPatient}
              className="w-full mt-4 py-3 px-5 rounded-2xl bg-[#5B2A86] hover:bg-[#461E6A] text-white font-bold text-sm sm:text-base shadow-[0_10px_24px_-8px_rgba(91,42,134,0.6)] flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <span>Enter Patient Portal</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </section>

          {/* Card 2: I am a Caregiver */}
          <section className="bg-white rounded-[26px] border-2 border-[#CBE8DA] shadow-[0_14px_38px_-16px_rgba(14,124,82,0.2)] p-5 flex flex-col items-center text-center hover:border-[#8AD1B0] transition">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F6EE] text-[#0E7C52] text-[10px] font-extrabold tracking-wide uppercase">
              <Users className="w-3 h-3" />
              For Family & Caregivers
            </span>

            {/* Real photo circle with floating heart & checklist icons */}
            <div className="relative mt-3.5 mb-3">
              <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-br from-[#E4F6EC] to-[#B7E4CC] shadow-inner">
                <img
                  src="/welcome-bg.jpg"
                  alt="Family caregiver with smiling elderly parents"
                  className="w-full h-full rounded-full object-cover object-[center_20%]"
                />
              </div>
              <span className="absolute top-0 -right-1 w-9 h-9 rounded-full bg-white border border-[#CFEADF] shadow-md text-[#E04F5F] flex items-center justify-center">
                <Heart className="w-4 h-4 fill-[#FCE6E9]" />
              </span>
              <span className="absolute bottom-1 -right-1 w-9 h-9 rounded-full bg-white border border-[#CFEADF] shadow-md text-[#0E7C52] flex items-center justify-center">
                <ClipboardCheck className="w-4 h-4" />
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B6644] leading-tight">I am a Caregiver</h2>
            <p className="text-sm text-[#665E73] mt-0.5">
              Stay on top of care with peace of mind.
            </p>
            <span className="mt-1 text-[11px] font-semibold text-[#0E7C52]">
              Independent setup — no hospital required
            </span>

            {/* Simple feature list */}
            <ul className="w-full mt-3.5 space-y-2 text-left text-sm text-[#2D243C]">
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#E8F6EE] text-[#0E7C52] flex items-center justify-center shrink-0">
                  <AlarmClock className="w-4 h-4" />
                </span>
                <span>Set medication reminders & refill alerts</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#E8F6EE] text-[#0E7C52] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-4 h-4" />
                </span>
                <span>Verify & track daily health and doctor reports</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#FFF3DF] text-[#B86E08] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-4 h-4" />
                </span>
                <span>Manage multiple patients & share with family</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onSelectCaregiver}
              className="w-full mt-4 py-3 px-5 rounded-2xl bg-[#0E7C52] hover:bg-[#0A6441] text-white font-bold text-sm sm:text-base shadow-[0_10px_24px_-8px_rgba(14,124,82,0.55)] flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <span>Enter Caregiver Portal</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </section>
        </div>
      </main>

      {/* Clean footer matching reference */}
      <footer className="w-full bg-white/75 border-t border-[#ECE6F3] py-2.5 px-4 shrink-0">
        <p className="text-center text-xs text-[#6B6278] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Synthetic demo data only
          </span>
          <span>•</span>
          <span>Designed for elder care accessibility</span>
          <span>•</span>
          <span>No separate hospital dashboard</span>
        </p>
      </footer>
    </div>
  );
}
