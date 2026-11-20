export function BladeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M4 12.75 10.9 4.15h2.05L14.7 6.1 8.05 14.5H5.7L7.85 9.35 4 12.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="lockup">
      <BladeMark />
      <span className="lockup-name">EXSCIND</span>
      <span className="lockup-cn">剔刃</span>
    </span>
  );
}
