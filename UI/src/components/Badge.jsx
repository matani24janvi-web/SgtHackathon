// Cheat: Renders a compact pill badge in calm plum, emerald, amber, coral, or slate tones.
export default function Badge({ children, tone = 'brand', className = '' }) {
  const tones = {
    brand: 'bg-[#F2EAF9] text-[#5B2A86] border border-[#E2D2F1]',
    green: 'bg-[#E6F6EE] text-[#0E7C52] border border-[#C5EBD8]',
    amber: 'bg-[#FEF3DE] text-[#8C4A18] border border-[#F1D5A7]',
    red: 'bg-[#FDECEC] text-[#B42323] border border-[#F5C5C5]',
    slate: 'bg-[#F4F1F8] text-[#5B5268] border border-[#E6E0EE]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${tones[tone] || tones.brand} ${className}`}
    >
      {children}
    </span>
  );
}
