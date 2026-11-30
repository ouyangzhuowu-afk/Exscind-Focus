import type { CopyLocale } from "@aegis/core";
import type { EnSeoPlatform, SeoPlatformSlug } from "../lib/routes";
import type { SandboxSiteId } from "./types";

export interface SeoSurfaceRow {
  readonly zone: string;
  readonly disappears: string;
  readonly stays: string;
}

export interface SeoFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface SeoRelatedLink {
  readonly href: string;
  readonly label: string;
}

export interface PlatformSeoPageCopy {
  readonly locale: CopyLocale;
  readonly platform: SeoPlatformSlug;
  readonly sandboxSite?: SandboxSiteId | undefined;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly h1Lead: string;
  readonly h1Accent: string;
  readonly subtitle: string;
  readonly answerFirst: string;
  readonly badge: string;
  readonly previewBeforeItems?: readonly string[];
  readonly previewAfterItems?: readonly string[];
  readonly tableEyebrow: string;
  readonly tableHeading: string;
  readonly colZone: string;
  readonly colDisappears: string;
  readonly colStays: string;
  readonly surfaces: readonly SeoSurfaceRow[];
  readonly faqEyebrow: string;
  readonly faqHeading: string;
  readonly faqs: readonly SeoFaqItem[];
  readonly relatedLabel: string;
  readonly related: readonly SeoRelatedLink[];
}

export type EnSeoPageCopy = PlatformSeoPageCopy;

