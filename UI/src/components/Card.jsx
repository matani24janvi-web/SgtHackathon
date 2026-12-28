// Cheat: Wraps dashboard content in a soft elevated rounded white card matching the reference UI.
export default function Card({ children, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white/95 backdrop-blur-sm rounded-[26px] border border-[#EFE8F6] shadow-[0_10px_30px_-14px_rgba(72,38,108,0.16)] p-5 ${onClick ? 'cursor-pointer hover:border-[#D4BFEA] transition' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
