// Cheat: Renders the white/indigo EasyCare heart-plus logo mark.
export default function Logo({ size = 56, inverted = false }) {
  const bg = inverted ? '#2E328A' : '#FFFFFF';
  const plus = inverted ? '#FFFFFF' : '#2E328A';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-label="EasyCare Logo"
      className="shrink-0 drop-shadow-sm"
    >
      <path
        d="M64 106C61 106 58.2 104.8 56.1 102.7L22.5 69.1C13 59.6 13 44.2 22.5 34.7C31.7 25.5 46.4 25.2 55.9 33.8L64 41.2L72.1 33.8C81.6 25.2 96.3 25.5 105.5 34.7C115 44.2 115 59.6 105.5 69.1L71.9 102.7C69.8 104.8 67 106 64 106Z"
        fill={bg}
      />
      <rect x="70" y="42" width="8" height="24" rx="4" fill={plus} />
      <rect x="62" y="50" width="24" height="8" rx="4" fill={plus} />
    </svg>
  );
}
