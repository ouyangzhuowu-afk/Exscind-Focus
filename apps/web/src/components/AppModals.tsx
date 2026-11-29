import type { CopyLocale, LicensePlanCode, LicenseRegion } from "@aegis/core";
import type { ModalsCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { FeedbackDrawer } from "./FeedbackDrawer";
import { InstallDrawer } from "./InstallDrawer";
import { RedeemDrawer } from "./RedeemDrawer";
import { UnbindDrawer } from "./UnbindDrawer";
import { ZpayCheckoutDrawer } from "./ZpayCheckoutDrawer";

export interface AppModalsProps {
  readonly activeModal: "install" | "feedback" | "redeem" | "unbind" | LicensePlanCode;
  readonly beta: boolean;
  readonly modals: ModalsCopy | undefined;
  readonly locale: CopyLocale;
  readonly region: LicenseRegion;
  readonly device: ClientDevice;
  readonly initialOrderId: string;
  readonly initialCheckoutId: string;
  readonly onClose: () => void;
}

export function AppModals({
  activeModal,
  beta,
  modals,
  locale,
  region,
  device,
  initialOrderId,
  initialCheckoutId,
  onClose,
}: AppModalsProps) {
  if (activeModal === "install") {
    return modals ? <InstallDrawer open copy={modals} device={device} onClose={onClose} /> : null;
  }
  if (activeModal === "feedback") {
    return <FeedbackDrawer open locale={locale} onClose={onClose} />;
  }
  if (activeModal === "redeem") {
    return modals ? (
      <RedeemDrawer
        open
        copy={modals}
        locale={locale}
        initialOrderId={initialOrderId}
        initialCheckoutId={initialCheckoutId}
        defaultChannel={locale === "en-US" || initialCheckoutId.length > 0 ? "creem" : "zpay"}
        onClose={onClose}
      />
    ) : null;
  }
  if (activeModal === "unbind") {
    return !beta && modals ? (
      <UnbindDrawer open copy={modals} region={region} onClose={onClose} />
    ) : null;
  }
  if (!beta && locale === "zh-CN") {
    return <ZpayCheckoutDrawer open planCode={activeModal} onClose={onClose} />;
  }
  return null;
}