export const EN_SEO_PAGES: Record<EnSeoPlatform, PlatformSeoPageCopy> = {
  youtube: {
    locale: "en-US",
    platform: "youtube",
    sandboxSite: "youtube",
    slug: "/en/youtube/",
    title: "Hide YouTube Home Feed, Shorts & Sidebars — Exscind Focus",
    description:
      "Hide YouTube home recommendations, Shorts shelves, watch-page sidebars, and end-screen autoplay at document_start with zero flash. Keep search, subscriptions, playlists, and chapters.",
    eyebrow: "YouTube Focus Mode · Chrome & Edge",
    h1Lead: "Use YouTube for learning.",
    h1Accent: "Hide the rabbit hole.",
    subtitle:
      "Exscind Focus removes the home recommendation grid, Shorts shelves, watch-page related videos, and autoplay end screens the instant pages open—leaving Search, Subscriptions, Playlists, and video chapters intact.",
    answerFirst:
      "Exscind Focus hides YouTube's home feed, Shorts shelves, watch-page related sidebar, and end-screen autoplay at document_start (0ms before paint), automatically redirects /shorts/<id> to /watch?v=<id>, and keeps Search, Subscriptions, Playlists, chapters, and YouTube Studio intact with 100% local privacy.",
    badge: "YouTube + 9 more platforms · 100% local",
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on YouTube.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "Home",
        disappears: "Personalized video grid, filter chips, hover previews & Shorts shelves",
        stays: "Search bar, Subscriptions link, Watch Later & History",
      },
      {
        zone: "Shorts",
        disappears: "Vertical swipe feed, Shorts sidebar button & next/prev buttons",
        stays: "Automatic redirect to the standard clean watch player",
      },
      {
        zone: "Watch Page",
        disappears: "Right-rail related recommendations, end-screen cards & autoplay countdown",
        stays: "Player, speed/captions, timestamps, chapters & playlists",
      },
      {
        zone: "Search",
        disappears: "Shorts carousels, 'People also watched' rows & promo shelves",
        stays: "Exact matching video results, channels & search filters",
      },
      {
        zone: "Channels & Subs",
        disappears: "Trending/Explore grids and merch shelves",
        stays: "Subscribed creator uploads, playlists & course lists",
      },
    ],
    faqEyebrow: "YouTube Setup & Questions",
    faqHeading: "Common questions from YouTube learners.",
    faqs: [
      {
        question: "Why don't YouTube thumbnails flash for a split second on load?",
        answer:
          "Exscind Focus injects CSS at document_start before the browser paints the feed container, rather than deleting DOM cards after load—so recommendations never flicker onto screen.",
      },
      {
        question: "What happens if someone sends me a YouTube Shorts link?",
        answer:
          "Exscind Focus strips tracking parameters and redirects /shorts/<id> directly to /watch?v=<id> with normal scrubbing, playback speed, and zero vertical swipe queue.",
      },
      {
        question: "Will Playlists, Subscriptions, or YouTube Studio break?",
        answer:
          "No. Search results, /feed/subscriptions, /playlist?list=..., video chapters, and studio.youtube.com remain untouched.",
      },
      {
        question: "Is there a free plan if I only care about YouTube and X?",
        answer:
          "Yes. Install gets a 7-day no-card Pro trial across all 10 platforms, then Free keeps unlimited home-feed cleanup on any 2 platforms you pick forever.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/compare/unhook/", label: "Exscind Focus vs Unhook" },
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
      { href: "/en/tiktok/", label: "TikTok Web Focus Guard" },
    ],
  },
  x: {
    locale: "en-US",
    platform: "x",
    sandboxSite: "x",
    slug: "/en/x/",
    title: "Hide X For You Feed & Trending Sidebar — Exscind Focus",
    description:
      "Remove the algorithmic 'For You' timeline, Trending sidebar, and 'Who to follow' prompts on X (Twitter) while keeping Following, Bookmarks, Lists, and Search.",
    eyebrow: "X (Twitter) Clean Mode · Chrome & Edge",
    h1Lead: "Keep X Search & Following.",
    h1Accent: "Cut For You outrage.",
    subtitle:
      "Exscind Focus hides the algorithmic For You timeline, right-rail Trends, Explore bait, Grok/Premium nags, and 'More Tweets' under threads—while keeping your Following tab, Bookmarks, Lists, and direct search fast and quiet.",
    answerFirst:
      "Exscind Focus hides X's default For You timeline, right-rail Trends, 'Who to follow', Explore wall, and 'More Tweets' under threads on both x.com and twitter.com at document_start, while keeping Following, Bookmarks, Lists, DMs, and Search completely usable.",
    badge: "Works on x.com & twitter.com · 0 tracking",
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on X.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "Home Feed",
        disappears: "Default 'For You' algorithmic timeline & injected rage-bait",
        stays: "Chronological 'Following' tab & post composer",
      },
      {
        zone: "Right Sidebar",
        disappears: "'What's happening' Trends, 'Who to follow' & promoted cards",
        stays: "Top Search input box (clean and always reachable)",
      },
      {
        zone: "Tweet Threads",
        disappears: "'More Tweets' / 'Discover more' unrelated feed at thread bottom",
        stays: "Original post, author thread, direct replies & bookmark button",
      },
      {
        zone: "Search & Explore",
        disappears: "Explore trending wall & typeahead suggested topics",
        stays: "Exact /search results across Top, Latest, People & Media tabs",
      },
      {
        zone: "Navigation",
        disappears: "Explore tab entry, Grok & Premium upsell buttons",
        stays: "Home, Bookmarks, Lists, Messages & Profile",
      },
    ],
    faqEyebrow: "X Setup & Questions",
    faqHeading: "Common questions from X users.",
    faqs: [
      {
        question: "Can I still read people I follow in chronological order?",
        answer:
          "Yes. While the default 'For You' tab is hidden, clicking the Following tab immediately reveals your clean chronological Following timeline.",
      },
      {
        question: "Does Exscind Focus hide bookmarked posts or private Lists?",
        answer:
          "Never. Bookmarks (/i/bookmarks), Lists, direct post permalinks, and replies remain visible while promoted ads and Trending sidebars stay suppressed.",
      },
      {
        question: "Does it work on both x.com and legacy twitter.com redirects?",
        answer:
          "Yes. Exscind Focus registers rules on both x.com and twitter.com hosts so redirects and bookmarks behave consistently.",
      },
      {
        question: "Can I add a Focus Lock so I don't pause cleanup late at night?",
        answer:
          "Yes. Start a 25/45/60-min Focus Lock from the toolbar popup (or set daily schedules in Pro). Unlocking early asks for an honest typed reflection and a 60s wait.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/compare/news-feed-eradicator/", label: "vs News Feed Eradicator" },
      { href: "/en/youtube/", label: "YouTube Distraction Blocker" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
      { href: "/en/linkedin/", label: "LinkedIn Clean Feed" },
    ],
  },
  reddit: {
    locale: "en-US",
    platform: "reddit",
    sandboxSite: "reddit",
    slug: "/en/reddit/",
    title: "Hide Reddit Home Feed, Popular & Promoted Posts — Exscind Focus",
    description:
      "Turn Reddit back into a focused search and community archive. Hide Home, r/popular, r/all, right-rail recommendations, and promoted posts at document_start.",
    eyebrow: "Reddit Clean Archive · Chrome & Edge",
    h1Lead: "Search Reddit answers.",
    h1Accent: "Skip r/popular.",
    subtitle:
      "Exscind Focus suppresses Reddit's Home feed, r/popular, r/all, related-communities sidebars, and promoted ad posts at load time—leaving Search, specific subreddit discussions, comments, and post threads completely usable.",
    answerFirst:
      "Exscind Focus hides Reddit's algorithmic Home feed, r/popular, r/all, promoted posts, and right-rail recommended communities across www, old, and sh.reddit.com at document_start, while keeping Search, joined subreddits, and Google-linked comment threads fully readable.",
    badge: "Works on www, old & sh.reddit.com · 100% local",
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on Reddit.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "Home / Popular / All",
        disappears: "Main shreddit feed on /, /r/popular & /r/all, highlight carousels & ads",
        stays: "Top Search box, Primary nav & your joined communities drawer",
      },
      {
        zone: "Post Threads",
        disappears: "Right-rail 'More posts you might like', ad posts & bottom feed bait",
        stays: "Full post content, code blocks & nested comment trees",
      },
      {
        zone: "Specific Subreddits",
        disappears: "Promoted posts, related communities rail & highlight carousels",
        stays: "Deliberate /r/<subreddit> post listings when you visit directly",
      },
      {
        zone: "Search",
        disappears: "Trending search terms, search right rail & promoted cards",
        stays: "Direct keyword search results across Reddit",
      },
      {
        zone: "Navigation",
        disappears: "Sidebar shortcuts to Popular, All & Explore",
        stays: "Your joined subreddit links & Create Post composer",
      },
    ],
    faqEyebrow: "Reddit Setup & Questions",
    faqHeading: "Common questions from Reddit readers.",
    faqs: [
      {
        question: "If I Google an issue and click a Reddit thread, will comments be hidden?",
        answer:
          "No. Post permalinks (/r/.../comments/...) keep the full post and comment tree intact while stripping only the right-rail distractions and promoted cards.",
      },
      {
        question: "Can I still browse a specific technical subreddit like r/rust?",
        answer:
          "Yes. Exscind Focus hides r/popular, r/all, and the algorithmic homepage, while deliberate visits to /r/<subname> keep community posts accessible without ad clutter.",
      },
      {
        question: "Does Exscind Focus work across New Reddit and old.reddit.com?",
        answer:
          "Yes. Rules target shreddit-* custom elements, data-testid selectors, and old.reddit.com frontpage tables consistently.",
      },
      {
        question: "Does Exscind Focus read my Reddit account or send browsing history?",
        answer:
          "Never. Rules run locally inside your desktop browser with zero account login, zero analytics, and zero uploaded URLs.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/compare/website-blockers/", label: "Exscind Focus vs Website Blockers" },
      { href: "/en/youtube/", label: "YouTube Distraction Blocker" },
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
      { href: "/en/docs/", label: "Full Rule Architecture Docs" },
    ],
  },
  instagram: {
    locale: "en-US",
    platform: "instagram",
    slug: "/en/instagram/",
    title: "Hide Instagram Home Feed, Stories & Reels on Desktop — Exscind Focus",
    description:
      "Clean Instagram Web on desktop without losing Direct messages or creator profiles. Hide Home articles, Stories bar, Explore grid, and Reels feed at document_start.",
    eyebrow: "Instagram Web Clean Mode · Chrome & Edge",
    h1Lead: "Keep Instagram DMs & Profiles.",
    h1Accent: "Hide Reels & Explore.",
    subtitle:
      "Exscind Focus removes the Instagram Web home feed, Stories tray, Suggested for you rail, Explore grid, and Reels discovery hub before paint—leaving Direct messages, Search, notifications, and specific creator grids intact.",
    answerFirst:
      "Exscind Focus hides Instagram Web's home feed, Stories tray, Explore grid, Reels swipe hall, and 'Suggested for you' cards at document_start while muting background media. Direct Messages (/direct/*), Search, notifications, single posts, and profile grids remain fully accessible.",
    badge: "Works on instagram.com desktop · Media silenced",
    previewBeforeItems: [
      "Home algorithmic feed articles & Stories tray",
      "Explore grid (/explore/) & Suggested accounts rail",
      "Reels swipe hall (/reels/) & next/prev reel arrows",
      "Get the app dialogs & Suggested search prompts",
    ],
    previewAfterItems: [
      "Direct Messages (/direct/inbox/) & client/friend chats",
      "Clean Search input bar & notifications (/accounts/activity/)",
      "Direct creator profile pages (/<username>/) & single posts (/p/*)",
      "Single Reel links (/reel/<id>) stay playable with wheel-skip lock",
    ],
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on Instagram Web.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "Home (/)",
        disappears: "Home feed articles, Stories tray & Suggested for you sidebar",
        stays: "Primary left navigation, Search input & Direct messages link",
      },
      {
        zone: "Reels (/reels/)",
        disappears: "Reels vertical swipe feed, Next/Previous reel buttons & nav badge",
        stays: "Direct single Reel links (/reel/...) with scroll-switch lock",
      },
      {
        zone: "Explore (/explore/)",
        disappears: "Explore discovery grid & trending search suggestions",
        stays: "Direct Search input, Direct messages & navigation",
      },
      {
        zone: "Profiles & Posts",
        disappears: "Suggested for you, Suggested accounts & Get the app popup",
        stays: "Creator posts, captions, comments & Direct messages",
      },
      {
        zone: "Navigation & Search",
        disappears: "Explore/Reels nav shortcuts & suggested search placeholders",
        stays: "Home portal card, Search bar, DMs & profile access",
      },
    ],
    faqEyebrow: "Instagram Web Setup & Questions",
    faqHeading: "Common questions from Instagram Web users.",
    faqs: [
      {
        question: "Can I still answer Direct Messages on desktop without seeing the home feed?",
        answer:
          "Yes. Opening instagram.com hides the home feed and Stories immediately, leaving the left nav and /direct/inbox/ completely accessible.",
      },
      {
        question: "What happens when someone shares a direct Reel link with me?",
        answer:
          "A single /reel/<shortcode> link still plays normally with comments, while Exscind Focus's scroll-switch lock prevents mouse wheels or arrow keys from pulling you into a Reels binge.",
      },
      {
        question: "Does Exscind Focus work without brittle obfuscated CSS class names?",
        answer:
          "Yes. Instagram rules rely on stable ARIA landmarks, roles, and route patterns rather than fragile generated hash classes, and never collect cookies or login tokens.",
      },
      {
        question: "Can I include Instagram in the 2-site Free plan?",
        answer:
          "Yes. Every install includes a 7-day no-card Pro trial across all 10 platforms, and afterward Free lets you pick any 2 platforms—including Instagram—for unlimited home-feed cleanup.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/tiktok/", label: "TikTok Web Focus Guard" },
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
      { href: "/en/compare/news-feed-eradicator/", label: "vs News Feed Eradicator" },
    ],
  },
  linkedin: {
    locale: "en-US",
    platform: "linkedin",
    slug: "/en/linkedin/",
    title: "Hide LinkedIn Feed & News While Keeping Jobs & Messages — Exscind Focus",
    description:
      "Remove LinkedIn's algorithmic home feed, LinkedIn News, Games, and People Also Viewed sidebars at document_start while keeping Jobs, Messaging, Search, and Profiles intact.",
    eyebrow: "LinkedIn Professional Mode · Chrome & Edge",
    h1Lead: "Keep LinkedIn Jobs & Messaging.",
    h1Accent: "Cut the cringe feed.",
    subtitle:
      "Exscind Focus hides LinkedIn's home feed, LinkedIn News sidebar, Games prompts, and Premium upsells on load—so you can search candidates, check /jobs/, and reply in /messaging/ without scrolling engagement bait.",
    answerFirst:
      "Exscind Focus hides LinkedIn's home feed (/feed/), LinkedIn News sidebar, Games entries, Premium upsells, and promoted banners at document_start while preserving Search, Jobs (/jobs/*), Messaging (/messaging/*), My Network, company pages, and individual post permalinks (/feed/update/*).",
    badge: "Works on linkedin.com · Jobs & DMs protected",
    previewBeforeItems: [
      "Main home feed updates (/ & /feed/) & follow prompts",
      "Right-rail LinkedIn News & ad banners",
      "Jobs page Premium upsell cards & promoted job banners",
      "Top nav Games entry, notification badges & Premium upsell links",
    ],
    previewAfterItems: [
      "Global Search bar, filters & candidate/company search results",
      "LinkedIn Jobs (/jobs/) search lists, job descriptions & apply flow",
      "Messaging (/messaging/) & My Network invitations",
      "Individual shared posts (/feed/update/*) & full /in/ profiles",
    ],
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on LinkedIn.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "Home (/feed/)",
        disappears: "Algorithmic feed posts, LinkedIn News & Add to your feed modules",
        stays: "Global Search bar, Messaging, Jobs & My Network navigation",
      },
      {
        zone: "Jobs (/jobs/*)",
        disappears: "Premium upsell cards & promoted job banners",
        stays: "Job search results list, full job details & application buttons",
      },
      {
        zone: "Search (/search/*)",
        disappears: "Promoted search cards, trending suggestions & ad banners",
        stays: "Search results container & People/Jobs/Companies filters",
      },
      {
        zone: "Profiles & Posts",
        disappears: "People Also Viewed / browsemap cards, News & sidebar ads",
        stays: "Profile top card (/in/*), company pages & /feed/update/* permalinks",
      },
      {
        zone: "Navigation",
        disappears: "Games link, Premium upsell link & red notification badge dots",
        stays: "Search, Messaging, Jobs & My Network",
      },
    ],
    faqEyebrow: "LinkedIn Setup & Questions",
    faqHeading: "Common questions from LinkedIn professionals.",
    faqs: [
      {
        question: "Will hiding /feed/ accidentally break direct links to a shared post?",
        answer:
          "No. Exscind Focus's route classifier matches /^\\/(?:feed\\/?)?$/ strictly for the home feed and explicitly preserves /feed/update/* permalink posts.",
      },
      {
        question: "Are LinkedIn Recruiter, Jobs search, and Messaging affected?",
        answer:
          "Jobs (/jobs/*), Search (/search/*), and Messaging (/messaging/*) stay completely functional; only distracting news modules, Games, and Premium upsell banners are hidden.",
      },
      {
        question: "Can I pair LinkedIn cleanup with a task goal while job hunting?",
        answer:
          "Yes. Exscind Focus's Intent Guard lets you enter a goal like 'Backend engineer job applications' and nudges or blocks you if you drift onto unrelated entertainment tabs.",
      },
      {
        question: "Does Exscind Focus inspect my LinkedIn messages or profile data?",
        answer:
          "Never. Rules are declarative CSS hide lists executed locally inside your browser with zero account reading and zero telemetry.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
      { href: "/en/compare/website-blockers/", label: "Exscind Focus vs Website Blockers" },
    ],
  },
  tiktok: {
    locale: "en-US",
    platform: "tiktok",
    slug: "/en/tiktok/",
    title: "Hide TikTok For You Feed & Disable Scroll-Switching on Web — Exscind Focus",
    description:
      "Stop endless TikTok Web scrolling without blocking creator profiles or search. Hide For You, Explore, and Live hubs, mute lobby audio, and lock wheel/arrow video switching.",
    eyebrow: "TikTok Web Focus Guard · Chrome & Edge",
    h1Lead: "Stop TikTok autoplay loops.",
    h1Accent: "Keep Search & Following.",
    subtitle:
      "Exscind Focus hides TikTok Web's For You, Explore, and Live discovery feeds at document_start, silences hidden lobby video audio, and locks wheel and arrow-key video skipping on single videos and Following—while keeping comments scrollable.",
    answerFirst:
      "Exscind Focus hides TikTok Web's For You, Explore, and Live halls at document_start, silences background media on hidden home tabs, and locks mouse-wheel and Up/Down arrow video switching on /@*/video/*, Following, Friends, and live rooms—while preserving Search, creator profile grids, and comment scrolling.",
    badge: "Works on tiktok.com · Scroll-lock & media silence",
    previewBeforeItems: [
      "For You (/foryou), Explore (/explore) & Live (/live) recommendation streams",
      "Mouse-wheel & arrow-key next-video switching on watch pages",
      "Watch-page related video lists & Next/Prev video arrows",
      "Search hot lists, 'Guess you like', ad cards & Get App promos",
    ],
    previewAfterItems: [
      "Top Search bar, tab filters & clean search result grids",
      "Single video player, captions & independently scrollable comments",
      "Following, Friends & creator profile post grids (/@<user>)",
      "TikTok Studio (/tiktokstudio/*) & single live room chat",
    ],
    tableEyebrow: "Precision Surface Map",
    tableHeading: "What disappears vs. what stays on TikTok Web.",
    colZone: "Surface",
    colDisappears: "Hidden at document_start",
    colStays: "Preserved intact",
    surfaces: [
      {
        zone: "For You / Explore / Live",
        disappears: "Full-screen recommendation feed, Explore grid, Live hall & background audio",
        stays: "Search bar, Following, Friends & Profile navigation",
      },
      {
        zone: "Video Pages (/@*/video/*)",
        disappears: "Related video lists, next-video arrows & wheel/arrow-key switching",
        stays: "Main video player, description & scrollable comments panel",
      },
      {
        zone: "Search (/search/*)",
        disappears: "Hot search boards, suggested queries, ad cards & side recommendations",
        stays: "Direct keyword search results & category tabs",
      },
      {
        zone: "Following & Profiles",
        disappears: "Explore grids, live square feeds & wheel/arrow switching on Following/Friends",
        stays: "Creator profile grid (/@*), TikTok Studio & live room chat",
      },
      {
        zone: "Navigation",
        disappears: "For You, Explore, Live & Get App promo buttons",
        stays: "Search, Following, Friends & Profile",
      },
    ],
    faqEyebrow: "TikTok Web Setup & Questions",
    faqHeading: "Common questions from TikTok Web users.",
    faqs: [
      {
        question: "Can I still scroll through comments when wheel-switching is locked?",
        answer:
          "Yes. Exscind Focus detects scrollable comment and live-chat containers so you can scroll comments freely without accidentally flipping to the next video—even at the top or bottom edge.",
      },
      {
        question: "Does hidden For You video audio keep playing in the background?",
        answer:
          "No. Exscind Focus runs media silencing on hidden TikTok home/explore/live lobbies so background audio never leaks behind the clean portal card.",
      },
      {
        question: "If I want to see more videos from one creator, how do I pick one?",
        answer:
          "Click the creator's profile link (/@username) to open their profile grid cleanly and choose specific videos intentionally.",
      },
      {
        question: "How does Exscind Focus handle Shorts and Reels on other platforms?",
        answer:
          "Exscind Focus uses the same binge-guard approach across platforms: YouTube Shorts redirect to normal /watch?v= players, while TikTok, Instagram Reels, and Douyin lock scroll-switching.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/instagram/", label: "Instagram Clean Web Guide" },
      { href: "/en/youtube/", label: "YouTube Shorts & Feed Blocker" },
      { href: "/en/docs/", label: "Docs & Focus Lock Guide" },
    ],
  },
};
