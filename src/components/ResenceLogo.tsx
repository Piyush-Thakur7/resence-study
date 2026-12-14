export function ResenceLogo({ size = 28 }: { size?: number }) {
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
      <rect width="32" height="32" rx="8" fill="#141413" />
      <path
        d="M16 11.5L8.5 9.2V21.5L16 23.8M16 11.5L23.5 9.2V21.5L16 23.8M16 11.5V23.8"
        stroke="#FAFAF9"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="7" r="1.4" fill="#D4A373" />
    </svg>
  );
}
