import { Volume2 } from 'lucide-react';

// Cheat: Compare the saved result with its own saved reference range.
export default function ReadingGauge({ reading, onSpeak }) {
  const { label, value, textualValue, unit, referenceMin, referenceMax } = reading;
  const numeric = value != null && value !== '' && Number.isFinite(Number(value));
  const num = Number(value);
  const min = referenceMin == null ? null : Number(referenceMin);
  const max = referenceMax == null ? null : Number(referenceMax);
  const below = numeric && min != null && num < min;
  const above = numeric && max != null && num > max;
  const hasRange = min != null || max != null;
  const flagged = below || above;
  const status = below ? 'Below ref' : above ? 'Above ref' : numeric && hasRange ? 'Within ref' : 'No range';
  const reference = min != null && max != null ? `${min}–${max} ${unit}`
    : min != null ? `At least ${min} ${unit}` : max != null ? `Up to ${max} ${unit}` : 'Reference range unavailable';
  const low = Math.min(num, min ?? num, max ?? num);
  const high = Math.max(num, min ?? num, max ?? num);
  const padding = Math.max((high - low) * 0.25, 1);
  const position = n => ((n - low + padding) / (high - low + padding * 2)) * 100;
  return (
    <button type="button" onClick={onSpeak}
      className="w-full text-left bg-white rounded-2xl border border-[#ECE4F3] hover:border-[#C9B3E4] p-3.5 transition cursor-pointer">
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <span className="flex items-center gap-2 font-extrabold text-sm text-[#1E172E]">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${flagged ? 'bg-amber-600' : 'bg-[#0E7C52]'}`} />
          {label}
        </span>
        <span className="flex items-center gap-2">
          <span className="font-extrabold text-[#1E172E]">{numeric ? value : textualValue || '—'} <small className="text-[#6E637E]">{unit}</small></span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${flagged ? 'bg-[#FEF3DE] text-[#9A4D0B]' : 'bg-[#E6F6EE] text-[#0E7C52]'}`}>{status}</span>
          <Volume2 className="w-4 h-4 text-[#7D6E92]" />
        </span>
      </div>
      {numeric && hasRange && (
        <div className="relative h-2.5 rounded-full bg-[#FDE8D3] overflow-hidden">
          <span className="absolute h-full bg-[#C7EDD8]" style={{ left: `${min == null ? 0 : position(min)}%`, width: `${(max == null ? 100 : position(max)) - (min == null ? 0 : position(min))}%` }} />
          <span className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow ${flagged ? 'bg-amber-600' : 'bg-[#0E7C52]'}`} style={{ left: `${position(num)}%` }} />
        </div>
      )}
      <div className="flex justify-between gap-2 text-[10px] font-medium text-[#7B708A] mt-1.5">
        <span>{reference}</span><span className="text-[#5B2A86] font-semibold">Tap to hear</span>
      </div>
    </button>
  );
}
