import type { CopyLocale } from "@aegis/core";
import { officialSiteUrl } from "../shared/endpoints";
import { extensionCopyFor } from "../shared/i18n";

export function BladeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 3.8H19.4L17.9 7.2H7.1V10.3H15.9L14.4 13.7H7.1V16.8H12.5L11.0 20.2H3.5V3.8Z"
        fill="currentColor"
      />
      <path
        d="M18.6 10.3H20.6V13.7H17.1L18.6 10.3Z"
        fill="currentColor"
        fillOpacity="0.5"
      />
      <path
        d="M15.2 16.8H20.6V20.2H13.7L15.2 16.8Z"
        fill="currentColor"
        fillOpacity="0.5"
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
      <span className="lockup-stamp">
        <BladeMark size={14} />
      </span>
      <span className="lockup-name">Exscind Focus</span>
      {copy.brandSub ? <span className="lockup-cn">{copy.brandSub}</span> : null}
    </a>
  );
}
