// Cheat: Draws a circular family photo avatar wrapped in a plum adherence progress arc ring.
export default function AvatarRing({
  src,
  name,
  percent = 0,
  size = 64,
  active = false,
}) {
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  const initials = (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full ${
        active ? 'scale-105' : ''
      } transition`}
      style={{ width: size, height: size }}
    >
      <svg className="absolute inset-0 -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E9E0F2"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={percent === 100 ? '#0E7C52' : '#5B2A86'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>

      <div
        className="rounded-full overflow-hidden bg-[#EFE6F7] flex items-center justify-center font-bold text-[#5B2A86]"
        style={{ width: size - 10, height: size - 10 }}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-sm">{initials}</span>
        )}
      </div>
    </div>
  );
}
