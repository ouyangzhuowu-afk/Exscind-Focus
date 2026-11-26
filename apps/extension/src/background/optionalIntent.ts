import { PRESET_SITE_HOSTS } from "../shared/hosts";

export const OPTIONAL_INTENT_SCRIPT_ID = "exscind-optional-intent";

const OPTIONAL_ORIGINS = ["http://*/*", "https://*/*"] as const;

export interface OptionalIntentScript {
  id: string;
  matches: readonly string[];
  excludeMatches: readonly string[];
  js: readonly string[];
  runAt: "document_start";
  allFrames: false;
  persistAcrossSessions: true;
}

export interface OptionalIntentApi {
  contains(origins: readonly string[]): Promise<boolean>;
  unregister(ids: readonly string[]): Promise<void>;
  register(script: OptionalIntentScript): Promise<void>;
}

/**
 * Non-five-site L1 uses the optional host permission the privacy panel already requests.
 * This does not call permissions.request and does not add a new prompt.
 */
export async function syncOptionalIntent(api: OptionalIntentApi, enabled: boolean): Promise<void> {
  await api.unregister([OPTIONAL_INTENT_SCRIPT_ID]).catch(() => undefined);
  if (!enabled) return;
  const granted = await api.contains(OPTIONAL_ORIGINS);
  if (!granted) return;
  await api.register({
    id: OPTIONAL_INTENT_SCRIPT_ID,
    matches: OPTIONAL_ORIGINS,
    excludeMatches: PRESET_SITE_HOSTS,
    js: ["intent-host.js"],
    runAt: "document_start",
    allFrames: false,
    persistAcrossSessions: true,
  });
}

export async function syncOptionalIntentFromChrome(enabled: boolean): Promise<void> {
  const root = globalThis as { chrome?: typeof chrome };
  const browser = root.chrome;
  if (!browser?.permissions?.contains || !browser.scripting?.registerContentScripts) return;
  if (!browser.scripting.unregisterContentScripts) return;
  try {
    await syncOptionalIntent(
      {
        contains(origins) {
          return new Promise((resolve) => {
            browser.permissions.contains({ origins: [...origins] }, (granted) => {
              resolve(granted === true);
            });
          });
        },
        unregister(ids) {
          return browser.scripting.unregisterContentScripts({ ids: [...ids] });
        },
        register(script) {
          return browser.scripting.registerContentScripts([
            {
              id: script.id,
              matches: [...script.matches],
              excludeMatches: [...script.excludeMatches],
              js: [...script.js],
              runAt: script.runAt,
              allFrames: script.allFrames,
              persistAcrossSessions: script.persistAcrossSessions,
            },
          ]);
        },
      },
      enabled,
    );
  } catch {
    return;
  }
}
