import { ArrowLeft, Globe, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { LANGUAGES } from '../data/translations.js';

// Cheat: Renders a clean floating rounded header matching the plum-and-cream EasyCare theme.
export default function Header({
  title,
  subtitle,
  lang,
  onLangChange,
  onBack,
  onSwitchRole,
}) {
  return (
    <header className="sticky top-0 z-30 px-4 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto max-w-4xl mx-auto bg-white/85 backdrop-blur-lg border border-[#EAE0F3] shadow-[0_10px_28px_-14px_rgba(68,26,110,0.22)] rounded-full px-3 sm:px-4 py-2 flex items-center justify-between gap-3">
        {/* Left: Back or Logo + Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-[#F5EEFB] hover:bg-[#EBDCF7] text-[#5B2A86] flex items-center justify-center cursor-pointer shrink-0 transition"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#5B2A86] flex items-center justify-center shrink-0 shadow-sm">
              <Logo size={22} />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-[#1F1630] leading-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-medium text-[#7A6F8B] truncate leading-tight">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: Language pill + Role Switch */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-[#F5EEFB] border border-[#E5D7F3] rounded-full px-3 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#5B2A86]" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value)}
              aria-label="Select Language"
              className="bg-transparent text-[#3B1760] text-xs font-bold focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-slate-900">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {onSwitchRole && (
            <button
              type="button"
              onClick={onSwitchRole}
              title="Switch Dashboard"
              className="w-9 h-9 rounded-full bg-[#F8F5FC] hover:bg-[#EFE7FA] border border-[#E6DCF2] text-[#4C2370] flex items-center justify-center cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
