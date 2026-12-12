const paths: Record<string, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </>
  ),
  tiktok: (
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.6" />
  ),
  x: (
    <path
      d="M4 4h4.5L20 20h-4.5zM19.5 4l-6.6 7.2M11.1 12.8 4.5 20"
      strokeLinejoin="round"
    />
  ),
};

export default function SocialIcon({ id }: { id: string }) {
  return (
    <svg
      className="social-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {paths[id]}
    </svg>
  );
}
