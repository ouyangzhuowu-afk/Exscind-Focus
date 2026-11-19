import type { FocusLockState } from "@aegis/core";
import { presetSiteOrder } from "@aegis/rules";
import type { ThemeId } from "@aegis/tokens";

export interface ExtensionShell {
  theme: ThemeId;
  lock: FocusLockState | null;
  sites: typeof presetSiteOrder;
}
