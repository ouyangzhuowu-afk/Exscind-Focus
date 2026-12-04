import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl, installUrl, opensInstallGuide } from "../lib/release";
import { ChromeMark, EdgeMark } from "./BrowserIcons";

export function installCtaLabel(
  copy: LandingCopy,
  device: ClientDevice,
  compact = false,
): string {
  if (!opensInstallGuide()) {
    return compact ? copy.nav.install : copy.hero.installChrome;
  }
  switch (device) {
    case "edge":
      return compact ? copy.nav.installEdge : copy.hero.installEdge;
    case "mobile":
      return compact ? copy.nav.installMobile : copy.hero.installMobile;
    case "chrome":
    case "desktop":
      return compact ? copy.nav.installChrome : copy.hero.installChrome;
  }
}

export function InstallAction({
  label,
  device,
  className,
  onOpen,
  showIcon = true,
}: {
  readonly label: string;
  readonly device: ClientDevice;
  readonly className: string;
  readonly onOpen: () => void;
  readonly showIcon?: boolean;
}) {
  const icon =
    showIcon && device !== "mobile" ? (
      device === "edge" ? (
        <EdgeMark size={16} className="shrink-0" />
      ) : (
        <ChromeMark size={16} className="shrink-0" />
      )
    ) : null;

  if (opensInstallGuide()) {
    if (device === "chrome") {
      return (
        <a
          href={chromeStoreUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {icon}
          <span>{label}</span>
        </a>
      );
    }
    if (device === "edge") {
      return (
        <a
          href={edgeStoreUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {icon}
          <span>{label}</span>
        </a>
      );
    }
    return (
      <button type="button" className={className} onClick={onOpen}>
        {icon}
        <span>{label}</span>
      </button>
    );
  }
  return (
    <a href={installUrl()} className={className}>
      {icon}
      <span>{label}</span>
    </a>
  );
}

export function SecondaryBrowserAction({
  locale,
  device,
  className,
}: {
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly className: string;
}) {
  const isEn = locale === "en-US";
  const targetIsChrome = device === "edge";
  const href = targetIsChrome ? chromeStoreUrl() : edgeStoreUrl();
  const label = targetIsChrome
    ? isEn
      ? "Chrome Web Store"
      : "Chrome 商店安装"
    : isEn
      ? "Edge Add-ons"
      : "Edge 商店安装";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {targetIsChrome ? (
        <ChromeMark size={16} className="shrink-0" />
      ) : (
        <EdgeMark size={16} className="shrink-0" />
      )}
      <span>{label}</span>
    </a>
  );
}
