import { useState } from 'react';
import { AlertTriangle, HelpCircle, Sparkles, Square, Volume2 } from 'lucide-react';
import Button from '../../components/Button.jsx';
import { speakText, stopSpeaking } from '../../utils/helpers.js';
import { getText } from '../../data/translations.js';

// Cheat: Renders a warm cream-amber AI Insight card matching the reference app, with confidence meter, EN/HI/MR text, and voice read-aloud.
export default function ReportSummaryCard({ summary, patient, lang }) {
  const t = getText(lang);
  const [speaking, setSpeaking] = useState(false);
  const [showWhy, setShowWhy] = useState(false);

  const displayText = summary.plainText[lang] || summary.plainText.en;
  const filledBars = summary.urgent ? 4 : 5;

  // Cheat: Reads the plain-language summary aloud in the selected language or stops speaking.
  function handleToggleVoice() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const ok = speakText(displayText, lang);
    if (ok) {
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), 14000);
    }
  }

  return (
    <article className="insight-card rounded-[26px] p-5 space-y-3.5">
      {/* Top AI Insight chip + patient avatar chip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FBE5BC] text-[#7D4B11] text-[11px] font-extrabold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            AI Insight
          </span>
          {patient && (
            <span className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full bg-white/90 border border-[#EED9B7] text-xs font-bold text-[#362647]">
              {patient.avatar ? (
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-[#5B2A86] text-white text-[10px] flex items-center justify-center">
                  {patient.name[0]}
                </span>
              )}
              {patient.name.split(' ')[0]}
            </span>
          )}
        </div>

        <span className="text-[11px] font-semibold text-[#8A6130]">{summary.date}</span>
      </div>

      {/* Main summary headline / plain language text */}
      <div>
        <h3 className="text-base sm:text-lg font-extrabold text-[#2A1D12] leading-snug">
          {summary.title}
        </h3>
        <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[#3F2E1E]">
          {displayText}
        </p>
      </div>

      {/* Urgent doctor warning */}
      {summary.urgent && (
        <div className="p-3 rounded-2xl bg-[#FFF2EE] border border-[#F3C9BC] text-[#8E2A1A] text-xs sm:text-sm flex gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-medium">{t.urgentNotice}</p>
        </div>
      )}

      {/* Confidence bars matching reference */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`h-1.5 w-6 rounded-full ${
                n <= filledBars ? 'bg-[#8F591D]' : 'bg-[#EAD4B0]'
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-[#7D4B11] font-semibold">
          Verified report • <span className="font-normal text-[#8D6838]">{summary.docName}</span>
        </p>
      </div>

      {/* Action footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EED6AE]/80">
        <div className="flex items-center gap-2">
          <Button
            variant={speaking ? 'danger' : 'primary'}
            size="sm"
            onClick={handleToggleVoice}
          >
            {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
            <span>{speaking ? t.stopAudio : t.listenSummary}</span>
          </Button>
          <button
            type="button"
            onClick={() => setShowWhy((v) => !v)}
            className="text-xs font-bold text-[#7D4B11] underline underline-offset-2 cursor-pointer"
          >
            {showWhy ? 'Hide details' : 'Why am I seeing this?'}
          </button>
        </div>
        <span className="text-xs font-semibold text-[#8A6130]">Not a diagnosis</span>
      </div>

      {/* Doctor questions expandable section */}
      {(showWhy || summary.doctorQuestions?.length > 0) && showWhy && (
        <div className="p-3.5 rounded-2xl bg-white/80 border border-[#EED9B7]">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[#5B2A86] flex items-center gap-1.5 mb-2">
            <HelpCircle className="w-4 h-4" />
            {t.doctorQuestions}
          </h4>
          <ul className="space-y-1.5 text-sm text-[#382C46] list-disc pl-5">
            {summary.doctorQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ul>
          <p className="text-[11px] text-[#7A6F8B] mt-2">{t.noDiagnosisNote}</p>
        </div>
      )}
    </article>
  );
}
