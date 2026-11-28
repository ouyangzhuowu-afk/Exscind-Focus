import type { CopyLocale, LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";

export interface FeedCardCopy {
  readonly title: string;
  readonly meta: string;
  readonly badge: string;
}

export interface SandboxItemCopy {
  readonly title: string;
  readonly author: string;
  readonly meta: string;
  readonly tag: string;
}

export interface SandboxNavItemCopy {
  readonly id: string;
  readonly label: string;
  readonly count: string;
  readonly items: readonly [SandboxItemCopy, SandboxItemCopy, SandboxItemCopy];
}

export interface SandboxCreatorCopy {
  readonly handle: string;
  readonly name: string;
  readonly note: string;
}

export interface SiteMetaCopy {
  readonly tab: string;
  readonly search: string;
}

export interface SiteCopy extends SiteMetaCopy {
  readonly subsTitle: string;
  readonly navItems: readonly [
    SandboxNavItemCopy,
    SandboxNavItemCopy,
    SandboxNavItemCopy,
    SandboxNavItemCopy,
  ];
  readonly creatorsTitle: string;
  readonly creators: readonly [SandboxCreatorCopy, SandboxCreatorCopy, SandboxCreatorCopy];
  readonly mutedEntries?: readonly string[];
  readonly bookmarks: string;
  readonly cards: readonly [
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
  ];
  readonly trendingTitle: string;
  readonly trending: readonly [string, string, string, string, string];
  readonly notices: string;
  readonly shieldSummary: string;
}

export type SandboxSiteId = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu" | "douyin";

export type ExtraSitesCopy = Partial<Record<SandboxSiteId, SiteCopy>>;

export interface FaqItemCopy {
  readonly question: string;
  readonly answer: string;
}

export interface LegalSectionCopy {
  readonly heading: string;
  readonly body: string;
}

export interface LandingCopy {
  readonly meta: {
    readonly homeTitle: string;
    readonly homeDescription: string;
    readonly privacyTitle: string;
    readonly privacyDescription: string;
    readonly termsTitle: string;
    readonly termsDescription: string;
  };
  readonly beta: {
    readonly label: string;
  };
  readonly nav: {
    readonly sandbox: string;
    readonly method: string;
    readonly privacy: string;
    readonly pricing: string;
    readonly faq: string;
    readonly install: string;
    readonly installEdge: string;
    readonly installChrome: string;
    readonly installMobile: string;
    readonly langGroup: string;
    readonly menuOpen: string;
    readonly menuClose: string;
    readonly feedback: string;
  };
  readonly hero: {
    readonly edgeLiveBadge: string;
    readonly titleLead: string;
    readonly titleAccent: string;
    readonly subtitle: string;
    readonly installEdge: string;
    readonly installChrome: string;
    readonly installMobile: string;
    readonly focus: string;
    readonly trustLine: string;
  };
  readonly sandbox: {
    readonly label: string;
    readonly sitesLabel: string;
    readonly exposed: string;
    readonly active: string;
    readonly toggle: string;
    readonly calm: string;
    readonly sanctuaryBadge: string;
    readonly dragLabel: string;
    readonly dragHint: string;
    readonly searchShortcut: string;
    readonly searchFeedback: (query: string) => string;
    readonly quickJumpFeedback: (target: string) => string;
    readonly homeNav: string;
    readonly backToHome: string;
    readonly chronologicalBadge: string;
    readonly douyinScrollLocked: string;
    readonly searchResultsTitle: (query: string) => string;
    readonly standbyLabel: string;
    readonly activeLabel: string;
    readonly hiddenEntriesLabel: string;
    readonly mobileKeptStrip: string;
    readonly scenesStrip: readonly [string, string, string, string, string];
    readonly trapsOff: (count: number) => string;
    readonly trapsOn: (count: number) => string;
    readonly defaultSite: SandboxSiteId;
    readonly siteOrder: readonly SandboxSiteId[];
    readonly featured: SiteCopy;
    readonly bilibili: SiteMetaCopy;
    readonly youtube: SiteMetaCopy;
    readonly zhihu: SiteMetaCopy;
    readonly x: SiteMetaCopy;
    readonly xiaohongshu: SiteMetaCopy;
    readonly douyin: SiteMetaCopy;
  };
  readonly focus: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly points: readonly [string, string, string];
    readonly sheetTitle: string;
    readonly sheetNote: string;
    readonly dayEssay: (count: number) => string;
    readonly wordCount: (effective: number, required: number) => string;
    readonly pasteBlocked: string;
    readonly duplicateHint: string;
    readonly enterCooldown: string;
    readonly emergencyPass: (remaining: number) => string;
    readonly focusPaused: string;
    readonly backToFocus: string;
    readonly filtered: string;
    readonly preview: string;
    readonly previewDone: string;
    readonly restart: string;
  };
  readonly privacy: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly allowed: string;
    readonly forbidden: string;
    readonly allowedRows: readonly string[];
    readonly forbiddenRows: readonly string[];
    readonly rulesTitle: string;
    readonly rulesBody: string;
    readonly fullPolicyCta: string;
  };
  readonly pricing: {
    readonly eyebrow: string;
    readonly title: string;
    readonly betaLead: string;
    readonly betaPaidCta: string;
    readonly unavailablePaidCta: string;
    readonly cnComingSoonLead: string;
    readonly regionLabel: string;
    readonly cn: string;
    readonly global: string;
    readonly forever: string;
    readonly freeName: string;
    readonly freeCta: string;
    readonly freeFeatures: readonly string[];
    readonly subName: string;
    readonly subBadge: string;
    readonly billingAnnual: string;
    readonly billingQuarterly: string;
    readonly annualName: string;
    readonly quarterlyNote: string;
    readonly annualCta: string;
    readonly quarterlyCta: string;
    readonly subFeatures: readonly string[];
    readonly proName: string;
    readonly proBadge: string;
    readonly early: string;
    readonly regular: string;
    readonly devices: string;
    readonly proAnchor: string;
    readonly buyoutNote: string;
    readonly proCta: string;
    readonly buyoutFeatures: readonly string[];
  };
  readonly faq: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly openInstall: string;
    readonly openFullDoc: string;
    readonly openFeedback: string;
    readonly items: readonly FaqItemCopy[];
  };
  readonly footer: {
    readonly privacy: string;
    readonly terms: string;
    readonly unbind: string;
    readonly redeem: string;
    readonly github: string;
    readonly contact: string;
    readonly disclaimer: string;
  };
}

