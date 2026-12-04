export function ChromeMark({
  size = 16,
  className,
}: {
  readonly size?: number;
  readonly className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.25" />
      <circle cx="12" cy="12" r="3.6" />
      <line x1="20.4" y1="8.4" x2="12" y2="8.4" />
      <line x1="4.4" y1="6.8" x2="8.85" y2="14.3" />
      <line x1="10.9" y1="21.15" x2="15.1" y2="13.8" />
    </svg>
  );
}

export function EdgeMark({
  size = 16,
  className,
}: {
  readonly size?: number;
  readonly className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.4 13.4c.1-.45.15-.92.15-1.4A8.75 8.75 0 0 0 4.3 7.85c1.75-1.45 4.2-2.05 6.8-1.55 2.55.5 4.35 2.25 4.35 4.2 0 1.4-1.15 2.45-3.15 2.45-1.65 0-2.9-.85-3.45-2.05" />
      <path d="M20.4 13.4c-.7 4.25-4.3 7.35-8.65 7.35-4.8 0-8.5-3.7-8.5-8.45 0-1.6.4-3.1 1.05-4.45" />
      <path d="M10.8 20.65c-2.95-.7-4.85-3.35-4.35-6.3.4-2.3 2.25-3.95 4.5-3.95 1.15 0 2.05.45 2.5 1.2" />
    </svg>
  );
}
