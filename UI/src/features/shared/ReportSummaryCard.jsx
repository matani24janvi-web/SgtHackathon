import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Volume2,
} from 'lucide-react';
import { speakText, stopSpeaking } from '../../utils/helpers.js';
import { LANGUAGES, getText } from '../../data/translations.js';

const SAFETY_CLOSING = {
  en: 'Remember, this summary is only to help you understand your report, not a medical diagnosis.',
  hi: 'याद रखें, यह सारांश केवल रिपोर्ट समझने के लिए है, यह कोई डॉक्टरी निदान नहीं है।',
  mr: 'लक्षात ठेवा, हा सारांश फक्त रिपोर्ट समजून घेण्यासाठी आहे, हे वैद्यकीय निदान नाही.',
};

const INTRO_LINE = {
  en: (name, title) => `Hello ${name}. Here is your ${title}.`,
  hi: (name, title) => `नमस्ते ${name}। यह आपकी रिपोर्ट का सरल सारांश है: ${title}।`,
  mr: (name, title) => `नमस्कार ${name}. हा तुमच्या अहवालाचा सोपा सारांश आहे: ${title}.`,
};

const WAVE_DELAYS = [0, 0.14, 0.28, 0.08, 0.22, 0.36, 0.12, 0.26, 0.04, 0.18, 0.32, 0.1];

// Cheat: Splits prose into clean spoken sentences without breaking on abbreviations like "Dr." or "Mrs.".
function splitIntoLines(text) {
  const safe = String(text || '')
    .replace(/\b(Dr|Mr|Mrs|Ms|St)\./gi, '$1<DOT>');
  return safe
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter(Boolean);
}

// Cheat: Renders a simple visual range bar showing whether a real verified lab value is inside or above the reference range.
function LabGauge({ label, value, unit, min, normalMax, max, onSpeak }) {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  const pct = Math.max(4, Math.min(96, ((num - min) / (max - min)) * 100));
  const normalEndPct = Math.max(15, Math.min(85, ((normalMax - min) / (max - min)) * 100));
  const isHigh = num > normalMax;

  return (
    <button
      type="button"
      onClick={onSpeak}
      className="w-full text-left bg-white rounded-2xl border border-[#ECE4F3] hover:border-[#C9B3E4] p-3.5 transition cursor-pointer group"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isHigh ? 'bg-[#D97706]' : 'bg-[#0E7C52]'
            }`}
          />
          <span className="text-sm font-extrabold text-[#1E172E] truncate">{label}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-base font-extrabold text-[#1E172E]">
            {num} <span className="text-xs font-semibold text-[#6E637E]">{unit}</span>
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isHigh ? 'bg-[#FEF3DE] text-[#9A4D0B]' : 'bg-[#E6F6EE] text-[#0E7C52]'
            }`}
          >
            {isHigh ? 'Above ref' : 'Normal'}
          </span>
          <Volume2 className="w-4 h-4 text-[#7D6E92] group-hover:text-[#5B2A86]" />
        </div>
      </div>

      {/* Horizontal visual range gauge */}
      <div className="relative h-2.5 rounded-full bg-[#FDE8D3] overflow-hidden">
        <div
          className="h-full bg-[#C7EDD8]"
          style={{ width: `${normalEndPct}%` }}
        />
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow ${
            isHigh ? 'bg-[#D97706]' : 'bg-[#0E7C52]'
          }`}
          style={{ left: `${pct}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[10px] font-medium text-[#7B708A] mt-1.5">
        <span>Usual ref up to {normalMax} {unit}</span>
        <span className="text-[#5B2A86] font-semibold">Tap to hear</span>
      </div>
    </button>
  );
}

