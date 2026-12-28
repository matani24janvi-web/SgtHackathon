import { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import Logo from '../../components/Logo.jsx';
import { LANGUAGES, getText } from '../../data/translations.js';

// Cheat: Renders the full-screen EasyCare welcome page with a centered zooming background reel (or drop-in MP4 video) and clean centered controls.
export default function WelcomePage({ lang, onLangChange, onStart }) {
  const t = getText(lang);
  const [slide, setSlide] = useState(0);
  const [hasMp4, setHasMp4] = useState(false);

  // Cheat: Smoothly alternates between the full group photo and the 3-person family collage with center zoom-in motion.
  useEffect(() => {
    if (hasMp4) return;
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % 2);
    }, 6000);
    return () => clearInterval(timer);
  }, [hasMp4]);

  // Cheat: Automatically plays UI/public/easycare-bg.mp4 full-screen in the background when present.
  useEffect(() => {
    fetch('/easycare-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        if (res.ok && res.headers.get('content-type')?.includes('video')) {
          setHasMp4(true);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="relative h-screen min-h-[640px] w-full overflow-hidden flex items-center justify-center bg-[#23266D]">
      {/* FULL-SCREEN BACKGROUND ONLY */}
      {hasMp4 ? (
        <video
          src="/easycare-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Slide 1: Full family group photo gently zooming in at center */}
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              slide === 0 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              key={slide === 0 ? 'group-on' : 'group-off'}
              src="/welcome-bg.jpg"
              alt=""
              className={`w-full h-full object-cover object-[center_28%] ${
                slide === 0 ? 'story-motion-a' : ''
              }`}
            />
          </div>

          {/* Slide 2: Balanced 3-person centered strip (Ramesh • Meena • Priya) gently zooming in */}
          <div
            className={`absolute inset-0 grid grid-cols-3 transition-opacity duration-1000 ease-in-out ${
              slide === 1 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="relative overflow-hidden">
              <img
                key={slide === 1 ? 'r-on' : 'r-off'}
                src="/avatar-ramesh.jpg"
                alt=""
                className={`w-full h-full object-cover object-center ${
                  slide === 1 ? 'story-motion-a' : ''
                }`}
              />
            </div>
            <div className="relative overflow-hidden">
              <img
                key={slide === 1 ? 'm-on' : 'm-off'}
                src="/avatar-meena.jpg"
                alt=""
                className={`w-full h-full object-cover object-center ${
                  slide === 1 ? 'story-motion-a' : ''
                }`}
              />
            </div>
            <div className="relative overflow-hidden">
              <img
                key={slide === 1 ? 'p-on' : 'p-off'}
                src="/avatar-priya.jpg"
                alt=""
                className={`w-full h-full object-cover object-center ${
                  slide === 1 ? 'story-motion-a' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Clean indigo translucent overlay matching the EasyCare reference */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2E328A]/65 via-[#2E328A]/58 to-[#1B1E5C]/88" />

      {/* Top synthetic data note */}
      <div className="absolute top-4 inset-x-0 z-10 flex justify-center px-4">
        <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white/95 text-xs font-medium tracking-wide">
          SGT Hacks 2026 • Synthetic Demo Data Only
        </span>
      </div>

      {/* Centered EasyCare logo, language picker, and Get Started CTA */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 flex flex-col items-center text-center">
        <div className="mb-3">
          <Logo size={82} />
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wide text-white drop-shadow-md">
          {t.brand}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-indigo-100 font-medium max-w-xs leading-snug drop-shadow">
          {t.tagline}
        </p>

        {/* Language picker */}
        <div className="w-full mt-9">
          <p className="text-white font-semibold text-base mb-3.5 drop-shadow">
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
                  className={`relative py-3.5 px-2 rounded-2xl font-bold text-base transition cursor-pointer shadow-lg border-2 ${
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
          <p className="mt-3 text-xs text-indigo-100/95 drop-shadow">
            Voice read-aloud & simple summaries follow your chosen language.
          </p>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onStart}
          className="w-full mt-7 py-4 px-6 rounded-2xl bg-white hover:bg-indigo-50 text-[#2E328A] font-extrabold text-lg shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
        >
          <span>{t.getStarted}</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </main>
    </div>
  );
}
