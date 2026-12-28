import { ArrowRight, Check } from 'lucide-react';
import Logo from '../../components/Logo.jsx';
import { LANGUAGES, getText } from '../../data/translations.js';

// Cheat: Renders the EasyCare reference start screen with family photo, language picker, and Get Started button.
export default function WelcomePage({ lang, onLangChange, onStart }) {
  const t = getText(lang);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#2E328A]">
      {/* Family background photograph */}
      <img
        src="/welcome-bg.jpg"
        alt="Smiling elderly family together"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Deep indigo overlay matching the EasyCare reference screen */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2E328A]/90 via-[#32368F]/78 to-[#1D2061]/95" />

      {/* Top synthetic data note */}
      <div className="relative z-10 flex justify-center pt-5 px-4">
        <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white/95 text-xs font-medium tracking-wide">
          SGT Hacks 2026 • Synthetic Demo Data Only
        </span>
      </div>

      {/* Main centered content */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 py-10 flex flex-col items-center text-center mt-auto">
        <div className="mb-4 animate-fade-in">
          <Logo size={88} />
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wide text-white drop-shadow-sm">
          {t.brand}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-indigo-100 font-medium max-w-xs leading-snug">
          {t.tagline}
        </p>

        {/* Language selection section */}
        <div className="w-full mt-10">
          <p className="text-white font-semibold text-base mb-4">
            {t.chooseLanguage}
          </p>

          <div className="grid grid-cols-3 gap-3">
            {LANGUAGES.map((item) => {
              const selected = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLangChange(item.code)}
                  className={`relative py-3.5 px-2 rounded-2xl font-bold text-base transition cursor-pointer shadow-sm border-2 ${
                    selected
                      ? 'bg-[#EEF0FB] text-[#2E328A] border-white ring-4 ring-white/30 scale-[1.03]'
                      : 'bg-white text-[#2E328A] border-transparent hover:bg-indigo-50'
                  }`}
                >
                  {selected && (
                    <span className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-indigo-100/90">
            Voice read-aloud & simple summaries follow your chosen language.
          </p>
        </div>

        {/* Primary CTA matching reference */}
        <button
          type="button"
          onClick={onStart}
          className="w-full mt-8 py-4 px-6 rounded-2xl bg-white hover:bg-indigo-50 text-[#2E328A] font-extrabold text-lg shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
        >
          <span>{t.getStarted}</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </main>
    </div>
  );
}
