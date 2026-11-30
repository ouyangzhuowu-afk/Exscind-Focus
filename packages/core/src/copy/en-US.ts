import type { CopyCatalog } from "./catalog";

export const enUS = {
  locale: "en-US",
  productName: "Exscind Focus",
  deviation: {
    body: (goal: string) =>
      `This page sits loosely against “${goal}”. Close it and return to what you were doing?`,
    primary: "Back to what I was doing",
    secondary: "Related to the task — allow this site for 15 minutes",
    dismiss: "End this intent session",
  },
  unlock: {
    midnightTitle: (time: string) =>
      `It's ${time}. Late nights make impulse scrolling hard to resist.`,
    midnightEssay:
      "If you really need to lift the guard, explain why to tomorrow-morning you in 50 characters.",
    dayEssay: (count) =>
      `If you really need to lift the guard, explain why to yourself in ${count} characters.`,
    duplicateHint:
      "A lot of this repeats. Add the specific reason you need to unlock.",
    offlinePassDisabled:
      "Pass balance can't be verified while offline. Reconnect, or use a regular unlock.",
    focusPaused:
      "The window lost focus, so the timer is paused. Return to this page to continue.",
    backToFocus: "Back to focus",
    confirmRelease: "Confirm a 10-minute unlock",
    enterCooldown: "Start the 60-second pause",
    pasteBlocked: "Paste is off. Type the reason yourself.",
    emergencyPass: (remaining: number) =>
      `Need to step out? Use an emergency pass for 10 minutes (${remaining} left this month).`,
    nightBadge: "Night protection",
    tamperBadge: "Protection active · Extensions page",
    wordCount: (effective: number, required: number) =>
      `${effective} / ${required}`,
    guardActive: "Focus protection is on",
    temporaryUnlock: "Temporary unlock",
  },
  intent: {
    goalPlaceholder: "What are you finishing? (e.g. Write report)",
    freeQuota: (remaining: number) =>
      `${remaining} free focus check-in${remaining === 1 ? "" : "s"} left today (45 min max)`,
  },
  ledger: {
    title: "Focus history",
  },
  onboarding: {
    incognitoClosed: "Incognito bypass is closed",
    incognitoAllow: "Open the extension details and allow incognito",
    tonightLock: "Turn the focus lock on tonight at 23:00 (you can change this)",
  },
  pause: {
    pausePage: "Pause this page for 15 minutes",
    anonymousFeedback: "Send an anonymous note so this rule can be fixed",
    confirm: "Confirm pause",
  },
} as const satisfies CopyCatalog;
