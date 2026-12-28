import { useState } from 'react';
import { Check, Clock, SkipForward } from 'lucide-react';
import { getText } from '../data/translations.js';

// Cheat: Builds a 7-day strip centered on today so the user sees an interactive weekly calendar bar.
function getWeekDays() {
  const days = [];
  const today = new Date();
  for (let offset = -3; offset <= 3; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    days.push({
      key: d.toISOString().slice(0, 10),
      num: String(d.getDate()).padStart(2, '0'),
      short: d.toLocaleDateString('en-US', { weekday: 'short' }),
      isToday: offset === 0,
    });
  }
  return days;
}

// Cheat: Returns a glossy vector capsule/tablet illustration tinted to match Morning, Afternoon, or Night.
function PillArt({ slot }) {
  if (slot === 'Morning') {
    return (
      <svg viewBox="0 0 80 72" className="w-14 h-12 sm:w-16 sm:h-14 shrink-0 drop-shadow-sm">
        <defs>
          <linearGradient id="mCap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <g transform="rotate(-32 34 32)">
          <rect x="12" y="20" width="44" height="22" rx="11" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="1.5" />
          <path d="M23 20h12v22H23a11 11 0 0 1 0-22Z" fill="url(#mCap)" />
          <rect x="18" y="24" width="14" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.45" />
        </g>
        <ellipse cx="52" cy="52" rx="13" ry="8" fill="#F59E0B" />
        <ellipse cx="52" cy="49" rx="13" ry="8" fill="#FCD34D" />
        <line x1="43" y1="49" x2="61" y2="49" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>
    );
  }
  if (slot === 'Afternoon') {
    return (
      <svg viewBox="0 0 80 72" className="w-14 h-12 sm:w-16 sm:h-14 shrink-0 drop-shadow-sm">
        <defs>
          <linearGradient id="aCap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>
        <g transform="rotate(-20 34 28)">
          <rect x="12" y="16" width="46" height="22" rx="11" fill="#E6FFFA" stroke="#99F6E4" strokeWidth="1.5" />
          <path d="M23 16h13v22H23a11 11 0 0 1 0-22Z" fill="url(#aCap)" />
          <rect x="19" y="20" width="13" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.45" />
        </g>
        <g transform="rotate(18 46 52)">
          <rect x="28" y="42" width="38" height="18" rx="9" fill="#FFFFFF" stroke="#99F6E4" strokeWidth="1.5" />
          <path d="M37 42h11v18H37a9 9 0 0 1 0-18Z" fill="#2DD4BF" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 72" className="w-14 h-12 sm:w-16 sm:h-14 shrink-0 drop-shadow-sm">
      <defs>
        <linearGradient id="nCap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#5B2A86" />
        </linearGradient>
      </defs>
      <g transform="rotate(28 38 30)">
        <rect x="16" y="18" width="46" height="22" rx="11" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
        <path d="M27 18h13v22H27a11 11 0 0 1 0-22Z" fill="url(#nCap)" />
        <rect x="23" y="22" width="13" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.45" />
      </g>
      <circle cx="28" cy="52" r="10" fill="#7C3AED" />
      <circle cx="28" cy="49" r="9.5" fill="#C4B5FD" />
      <path d="M23 49h10" stroke="#6D28D9" strokeWidth="1.5" strokeOpacity="0.45" />
    </svg>
  );
}

// Cheat: Returns warm pastel card colors and accent border tones for Morning, Afternoon, and Night slots.
function getSlotTheme(slot) {
  if (slot === 'Morning') {
    return {
      card: 'bg-[#FFF5D6]',
      bar: 'bg-[#F0B43C]',
      toggleOn: 'bg-[#D98218]',
      pillText: 'text-[#8C5308]',
      railDot: 'bg-[#D98218]',
    };
  }
  if (slot === 'Afternoon') {
    return {
      card: 'bg-[#E1F7F4]',
      bar: 'bg-[#36B3A8]',
      toggleOn: 'bg-[#0F8B80]',
      pillText: 'text-[#0E6A62]',
      railDot: 'bg-[#0F8B80]',
    };
  }
  return {
    card: 'bg-[#EEE8FB]',
    bar: 'bg-[#7A4DB8]',
    toggleOn: 'bg-[#5B2A86]',
    pillText: 'text-[#4C2370]',
    railDot: 'bg-[#5B2A86]',
  };
}

// Cheat: Renders the interactive week day strip + pastel time-rail medicine cards with toggle switch and Taken/15m/Skip controls.
export default function DoseTimeline({
  medicines = [],
  lang = 'en',
  onDoseAction,
  alwaysExpandDue = true,
}) {
  const t = getText(lang);
  const weekDays = getWeekDays();
  const todayKey = weekDays.find((d) => d.isToday)?.key;
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [expandedId, setExpandedId] = useState(null);

  const monthLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const nextIndex = medicines.findIndex((m) => m.status === 'pending' || m.status === 'snoozed');

  // Cheat: Returns the translated slot label for Morning, Afternoon, or Night.
  function slotLabel(slot) {
    if (slot === 'Morning') return t.morning;
    if (slot === 'Afternoon') return t.afternoon;
    return t.night;
  }

  return (
    <div className="space-y-4">
      {/* Interactive Month + Week Day Strip matching PharmeEase reference */}
      <div className="bg-white/85 backdrop-blur-sm rounded-[26px] border border-[#EFE8F6] shadow-[0_8px_24px_-14px_rgba(72,38,108,0.16)] p-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <p className="text-base font-extrabold text-[#1F1630]">{monthLabel}</p>
          <span className="text-xs font-bold text-[#6C339E]">
            {selectedDay === todayKey ? 'Showing today' : 'Scheduled routine'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekDays.map((day) => {
            const active = selectedDay === day.key;
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => setSelectedDay(day.key)}
                className={`flex flex-col items-center justify-center py-2.5 sm:py-3 rounded-2xl transition cursor-pointer ${
                  active
                    ? 'bg-[#211A4E] text-white shadow-[0_8px_18px_-6px_rgba(33,26,78,0.6)] scale-[1.04]'
                    : 'bg-[#F8F5FC] hover:bg-[#EFE7FA] text-[#2F2442]'
                }`}
              >
                <span className="text-sm sm:text-base font-extrabold leading-none">
                  {day.num}
                </span>
                <span
                  className={`text-[10px] sm:text-xs font-semibold mt-1 ${
                    active ? 'text-indigo-200' : 'text-[#7A6F8B]'
                  }`}
                >
                  {day.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty state */}
      {medicines.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-[#EFE8F6] p-8 text-center text-[#6B5F7A]">
          No active medicine reminders yet.
        </div>
      ) : (
        /* Left Time Rail + Pastel Medicine Cards */
        <div className="space-y-3.5">
          {medicines.map((med, idx) => {
            const theme = getSlotTheme(med.slot);
            const isTaken = med.status === 'taken';
            const isNext = idx === nextIndex;
            const isOpen =
              expandedId === med.id || (alwaysExpandDue && isNext && expandedId === null);

            return (
              <div key={med.id} className="flex items-stretch gap-3">
                {/* Left Time Rail */}
                <div className="w-16 sm:w-20 shrink-0 flex flex-col items-start justify-between py-2.5 text-[11px] sm:text-xs font-bold text-[#3C3150]">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isTaken ? 'bg-[#0E7C52]' : isNext ? 'bg-[#5B2A86] ring-4 ring-[#5B2A86]/15' : theme.railDot
                      }`}
                    />
                    <span className="leading-none">{med.time.replace(' AM', '').replace(' PM', '')}</span>
                  </div>
                  <div className="ml-[3px] flex-1 w-[1.5px] bg-[#D9CFE6] my-1.5 min-h-[16px]" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7D718F] pl-3.5 leading-none">
                    {med.time.includes('PM') ? 'PM' : 'AM'} • {slotLabel(med.slot).slice(0, 4)}
                  </span>
                </div>

                {/* Pastel Medicine Card with Colored Left Bar & Pill Art */}
                <div
                  className={`relative flex-1 overflow-hidden rounded-[24px] ${theme.card} border border-black/5 shadow-[0_8px_22px_-12px_rgba(40,26,64,0.18)] transition`}
                >
                  {/* Thick accent left stripe */}
                  <span className={`absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full ${theme.bar}`} />

                  <div className="pl-4 pr-3.5 py-3.5 sm:py-4">
                    <div className="flex items-center gap-3">
                      <PillArt slot={med.slot} />

                      {/* Clickable medicine info to expand Taken/Snooze/Skip */}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expandedId === med.id ? '__none__' : med.id)
                        }
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-base sm:text-lg font-extrabold text-[#1E1630] leading-tight">
                            {med.name}
                          </h4>
                          <span className={`text-xs font-extrabold ${theme.pillText}`}>
                            {med.dosage}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#574B68] mt-0.5 truncate">
                          {med.instruction}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] font-bold text-[#3C3150]">
                            01 Pill / {slotLabel(med.slot)}
                          </span>
                          {med.status === 'snoozed' && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-[#7C4408] text-[10px] font-bold">
                              Snoozed 15m
                            </span>
                          )}
                          {med.status === 'skipped' && (
                            <span className="px-2 py-0.5 rounded-full bg-red-200/80 text-[#991B1B] text-[10px] font-bold">
                              Skipped
                            </span>
                          )}
                          {isNext && !isTaken && (
                            <span className="px-2 py-0.5 rounded-full bg-[#5B2A86] text-white text-[10px] font-bold">
                              Due Now
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Tactile capsule Taken toggle switch matching reference */}
                      <button
                        type="button"
                        onClick={() => onDoseAction(med.id, isTaken ? 'pending' : 'taken')}
                        aria-label={isTaken ? `Mark ${med.name} pending` : `Mark ${med.name} taken`}
                        className={`relative w-14 h-8 rounded-full transition-colors shrink-0 shadow-inner cursor-pointer ${
                          isTaken ? theme.toggleOn : 'bg-white/90 border border-black/10'
                        }`}
                      >
                        <span
                          className={`absolute top-1 w-6 h-6 rounded-full shadow flex items-center justify-center transition-all ${
                            isTaken
                              ? 'left-7 bg-white text-[#0E7C52]'
                              : `left-1 ${theme.bar} text-white`
                          }`}
                        >
                          {isTaken ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : null}
                        </span>
                      </button>
                    </div>

                    {/* Large elderly-first action buttons */}
                    {isOpen && (
                      <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-black/5">
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'taken')}
                          className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                            isTaken
                              ? 'bg-[#0E7C52] text-white shadow-sm'
                              : 'bg-white/95 hover:bg-[#0E7C52] hover:text-white text-[#0E7C52]'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.taken}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'snoozed')}
                          className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                            med.status === 'snoozed'
                              ? 'bg-[#D97706] text-white shadow-sm'
                              : 'bg-white/95 hover:bg-[#D97706] hover:text-white text-[#8C4A18]'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          <span>15m</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'skipped')}
                          className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                            med.status === 'skipped'
                              ? 'bg-[#C82828] text-white shadow-sm'
                              : 'bg-white/95 hover:bg-[#C82828] hover:text-white text-[#B42323]'
                          }`}
                        >
                          <SkipForward className="w-4 h-4" />
                          <span>{t.skip}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