export interface ModalsCopy {
  readonly legal: {
    readonly backHome: string;
    readonly privacyHeading: string;
    readonly privacyLead: string;
    readonly privacyUpdated: string;
    readonly privacySections: readonly LegalSectionCopy[];
  };
  readonly terms: {
    readonly title: string;
    readonly close: string;
    readonly backdrop: string;
    readonly updated: string;
    readonly sections: readonly LegalSectionCopy[];
    readonly supportLabel: string;
    readonly supportFallback: string;
  };
  readonly installGuide: {
    readonly title: string;
    readonly lead: string;
    readonly edgeStoreBadge: string;
    readonly edgeStoreTitle: string;
    readonly edgeStoreBody: string;
    readonly edgeStoreCta: string;
    readonly manualSectionLabel: string;
    readonly close: string;
    readonly backdrop: string;
    readonly steps: readonly [
      { readonly index: string; readonly title: string; readonly body: string },
      { readonly index: string; readonly title: string; readonly body: string },
      { readonly index: string; readonly title: string; readonly body: string },
    ];
    readonly copyChrome: string;
    readonly copyEdge: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly download: string;
    readonly downloadHint: string;
    readonly backup: string;
    readonly shaLabel: string;
    readonly copySha: string;
    readonly unavailable: string;
    readonly pricingBetaNotice: string;
    readonly mobileTitle: string;
    readonly mobileBody: string;
    readonly copySiteUrl: string;
    readonly copiedSiteUrl: string;
    readonly currentBrowser: string;
  };
  readonly unbind: {
    readonly title: string;
    readonly policy: string;
    readonly licenseKey: string;
    readonly region: string;
    readonly deviceId: string;
    readonly cn: string;
    readonly global: string;
    readonly submit: string;
    readonly close: string;
    readonly backdrop: string;
    readonly offlineNote: string;
    readonly offlineResult: string;
    readonly incomplete: string;
    readonly ok: (remaining: number) => string;
    readonly unavailable: string;
    readonly rejected: Record<LicenseUnbindErrorCode, string>;
  };
  readonly redeem: {
    readonly title: string;
    readonly mbdTab: string;
    readonly creemTab: string;
    readonly lead: string;
    readonly creemLead: string;
    readonly orderIdLabel: string;
    readonly orderIdPlaceholder: string;
    readonly checkoutIdLabel: string;
    readonly checkoutIdPlaceholder: string;
    readonly submit: string;
    readonly creemSubmit: string;
    readonly submitting: string;
    readonly close: string;
    readonly backdrop: string;
    readonly offlineNote: string;
    readonly offlineResult: string;
    readonly invalidOrderId: string;
    readonly invalidCheckoutId: string;
    readonly unavailable: string;
    readonly successHeading: string;
    readonly idempotentHeading: string;
    readonly copyKey: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly activateSteps: readonly [string, string, string];
    readonly creemActivateSteps: readonly [string, string, string];
    readonly rejected: Record<
      | "PAYLOAD_REJECTED"
      | "BILLING_NOT_ACTIVE"
      | "REDEEM_NOT_CONFIGURED"
      | "UPSTREAM_UNAVAILABLE"
      | "ORDER_NOT_FOUND"
      | "ORDER_NOT_PAID"
      | "ORDER_MISMATCH"
      | "OUT_OF_STOCK"
      | "LICENSE_REVOKED",
      string
    >;
  };
}