// Cheat: Renders an audio-first visual AI Insight card with voice player, status banner, interactive lab range gauges, tappable doctor questions, and collapsible transcript.
export default function ReportSummaryCard({ summary, patient, lang, autoStart = false }) {
  const t = getText(lang);
  const [voiceLang, setVoiceLang] = useState(lang);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState(-1);
  const [speed, setSpeed] = useState(0.85);
  const [showTranscript, setShowTranscript] = useState(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    setVoiceLang(lang);
  }, [lang]);

  const patientFirst = patient?.name?.split(' ')[0] || '';
  const latestLab = patient?.labHistory?.filter((l) => l.verified).slice(-1)[0];
  const displayText = summary.plainText[voiceLang] || summary.plainText.en;

  const spokenLines = useMemo(() => {
    const bodyLines = splitIntoLines(displayText);
    const intro = INTRO_LINE[voiceLang]
      ? INTRO_LINE[voiceLang](patientFirst, summary.title)
      : INTRO_LINE.en(patientFirst, summary.title);
    const list = [
      { id: 'intro', kind: 'intro', text: intro },
      ...bodyLines.map((line, i) => ({ id: `body-${i}`, kind: 'body', text: line })),
    ];
    if (summary.urgent) {
      list.push({ id: 'urgent', kind: 'urgent', text: getText(voiceLang).urgentNotice });
    }
    list.push({
      id: 'closing',
      kind: 'closing',
      text: SAFETY_CLOSING[voiceLang] || SAFETY_CLOSING.en,
    });
    return list;
  }, [displayText, patientFirst, summary.title, summary.urgent, voiceLang]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (autoStart) playFromLine(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // Cheat: Reads the report sequentially from a given line index and updates the highlighted line.
  function playFromLine(startIdx = 0, overrideLang = voiceLang, overrideSpeed = speed) {
    cancelledRef.current = false;
    stopSpeaking();

    const activeText = summary.plainText[overrideLang] || summary.plainText.en;
    const bodyLines = splitIntoLines(activeText);
    const intro = INTRO_LINE[overrideLang]
      ? INTRO_LINE[overrideLang](patientFirst, summary.title)
      : INTRO_LINE.en(patientFirst, summary.title);
    const queue = [{ text: intro }, ...bodyLines.map((line) => ({ text: line }))];
    if (summary.urgent) queue.push({ text: getText(overrideLang).urgentNotice });
    queue.push({ text: SAFETY_CLOSING[overrideLang] || SAFETY_CLOSING.en });

    if (startIdx >= queue.length) {
      setIsPlaying(false);
      setActiveLine(-1);
      return;
    }

    setIsPlaying(true);

    const speakStep = (idx) => {
      if (cancelledRef.current) return;
      if (idx >= queue.length) {
        setIsPlaying(false);
        setActiveLine(-1);
        return;
      }
      setActiveLine(idx);
      const ok = speakText(queue[idx].text, overrideLang, {
        rate: overrideSpeed,
        cancelPrevious: false,
        onEnd: () => {
          if (!cancelledRef.current) speakStep(idx + 1);
        },
        onError: () => {
          setIsPlaying(false);
          setActiveLine(-1);
        },
      });
      if (!ok) {
        setIsPlaying(false);
        setActiveLine(-1);
      }
    };

    speakStep(startIdx);
  }

  // Cheat: Toggles play/pause for the report voice guide.
  function handlePlayToggle() {
    if (isPlaying) {
      cancelledRef.current = true;
      stopSpeaking();
      setIsPlaying(false);
      return;
    }
    playFromLine(activeLine >= 0 && activeLine < spokenLines.length ? activeLine : 0);
  }

  // Cheat: Switches the audio language and replays immediately if audio is active.
  function handleVoiceLang(code) {
    setVoiceLang(code);
    if (isPlaying) playFromLine(0, code, speed);
  }

  // Cheat: Toggles between slow senior-friendly speed and normal speed.
  function handleSpeedToggle() {
    const next = speed < 0.8 ? 0.95 : 0.72;
    setSpeed(next);
    if (isPlaying && activeLine >= 0) playFromLine(activeLine, voiceLang, next);
  }

  // Cheat: Speaks a single lab gauge or doctor question immediately on tap.
  function speakOneShot(text) {
    cancelledRef.current = true;
    setIsPlaying(false);
    setActiveLine(-1);
    speakText(text, voiceLang, { rate: speed });
  }

  const progressPct =
    activeLine >= 0 ? Math.round(((activeLine + 1) / spokenLines.length) * 100) : 0;
  const filledBars = summary.urgent ? 4 : 5;

  return (
    <article className="bg-white rounded-[26px] border border-[#EAE0F3] shadow-[0_12px_30px_-16px_rgba(68,26,110,0.2)] overflow-hidden">
      {/* 1. Prominent Purple Audio Player */}
      <div className="bg-gradient-to-br from-[#5B2A86] via-[#4C2273] to-[#361654] text-white p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wide uppercase text-purple-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Audio Report Guide
          </span>

          <div className="flex items-center gap-1 bg-white/12 rounded-full p-0.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => handleVoiceLang(l.code)}
                className={`px-2 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  voiceLang === l.code
                    ? 'bg-white text-[#4B2071]'
                    : 'text-purple-100 hover:bg-white/15'
                }`}
              >
                {l.code === 'en' ? 'EN' : l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={handlePlayToggle}
            aria-label={isPlaying ? 'Pause report audio' : 'Play report audio'}
            className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95 ${
              isPlaying
                ? 'bg-amber-400 text-[#2E1647] ring-4 ring-amber-300/35 shadow-lg'
                : 'bg-white text-[#5B2A86] shadow-lg hover:bg-purple-50'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-sm sm:text-base font-extrabold leading-tight truncate">
              {isPlaying
                ? spokenLines[activeLine]?.text || 'Speaking...'
                : activeLine >= 0
                ? 'Paused — tap play to continue'
                : summary.title}
            </p>
            <div className="flex items-center gap-1 h-6 mt-1.5" aria-hidden="true">
              {WAVE_DELAYS.map((delay, idx) => (
                <span
                  key={idx}
                  style={isPlaying ? { animationDelay: `${delay}s` } : undefined}
                  className={`w-1 rounded-full transition-all ${
                    isPlaying
                      ? 'voice-bar h-5 bg-amber-300'
                      : idx < Math.max(2, Math.round((progressPct / 100) * WAVE_DELAYS.length))
                      ? 'h-2.5 bg-white/75'
                      : 'h-1.5 bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleSpeedToggle}
              className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold text-white cursor-pointer"
            >
              {speed < 0.8 ? '0.7× Slow' : '1× Pace'}
            </button>
            <button
              type="button"
              onClick={() => playFromLine(0)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Replay
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-amber-300 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 2. Visual Summary Body (replaces boring text boxes!) */}
      <div className="p-4 sm:p-5 space-y-4 bg-[#FAF8FC]">
        {/* One-glance traffic-light verdict banner */}
        <div
          className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
            summary.urgent
              ? 'bg-[#FFF3EC] border-[#F4CEB8] text-[#8A3B12]'
              : 'bg-[#ECF9F2] border-[#C3E9D4] text-[#0B6644]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {summary.urgent ? (
              <Stethoscope className="w-5 h-5 text-[#C2410C] shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#0E7C52] shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-extrabold leading-tight">
                {summary.urgent
                  ? `Talk with ${patient?.doctor?.name || 'your doctor'}`
                  : 'Values look steady'}
              </p>
              <p className="text-xs opacity-90 mt-0.5">
                {summary.urgent
                  ? 'Above reference range • Not a diagnosis'
                  : 'Verified report • Keep regular tracking'}
              </p>
            </div>
          </div>

          {summary.urgent && patient?.doctor?.phone && (
            <a
              href={`tel:${patient.doctor.phone}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#C2410C] text-white text-xs font-bold shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
          )}
        </div>

        {/* Visual Lab Range Gauges from verified data (tap any to hear it spoken!) */}
        {latestLab && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D627C] px-0.5">
              Your Verified Readings (Tap to listen)
            </p>
            <LabGauge
              label="Fasting Sugar"
              value={latestLab.fastingSugar}
              unit="mg/dL"
              min={60}
              normalMax={110}
              max={220}
              onSpeak={() =>
                speakOneShot(
                  `Your verified fasting blood sugar is ${latestLab.fastingSugar} milligrams per deciliter. Usual reference is up to 110.`
                )
              }
            />
            <LabGauge
              label="HbA1c"
              value={latestLab.hba1c}
              unit="%"
              min={4}
              normalMax={5.6}
              max={10}
              onSpeak={() =>
                speakOneShot(
                  `Your HbA1c reading is ${latestLab.hba1c} percent. Usual reference is up to 5.6 percent.`
                )
              }
            />
            <LabGauge
              label="Systolic BP"
              value={latestLab.bpSys}
              unit="mmHg"
              min={80}
              normalMax={120}
              max={180}
              onSpeak={() =>
                speakOneShot(
                  `Your systolic blood pressure is ${latestLab.bpSys}. Usual reference is up to 120.`
                )
              }
            />
          </div>
        )}

        {/* Interactive Doctor Question Chips — tap any to speak it aloud! */}
        {summary.doctorQuestions?.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D627C] flex items-center gap-1 px-0.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#5B2A86]" />
              Ask Your Doctor (Tap to play)
            </p>
            <div className="space-y-2">
              {summary.doctorQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speakOneShot(q)}
                  className="w-full text-left bg-white rounded-2xl border border-[#E6DDF0] hover:border-[#BFA4DE] px-3.5 py-2.5 flex items-center gap-3 transition cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-[#F2EBF9] text-[#5B2A86] text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-[13px] font-medium text-[#2A2038] flex-1 leading-snug">
                    {q}
                  </span>
                  <Volume2 className="w-4 h-4 text-[#5B2A86] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible full text transcript (hidden by default so screen stays clean!) */}
        <div className="pt-2 border-t border-[#EAE2F2]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 w-4 rounded-full ${
                    n <= filledBars ? 'bg-[#5B2A86]' : 'bg-[#E3D8F0]'
                  }`}
                />
              ))}
              <span className="text-[11px] font-semibold text-[#6E637E] ml-1">
                {summary.date}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#5B2A86] cursor-pointer"
            >
              <span>{showTranscript ? 'Hide transcript' : 'Read full text'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showTranscript ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showTranscript && (
            <div className="mt-3 space-y-1.5">
              {spokenLines.map((line, idx) => (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => playFromLine(idx)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm leading-relaxed cursor-pointer transition ${
                    idx === activeLine
                      ? 'bg-[#EFE6FA] text-[#221436] font-bold border border-[#5B2A86]/40'
                      : 'bg-white text-[#4A3F5C] border border-[#ECE5F4]'
                  }`}
                >
                  {line.text}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
