import { useEffect, useState } from 'react';
import {
  BellOff,
  BellRing,
  CalendarClock,
  Check,
  Clock,
  MinusCircle,
  ShieldAlert,
  SkipForward,
} from 'lucide-react';
import { getText } from '../../data/translations.js';
import { getTodayISO } from '../../utils/helpers.js';

// Cheat: Builds a 7-day calendar strip centered on today.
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

// Cheat: All prescribed medicines stay visible unless the user changes the view tag.
function isDefaultEssential(med) {
  if (typeof med.isEssential === 'boolean') return med.isEssential;
  return true;
}

// Cheat: Displays a real studio pill photograph blended seamlessly into each Morning, Afternoon, or Night card.
function MobilePillIcon({ slot }) {
  const src =
    slot === 'Morning'
      ? '/pill-morning.jpg'
      : slot === 'Afternoon'
      ? '/pill-afternoon.jpg'
      : '/pill-night.jpg';

  return (
    <img
      src={src}
      alt={`${slot} medicine`}
      onError={(e) => {
        e.currentTarget.src = '/bottle-3d.jpg';
      }}
      className="w-11 h-11 rounded-xl object-contain mix-blend-multiply shrink-0 select-none"
    />
  );
}

// Cheat: Renders Today's Medicines calendar, vertical timeline, and an interactive Event Day Mode that spotlights essential-only alarms safely.
export default function MobileMedicineTimeline({
  patientId = 'default',
  medicines = [],
  lang = 'en',
  onDoseAction,
  onSeeAll,
}) {
  const t = getText(lang);
  const weekDays = getWeekDays();
  const todayKey = weekDays.find((d) => d.isToday)?.key;
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [expandedId, setExpandedId] = useState(null);

  const eventKey = `easycare_event_mode_${patientId}_${getTodayISO()}`;
  const [eventMode, setEventMode] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(eventKey) || 'null');
      return saved?.enabled || false;
    } catch {
      return false;
    }
  });
  const [eventReason, setEventReason] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(eventKey) || 'null');
      return saved?.reason || 'Family Event / Out Today';
    } catch {
      return 'Family Event / Out Today';
    }
  });
  const [onlyEssentialView, setOnlyEssentialView] = useState(false);
  const [overrides, setOverrides] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(eventKey) || 'null');
      return saved?.overrides || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        eventKey,
        JSON.stringify({ enabled: eventMode, reason: eventReason, overrides })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [eventKey, eventMode, eventReason, overrides]);

  // Cheat: Returns whether a medicine currently has Essential Alarm priority during Event Day Mode.
  function checkEssential(med) {
    if (med.id in overrides) return overrides[med.id];
    return isDefaultEssential(med);
  }

  // Cheat: Lets the patient or caregiver manually toggle a medicine's Essential alarm status.
  function toggleEssential(med) {
    setOverrides((prev) => ({ ...prev, [med.id]: !checkEssential(med) }));
  }

  const essentialCount = medicines.filter(checkEssential).length;
  const visibleMeds =
    eventMode && onlyEssentialView ? medicines.filter(checkEssential) : medicines;
  const dueIndex = visibleMeds.findIndex((m) => m.status === 'pending' || m.status === 'snoozed');

  return (
    <section
      aria-labelledby="mobile-meds-heading"
      className="bg-white rounded-[22px] border border-[#EFEAF4] shadow-[0_6px_22px_-14px_rgba(46,28,74,0.16)] p-4 space-y-3.5"
    >
      {/* Heading */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 id="mobile-meds-heading" className="text-[17px] font-extrabold text-[#1E172E]">
            {t.todaysMedicines}
          </h2>
          {eventMode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3DC] border border-[#F0CA82] text-[#92400E] text-[10px] font-extrabold shrink-0">
              <BellRing className="w-3 h-3" />
              Event Day
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-[12px] font-bold text-[#5B2A86] cursor-pointer shrink-0"
        >
          See all
        </button>
      </div>

      {/* 7-day calendar strip */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => {
          const active = selectedDay === day.key;
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDay(day.key)}
              aria-pressed={active}
              className={`py-2 rounded-xl flex flex-col items-center justify-center transition cursor-pointer ${
                active
                  ? 'bg-[#5B2A86] text-white shadow-sm'
                  : 'bg-[#FAF8FC] text-[#2F2442] hover:bg-[#F1EAF8]'
              }`}
            >
              <span className="text-[14px] font-extrabold leading-none">{day.num}</span>
              <span
                className={`text-[10px] font-semibold mt-1 leading-none ${
                  active ? 'text-purple-100' : 'text-[#736884]'
                }`}
              >
                {day.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* Continuous vertical time rail + medicine cards */}
      {visibleMeds.length === 0 ? (
        <p className="text-sm text-[#6E637E] text-center py-6">
          No medicines match this filter today.
        </p>
      ) : (
        <div className="relative space-y-2.5 pt-1">
          <span
            aria-hidden="true"
            className="absolute left-[4px] top-6 bottom-6 w-[1.5px] bg-[#E3DAEE]"
          />

          {visibleMeds.map((med, idx) => {
            const isTaken = med.status === 'taken';
            const isSkipped = med.status === 'skipped';
            const isSnoozed = med.status === 'snoozed';
            const isDue = idx === dueIndex;
            const essential = checkEssential(med);
            const mutedForEvent = eventMode && !essential;
            const showActions = expandedId === med.id || (isDue && expandedId === null);

            const [timeDigits, meridiem] = med.time.split(' ');

            let cardBg = 'bg-white border-[#ECE6F3]';
            let dotColor = 'bg-[#5B2A86]';
            if (mutedForEvent) {
              cardBg = 'bg-[#F8F7FA] border-dashed border-[#D8D1E2] opacity-75';
              dotColor = 'bg-[#A69BB5]';
            } else if (isTaken) {
              cardBg = 'bg-[#F1FBF6] border-[#CFE9DC]';
              dotColor = 'bg-[#0E7C52]';
            } else if (isSkipped) {
              cardBg = 'bg-[#FFF8EB] border-[#F4E1BF]';
              dotColor = 'bg-[#E39D25]';
            } else if (isDue || isSnoozed) {
              cardBg = 'bg-[#F7F2FC] border-[#DBC9EF]';
              dotColor = 'bg-[#5B2A86]';
            }

            return (
              <div key={med.id} className="relative flex items-start gap-2.5">
                {/* Rail dot + time */}
                <div className="w-[58px] shrink-0 pt-3 flex items-start gap-1.5">
                  <span
                    className={`relative z-10 w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 ${dotColor} ${
                      isDue && !mutedForEvent ? 'ring-3 ring-[#EDE4F8]' : ''
                    }`}
                  />
                  <div className="min-w-0 leading-tight">
                    <div className="flex items-center gap-0.5">
                      <span className="text-[11px] font-extrabold text-[#1E172E]">
                        {timeDigits}
                      </span>
                      {isDue && !mutedForEvent && (
                        <span
                          aria-hidden="true"
                          className="w-0 h-0 border-y-[3.5px] border-y-transparent border-l-[5px] border-l-[#5B2A86] ml-0.5"
                        />
                      )}
                    </div>
                    <span className="block text-[10px] font-medium text-[#7A708A]">
                      {meridiem || ''}
                    </span>
                  </div>
                </div>

                {/* Medicine card */}
                <div className={`flex-1 min-w-0 rounded-2xl border p-2.5 transition ${cardBg}`}>
                  <button
                    type="button"
                    onClick={() => setExpandedId(expandedId === med.id ? '__none__' : med.id)}
                    className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MobilePillIcon slot={med.slot} />
                      <div className="min-w-0">
                        <p className="text-[14px] font-extrabold text-[#1E172E] leading-snug truncate">
                          {med.name}{' '}
                          <span className="text-[11px] font-semibold text-[#5E536E]">
                            {med.dosage}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#665C75] truncate">{med.instruction}</p>
                        {eventMode && (
                          <span
                            className={`mt-1 inline-flex items-center gap-1 text-[10px] font-bold ${
                              essential ? 'text-[#92400E]' : 'text-[#7A708A]'
                            }`}
                          >
                            {essential ? (
                              <>
                                <BellRing className="w-3 h-3" />
                                Essential alarm active
                              </>
                            ) : (
                              <>
                                <BellOff className="w-3 h-3" />
                                Alarm quieted for event
                              </>
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {isTaken ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#9CD5B9] text-[#0E7C52] text-[10px] font-bold shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                        {t.taken}
                      </span>
                    ) : isSkipped ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#F0C173] text-[#B45309] text-[10px] font-bold shrink-0">
                        <MinusCircle className="w-3 h-3" />
                        {t.skipped}
                      </span>
                    ) : isDue ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#5B2A86] text-white text-[10px] font-bold shrink-0">
                        <Clock className="w-3 h-3" />
                        {isSnoozed ? '15m' : 'Due now'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#D4C3E7] text-[#5B2A86] text-[10px] font-bold shrink-0">
                        <Clock className="w-3 h-3" />
                        Upcoming
                      </span>
                    )}
                  </button>

                  {/* Action pills + Event priority toggle */}
                  {showActions && (
                    <div className="space-y-2 mt-2.5">
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'taken')}
                          className={`py-2 px-1 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                            isTaken
                              ? 'bg-[#0E7C52] border-[#0E7C52] text-white'
                              : 'bg-white border-[#B9DFCB] text-[#0E7C52]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.taken}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'snoozed')}
                          className={`py-2 px-1 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                            isSnoozed
                              ? 'bg-[#5B2A86] border-[#5B2A86] text-white'
                              : 'bg-white border-[#D3C1E8] text-[#5B2A86]'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>15m</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDoseAction(med.id, 'skipped')}
                          className={`py-2 px-1 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 border transition cursor-pointer ${
                            isSkipped
                              ? 'bg-[#C82828] border-[#C82828] text-white'
                              : 'bg-white border-[#F0BABA] text-[#C82828]'
                          }`}
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          <span>{t.skip}</span>
                        </button>
                      </div>

                      {eventMode && (
                        <button
                          type="button"
                          onClick={() => toggleEssential(med)}
                          className="w-full py-1.5 px-3 rounded-xl border border-[#E5DAF0] bg-white text-[11px] font-bold text-[#4C2370] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F5EEFB] transition"
                        >
                          {essential ? (
                            <>
                              <BellOff className="w-3.5 h-3.5" />
                              Mark as non-urgent for today
                            </>
                          ) : (
                            <>
                              <BellRing className="w-3.5 h-3.5 text-[#B45309]" />
                              Mark as Essential alarm
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EVENT DAY MODE CONTROL — directly below medicine reminders */}
      <div
        className={`rounded-2xl border p-3.5 transition ${
          eventMode
            ? 'bg-gradient-to-br from-[#FFF9EC] via-[#FFF4DF] to-[#F5ECFC] border-[#ECC884]'
            : 'bg-[#F8F5FC] border-[#E8DEF4]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                eventMode
                  ? 'bg-[#B45309] text-white shadow-sm'
                  : 'bg-[#EDE3F9] text-[#5B2A86]'
              }`}
            >
              <CalendarClock className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-extrabold text-[#1E172E] leading-tight">
                {eventMode ? `Event Day Mode Active` : 'At an event or busy today?'}
              </p>
              <p className="text-[12px] text-[#5E526E] mt-0.5 leading-snug">
                {eventMode
                  ? `${essentialCount} of ${medicines.length} medicines tagged for this view. All alarms remain active.`
                  : 'Organize the medicine view for a busy day. All scheduled alarms remain active.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEventMode((prev) => !prev);
              setOnlyEssentialView(false);
            }}
            aria-pressed={eventMode}
            className={`px-3.5 py-2 rounded-full text-xs font-extrabold shrink-0 cursor-pointer transition active:scale-95 ${
              eventMode
                ? 'bg-[#1E172E] text-white hover:bg-[#34284E]'
                : 'bg-[#5B2A86] text-white hover:bg-[#471E6B] shadow-sm'
            }`}
          >
            {eventMode ? 'End Mode' : 'Event Mode'}
          </button>
        </div>

        {/* Extra controls & medical safety note when Event Mode is ON */}
        {eventMode && (
          <div className="mt-3 pt-3 border-t border-[#EED3A1] space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {['Family Event', 'Travel Day', 'Temple / Outing'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEventReason(preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                    eventReason === preset
                      ? 'bg-[#B45309] border-[#B45309] text-white'
                      : 'bg-white border-[#EBD2A3] text-[#7A440E]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyEssentialView(true)}
                className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                  onlyEssentialView
                    ? 'bg-[#5B2A86] border-[#5B2A86] text-white'
                    : 'bg-white border-[#DFD1EC] text-[#4C2370]'
                }`}
              >
                Essential Only ({essentialCount})
              </button>
              <button
                type="button"
                onClick={() => setOnlyEssentialView(false)}
                className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                  !onlyEssentialView
                    ? 'bg-[#5B2A86] border-[#5B2A86] text-white'
                    : 'bg-white border-[#DFD1EC] text-[#4C2370]'
                }`}
              >
                Show All ({medicines.length})
              </button>
            </div>

            <div className="rounded-xl bg-white/90 border border-[#EBD2A3] p-2.5 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#7A440E]">
                Essential Medicines for {eventReason} ({essentialCount})
              </p>
              {medicines.filter(checkEssential).length === 0 ? (
                <p className="text-xs text-[#6B5F7A]">
                  No medicines tagged essential yet. Tap the star/essential tag on any medicine above.
                </p>
              ) : (
                <ul className="space-y-1">
                  {medicines.filter(checkEssential).map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between text-xs bg-[#FFF9EC] rounded-lg px-2.5 py-1.5 border border-[#F3DFB8]"
                    >
                      <span className="font-bold text-[#1E172E]">
                        {m.name} {m.dosage ? `· ${m.dosage}` : ''}
                      </span>
                      <span className="text-[#7A440E] font-semibold">
                        {m.slot} {m.time ? `(${m.time})` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="text-[11px] text-[#7A440E] flex items-start gap-1.5 leading-snug bg-white/75 rounded-xl p-2 border border-[#F0D9AD]">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B45309]" />
              <span>
                Tags only change this view. Follow the prescribed schedule and ask your doctor before skipping a dose.
              </span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
