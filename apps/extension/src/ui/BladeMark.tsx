export function BladeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 3H19.6L15.1 7.5H7.5V15.1L3 19.6V3Z" fill="currentColor" />
      <path
        d="M21 5.4V21H5.4L9.9 16.5H16.5V9.9L21 5.4Z"
        fill="currentColor"
        fillOpacity="0.38"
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
