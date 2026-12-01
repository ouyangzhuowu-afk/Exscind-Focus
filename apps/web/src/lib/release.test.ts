import { describe, expect, it } from "vitest";
import { apiBase } from "./unbind";
import {
  BETA_BACKUP_FALLBACK,
  BETA_ZIP_FALLBACK,
  CHROME_STORE_DEFAULT_URL,
  EDGE_STORE_DEFAULT_URL,
  betaBackupUrl,
  betaSha256,
  betaZipUrl,
  checkoutUrl,
  chromeStoreUrl,
  edgeStoreUrl,
  installUrl,
  isDownloadAddress,
  isPublicBeta,
  opensInstallGuide,
  supportEmail,
} from "./release";
import { matchRoute, resolveLocaleRoute } from "./routes";
import { PRERENDER_ROUTES } from "./prerenderRoutes";

const SHA = "a".repeat(64);
const WEB = "https://exscind.pages.dev";

describe("web release gate", () => {
  it("keeps install and privacy paths on build-time values", () => {
    expect(isPublicBeta(undefined)).toBe(false);
    expect(isPublicBeta("public_beta")).toBe(true);
    expect(installUrl(undefined)).toBe("#install");
    expect(installUrl("  ")).toBe("#install");
    expect(installUrl("https://exscind.pages.dev/#install")).toBe("https://exscind.pages.dev/#install");
    expect(matchRoute("/privacy")?.kind).toBe("legal");
    expect(matchRoute("/privacy/")?.kind).toBe("legal");
    expect(matchRoute("/")).toEqual({ kind: "home", locale: "zh-CN" });
    expect(matchRoute("/terms")?.kind).toBe("legal");
    expect(matchRoute("/terms/")?.kind).toBe("legal");
    expect(edgeStoreUrl(undefined)).toBe(EDGE_STORE_DEFAULT_URL);
    expect(edgeStoreUrl("http://insecure.example")).toBe(EDGE_STORE_DEFAULT_URL);
    expect(edgeStoreUrl("https://microsoftedge.microsoft.com/addons/detail/custom")).toBe(
      "https://microsoftedge.microsoft.com/addons/detail/custom",
    );
    expect(supportEmail(undefined)).toBeNull();
    expect(supportEmail("bad-email")).toBeNull();
    expect(supportEmail(" support@exscind.app ")).toBe("support@exscind.app");
    expect(apiBase(undefined)).toBeNull();
    expect(apiBase("https://aegis-api.example.workers.dev/")).toBe("https://aegis-api.example.workers.dev");
  });

  it("opens the install guide only for the public beta or ga on this site", () => {
    expect(opensInstallGuide(undefined, "#install", WEB)).toBe(false);
    expect(opensInstallGuide("public_beta", "#install", undefined)).toBe(true);
    expect(opensInstallGuide("public_beta", "  ", WEB)).toBe(true);
    expect(opensInstallGuide("public_beta", `${WEB}/#install`, `${WEB}/`)).toBe(true);
    expect(opensInstallGuide("ga", "#install", undefined)).toBe(true);
    expect(opensInstallGuide("ga", `${WEB}/#install`, `${WEB}/`)).toBe(true);
    expect(opensInstallGuide("ga", "https://chromewebstore.google.com/detail/exscind", WEB)).toBe(false);
    expect(opensInstallGuide("public_beta", "https://chromewebstore.google.com/detail/exscind", WEB)).toBe(false);
    expect(opensInstallGuide("public_beta", "https://microsoftedge.microsoft.com/addons/detail/exscind", WEB)).toBe(false);
    expect(opensInstallGuide("public_beta", "https://exscind.pages.dev.evil.example/#install", WEB)).toBe(false);
    expect(opensInstallGuide("public_beta", `${WEB}/#install`, undefined)).toBe(false);
  });

  it("falls back for blank beta downloads and hides a checksum that is not 64 hex characters", () => {
    expect(betaZipUrl(undefined)).toBe(BETA_ZIP_FALLBACK);
    expect(betaZipUrl("  ")).toBe(BETA_ZIP_FALLBACK);
    expect(betaBackupUrl(undefined)).toBe(BETA_BACKUP_FALLBACK);
    expect(betaSha256(undefined)).toBeNull();
    expect(betaSha256("not-a-hash")).toBeNull();
    expect(betaSha256(`  ${SHA.toUpperCase()}  `)).toBe(SHA);
    expect(isDownloadAddress(BETA_ZIP_FALLBACK)).toBe(true);
    expect(BETA_ZIP_FALLBACK).toBe("/downloads/exscind-v1.8.5.zip");
    expect(isDownloadAddress("https://exscind.pages.dev/downloads/exscind-v1.8.5.zip")).toBe(true);
    expect(isDownloadAddress("notaurl")).toBe(false);
    expect(isDownloadAddress("//evil.example/file.zip")).toBe(false);
    expect(matchRoute("/en/youtube")).toEqual({ kind: "platform", locale: "en-US", platform: "youtube" });
    expect(matchRoute("/en/x/")).toEqual({ kind: "platform", locale: "en-US", platform: "x" });
    expect(matchRoute("/en/reddit")).toEqual({ kind: "platform", locale: "en-US", platform: "reddit" });
    expect(matchRoute("/en/instagram/")).toEqual({ kind: "platform", locale: "en-US", platform: "instagram" });
    expect(matchRoute("/en/linkedin")).toEqual({ kind: "platform", locale: "en-US", platform: "linkedin" });
    expect(matchRoute("/en/tiktok/")).toEqual({ kind: "platform", locale: "en-US", platform: "tiktok" });
    expect(matchRoute("/en/privacy")).toEqual({ kind: "legal", locale: "en-US", legalKind: "privacy" });

    expect(chromeStoreUrl(undefined)).toBe(CHROME_STORE_DEFAULT_URL);
    expect(chromeStoreUrl("  ")).toBe(CHROME_STORE_DEFAULT_URL);
    expect(chromeStoreUrl("https://evil.example/store")).toBe(CHROME_STORE_DEFAULT_URL);
    expect(chromeStoreUrl("https://chromewebstore.google.com/detail/exscind/abcdef")).toBe(
      "https://chromewebstore.google.com/detail/exscind/abcdef",
    );

    expect(PRERENDER_ROUTES).toHaveLength(30);
    expect(matchRoute("/uninstall")?.kind).toBe("uninstall");
    expect(matchRoute("/en/uninstall/")?.kind).toBe("uninstall");
    expect(resolveLocaleRoute("/uninstall/", "en-US")).toBe("/en/uninstall/");
    expect(resolveLocaleRoute("/en/uninstall/", "zh-CN")).toBe("/uninstall/");
    expect(matchRoute("/bilibili")?.kind).toBe("platform");
    expect(matchRoute("/en/compare/unhook/")?.kind).toBe("compare");
    expect(matchRoute("/docs")?.kind).toBe("docs");
    expect(resolveLocaleRoute("/", "en-US")).toBe("/en/");
    expect(resolveLocaleRoute("/en/", "zh-CN")).toBe("/");
    expect(resolveLocaleRoute("/youtube/", "en-US")).toBe("/en/youtube/");
    expect(resolveLocaleRoute("/en/youtube/", "zh-CN")).toBe("/youtube/");
    expect(resolveLocaleRoute("/bilibili/", "en-US")).toBe("/en/");
    expect(resolveLocaleRoute("/en/reddit/", "zh-CN")).toBe("/");
    expect(resolveLocaleRoute("/docs/", "en-US")).toBe("/en/docs/");
  });

  it("returns valid https checkout URLs and rejects blank or non-https links", () => {
    expect(
      checkoutUrl("cn", "lifetime", {
        cnLifetime: "https://afdian.com/a/exscind",
      }),
    ).toBe("https://afdian.com/a/exscind");
    expect(
      checkoutUrl("global", "annual", {
        globalAnnual: "https://exscind.lemonsqueezy.com/checkout/buy/annual",
      }),
    ).toBe("https://exscind.lemonsqueezy.com/checkout/buy/annual");
    expect(checkoutUrl("cn", "annual", { cnAnnual: "   " })).toBeNull();
    expect(checkoutUrl("global", "lifetime", { globalLifetime: "http://insecure.example" })).toBeNull();
  });
});