export const priceTable = {
  cn: {
    free: "¥0",
    quarterly: "¥19.9/季",
    annual: "¥59/年",
    early: "¥99",
    regular: "¥149",
    perDay: "¥0.16",
  },
  global: {
    free: "$0",
    quarterly: "$9.9/qtr",
    annual: "$24/yr",
    early: "$39",
    regular: "$59",
    perDay: "$0.07",
  },
} as const satisfies Record<
  LicenseRegion,
  {
    readonly free: string;
    readonly quarterly: string;
    readonly annual: string;
    readonly early: string;
    readonly regular: string;
    readonly perDay: string;
  }
>;

export interface PriceColumn {
  readonly free: string;
  readonly quarterly: string;
  readonly annual: string;
  readonly early: string;
  readonly regular: string;
  readonly perDay: string;
  readonly annualNote: string;
}

export function pricesFor(region: LicenseRegion, locale: CopyLocale = "zh-CN"): PriceColumn {
  switch (region) {
    case "cn":
      return locale === "en-US"
        ? {
            ...priceTable.cn,
            quarterly: "¥19.9/qtr",
            annual: "¥59/yr",
            annualNote: "~¥4.9/mo · 3 devices · save 26% vs quarterly",
          }
        : {
            ...priceTable.cn,
            annualNote: "约 ¥4.9/月 · 3 台设备 · 较季卡省 26%",
          };
    case "global":
      return locale === "en-US"
        ? {
            ...priceTable.global,
            annualNote: "~$2.00/mo · 3 devices · save 39% vs quarterly",
          }
        : {
            ...priceTable.global,
            annualNote: "约 $2.0/月 · 3 台设备 · 较季卡省 39%",
          };
    default: {
      const unexpected: never = region;
      throw new Error(`Unknown region: ${String(unexpected)}`);
    }
  }
}

export const REPO_URL = "https://github.com/ouyangzhuowu-afk/Exscind";
export const SUPPORT_EMAIL = "support@exscind.app";
