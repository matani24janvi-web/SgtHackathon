import { Phone, PhoneCall, Users } from 'lucide-react';

// Cheat: Renders fixed bottom-left Family Call and bottom-right SOS Call buttons on either side of the navigation dock.
export default function EmergencySideButtons({
  primaryFamilyContact,
  onSOSClick,
  onFamilyClick,
}) {
  return (
    <div className="fixed bottom-[88px] md:bottom-5 left-0 right-0 z-30 px-4 pointer-events-none">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {/* Bottom-left: Family Emergency Call */}
        {primaryFamilyContact?.phone ? (
          <a
            href={`tel:${primaryFamilyContact.phone}`}
            onClick={onFamilyClick}
            aria-label={`Call family contact ${primaryFamilyContact.name}`}
            className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-[#0E7C52] hover:bg-[#0A6441] text-white shadow-[0_12px_28px_-8px_rgba(14,124,82,0.55)] border-2 border-white/90 font-extrabold text-sm transition active:scale-95"
          >
            <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-emerald-100">
                Family
              </span>
              <span className="block">Emergency Call</span>
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onFamilyClick}
            className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-[#0E7C52] hover:bg-[#0A6441] text-white shadow-[0_12px_28px_-8px_rgba(14,124,82,0.55)] border-2 border-white/90 font-extrabold text-sm transition active:scale-95 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-emerald-100">
                Family
              </span>
              <span className="block">Emergency Call</span>
            </span>
          </button>
        )}

        {/* Bottom-right: SOS Call */}
        <button
          type="button"
          onClick={onSOSClick}
          aria-label="SOS Emergency Call"
          className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-[#C82828] hover:bg-[#A61E1E] text-white shadow-[0_12px_28px_-8px_rgba(200,40,40,0.6)] border-2 border-white/90 font-extrabold text-sm transition active:scale-95 cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </span>
          <span className="leading-tight text-left">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-red-100">
              Urgent
            </span>
            <span className="block">SOS Call</span>
          </span>
        </button>
      </div>
    </div>
  );
}
