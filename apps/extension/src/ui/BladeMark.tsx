import type { CopyLocale } from "@aegis/core";
import { officialSiteUrl } from "../shared/endpoints";
import { extensionCopyFor } from "../shared/i18n";

export function BladeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 4H19.6L18.07 7.4H6.8V10.3H16.77L15.24 13.7H6.8V16.6H13.93L12.4 20H3.5V4Z"
        fill="currentColor"
      />
      <path
        d="M19.17 10.3H20.5V13.7H17.64L19.17 10.3Z"
        fill="currentColor"
        fillOpacity="0.3"
      />
      <path
        d="M16.33 16.6H20.5V20H14.8L16.33 16.6Z"
        fill="currentColor"
        fillOpacity="0.3"
      />
    </svg>
  );
}

export function Wordmark({ locale = "zh-CN" }: { locale?: CopyLocale }) {
  const copy = extensionCopyFor(locale).common;
  return (
    <a
      className="lockup lockup-link"
      href={officialSiteUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.wordmarkAria}
    >
      <BladeMark />
      <span className="lockup-name">EXSCIND FOCUS</span>
      {copy.brandSub ? <span className="lockup-cn">{copy.brandSub}</span> : null}
    </a>
  );
}
