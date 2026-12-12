const icons = [
  <>
    <path d="M4 5h11a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H9l-3 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
    <path d="M16 9h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v3l-3-3h-4a1 1 0 0 1-1-1v-1" />
  </>,
  <>
    <rect x="3" y="3" width="18" height="18" rx="1.5" />
    <path d="M3 11h7M14 11h7M11 3v5M11 14v7M14 11v4" />
  </>,
  <>
    <path d="M3 21h18M5 21V10l7-6 7 6v11" />
    <path d="M10 21v-5h4v5M8 12h2M14 12h2" />
  </>,
  <>
    <path d="M7 3h10l3 3v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
    <path d="M17 3v3h3M9 10h8M9 13h8M9 16h5M3 7v13a1 1 0 0 0 1 1h12" />
  </>,
  <>
    <path d="M6 3h9l4 4v14H6Z" />
    <path d="M15 3v4h4" />
    <circle cx="12.5" cy="14" r="3" />
    <path d="m11.3 14 .9.9 1.6-1.7" />
  </>,
];

export default function StepIcon({ index }: { index: number }) {
  return (
    <svg
      className="step-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[index]}
    </svg>
  );
}
