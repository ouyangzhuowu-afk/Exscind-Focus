import type { EnSeoPlatform } from "../lib/release";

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

export interface EnSeoPageCopy {
  readonly platform: EnSeoPlatform;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly h1Lead: string;
  readonly h1Accent: string;
  readonly subtitle: string;
  readonly badge: string;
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

export const EN_SEO_PAGES: Record<EnSeoPlatform, EnSeoPageCopy> = {
  youtube: {
    platform: "youtube",
    slug: "/en/youtube/",
    title: "Hide YouTube Home Feed, Shorts & Sidebars — Exscind",
    description:
      "Hide YouTube home recommendations, Shorts shelves, watch-page sidebars, and end-screen autoplay at document_start with zero flash. Keep search, subscriptions, playlists, and chapters.",
    eyebrow: "YouTube Focus Mode · Edge & Chrome",
    h1Lead: "Use YouTube for learning.",
    h1Accent: "Hide the rabbit hole.",
    subtitle:
      "Exscind removes the home recommendation grid, Shorts shelves, watch-page related videos, and autoplay end screens the instant pages open—leaving Search, Subscriptions, Playlists, and video chapters intact.",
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
          "Exscind injects CSS at document_start before the browser paints the feed container, rather than deleting DOM cards after load—so recommendations never flicker onto screen.",
      },
      {
        question: "What happens if someone sends me a YouTube Shorts link?",
        answer:
          "Exscind strips tracking parameters and redirects /shorts/<id> directly to /watch?v=<id> with normal scrubbing, playback speed, and zero vertical swipe queue.",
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
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
    ],
  },
  x: {
    platform: "x",
    slug: "/en/x/",
    title: "Hide X For You Feed & Trending Sidebar — Exscind",
    description:
      "Remove the algorithmic 'For You' timeline, Trending sidebar, and 'Who to follow' prompts on X (Twitter) while keeping Following, Bookmarks, Lists, and Search.",
    eyebrow: "X (Twitter) Clean Mode · Edge & Chrome",
    h1Lead: "Keep X Search & Following.",
    h1Accent: "Cut For You outrage.",
    subtitle:
      "Exscind hides the algorithmic For You timeline, right-rail Trends, Explore bait, Grok/Premium nags, and 'More Tweets' under threads—while keeping your Following tab, Bookmarks, Lists, and direct search fast and quiet.",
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
        question: "Does Exscind hide bookmarked posts or private Lists?",
        answer:
          "Never. Bookmarks (/i/bookmarks), Lists, direct post permalinks, and replies remain visible while promoted ads and Trending sidebars stay suppressed.",
      },
      {
        question: "Does it work on both x.com and legacy twitter.com redirects?",
        answer:
          "Yes. Exscind registers rules on both x.com and twitter.com hosts so redirects and bookmarks behave consistently.",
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
      { href: "/en/youtube/", label: "YouTube Distraction Blocker" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
    ],
  },
  reddit: {
    platform: "reddit",
    slug: "/en/reddit/",
    title: "Hide Reddit Home Feed, Popular & Promoted Posts — Exscind",
    description:
      "Turn Reddit back into a focused search and community archive. Hide Home, r/popular, r/all, right-rail recommendations, and promoted posts at document_start.",
    eyebrow: "Reddit Clean Archive · Edge & Chrome",
    h1Lead: "Search Reddit answers.",
    h1Accent: "Skip r/popular.",
    subtitle:
      "Exscind suppresses Reddit's Home feed, r/popular, r/all, related-communities sidebars, and promoted ad posts at load time—leaving Search, specific subreddit discussions, comments, and post threads completely usable.",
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
          "Yes. Exscind hides r/popular, r/all, and the algorithmic homepage, while deliberate visits to /r/<subname> keep community posts accessible without ad clutter.",
      },
      {
        question: "Does Exscind work across New Reddit and old.reddit.com?",
        answer:
          "Yes. Rules target shreddit-* custom elements, data-testid selectors, and old.reddit.com frontpage tables consistently.",
      },
      {
        question: "Does Exscind read my Reddit account or send browsing history?",
        answer:
          "Never. Rules run locally inside your desktop browser with zero account login, zero analytics, and zero uploaded URLs.",
      },
    ],
    relatedLabel: "More platform guides",
    related: [
      { href: "/en/", label: "All 10 Platforms Overview" },
      { href: "/en/youtube/", label: "YouTube Distraction Blocker" },
      { href: "/en/x/", label: "X / Twitter Clean Feed Guide" },
    ],
  },
};
