import { useId } from 'react';

export function ResenceLogo({ size = 28 }: { size?: number }) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B1A54" />
          <stop offset="55%" stopColor="#241034" />
          <stop offset="100%" stopColor="#14091E" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${gradId})`} />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="7.5"
        stroke="#D8B4FE"
        strokeOpacity="0.22"
      />
      <path
        d="M16 11.5L8.5 9.2V21.5L16 23.8M16 11.5L23.5 9.2V21.5L16 23.8M16 11.5V23.8"
        stroke="#FAF7FC"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="7" r="1.45" fill="#D8A7F9" />
    </svg>
  );
}
