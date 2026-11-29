import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl, installUrl, opensInstallGuide } from "../lib/release";

export function installCtaLabel(
  copy: LandingCopy,
  device: ClientDevice,
  compact = false,
): string {
  if (!opensInstallGuide()) {
    return compact ? copy.nav.install : copy.hero.installEdge;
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
}: {
  readonly label: string;
  readonly device: ClientDevice;
  readonly className: string;
  readonly onOpen: () => void;
}) {
  if (opensInstallGuide()) {
    const chrome = chromeStoreUrl();
    if (device === "edge") {
      return (
        <a
          href={edgeStoreUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      );
    }
    if (device === "chrome" && chrome) {
      return (
        <a
          href={chrome}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      );
    }
    return (
      <button type="button" className={className} onClick={onOpen}>
        {label}
      </button>
    );
  }
  return (
    <a href={installUrl()} className={className}>
      {label}
    </a>
  );
}
