// Cheat: Renders a large, tactile elderly-friendly button with soft plum, green, and neutral variants.
export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
}) {
  const variants = {
    primary: 'bg-[#5B2A86] hover:bg-[#461E6A] text-white shadow-[0_6px_16px_-6px_rgba(91,42,134,0.55)]',
    white: 'bg-white hover:bg-[#F7F2FC] text-[#5B2A86] shadow-md',
    pillOutline: 'bg-white hover:bg-[#F5EEFB] text-[#5B2A86] border border-[#DFD2EC]',
    outline: 'bg-white hover:bg-[#F7F2FC] text-[#4C2370] border border-[#DECFE9]',
    success: 'bg-[#0E7C52] hover:bg-[#0A6441] text-white shadow-sm',
    warning: 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-sm',
    danger: 'bg-[#C82828] hover:bg-[#A61E1E] text-white shadow-sm',
    ghost: 'bg-transparent hover:bg-[#F1E9F9] text-[#5B2A86]',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm rounded-full',
    md: 'px-5 py-3 text-sm sm:text-base rounded-2xl',
    lg: 'px-6 py-4 text-base sm:text-lg rounded-2xl',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}
