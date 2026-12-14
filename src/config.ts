// One place for every fact that appears on more than one page.

export const SITE = {
  name: "Pocket Agents",
  brand: "AI Agents For Everyone",
  url: "https://getpocketagents.com",
  tagline: "Helpful AI agents that run on your Android phone.",
  description:
    "Pocket Agents runs ready-made AI agents on your Android phone: a daily meal plan, a morning briefing, LinkedIn posts and more. Bring your own AI key. Your key stays on your phone.",
  contactEmail: "contact@getpocketagents.com",
  supportEmail: "support@getpocketagents.com",
  privacyEmail: "privacy@getpocketagents.com",
  // <!-- TODO: verify --> Effective date of the legal pages. Change it whenever they change.
  legalEffectiveDate: "14 December 2026",
  legalEffectiveDateISO: "2026-12-14",
  androidMinVersion: "Android 10",
};

// Set PUBLIC_PLAY_STORE_URL in the Cloudflare build settings once the listing is live.
// The fallback is the URL Google Play will use for package com.pocketagents.
// <!-- TODO: verify --> the package name if Play makes you change it.
export const PLAY_STORE_URL: string =
  import.meta.env.PUBLIC_PLAY_STORE_URL ||
  "https://play.google.com/store/apps/details?id=com.pocketagents";

// Cloudflare Web Analytics site token (not a secret, but kept out of git so previews
// and forks don't report into production analytics). Empty = no analytics script.
export const CF_ANALYTICS_TOKEN: string = import.meta.env.PUBLIC_CF_WEB_ANALYTICS_TOKEN || "";

export type Agent = { icon: string; name: string; text: string; needsKey: string };

// <!-- TODO: verify --> The brief says all 5 are free; the app catalog marks 3 as premium.
export const FREE_AGENTS: Agent[] = [
  {
    icon: "🍽️",
    name: "Daily Meal Planner",
    text: "Every morning, a practical day of meals you can actually cook, with a short shopping list. Tell it your diet, cuisine and what to avoid.",
    needsKey: "Needs an AI key",
  },
  {
    icon: "☀️",
    name: "Morning Briefing",
    text: "A 60-second start to your day: the weather in your city, top stories from the last 24 hours and one thing worth knowing.",
    needsKey: "Needs an AI key",
  },
  {
    icon: "✍️",
    name: "LinkedIn Post Writer",
    text: "Type a topic or a rough draft. Get a ready-to-paste LinkedIn post, then share it straight from the notification.",
    needsKey: "Needs an AI key",
  },
  {
    icon: "📚",
    name: "Word of the Day",
    text: "Build your vocabulary in 30 seconds a day: one new word, real examples, a memory trick and a weekly quiz.",
    needsKey: "Needs an AI key",
  },
  {
    icon: "✅",
    name: "Daily Habit Check-in",
    text: "A friendly evening check-in for up to 5 habits, with streaks and a Sunday summary. Works without an AI key.",
    needsKey: "AI key optional",
  },
];

export const AI_PROVIDERS = "Google Gemini, OpenAI, Anthropic (Claude), OpenRouter or Groq";

export type Faq = { q: string; a: string; todo?: string };

export const FAQS: Faq[] = [
  {
    q: "Is Pocket Agents free?",
    a: "Yes. The app and the 5 starter agents are free to download and use. Premium agents will come later, with prices shown in INR and USD before you pay.",
    todo: "The app catalog (feature/prebuilt-agents) currently marks Word of the Day, LinkedIn Post Writer and Habit Check-in as premium. Make the catalog and this answer agree.",
  },
  {
    q: "What is an AI key, and why do I need one?",
    a: `An AI key (also called an API key) is like a password that lets an app use an AI service on your behalf. You get one from an AI provider such as ${AI_PROVIDERS}, paste it into the app once, and your agents use it. Some providers, such as Google Gemini, offer a free allowance that is usually enough for these agents.`,
    todo: "Free-tier availability and limits change. Check Gemini's current free tier before launch.",
  },
  {
    q: "Who pays for the AI?",
    a: "You pay your AI provider directly, under your own account, if your usage goes past any free allowance. We never see your bill or your key, and we don't add a markup.",
  },
  {
    q: "Where is my key stored?",
    a: "Only on your phone. It is encrypted with the Android Keystore, given only to the agent that needs it, never written to logs and never included in backups. We have no server that receives it.",
  },
  {
    q: "Do I need an account?",
    a: "No. There is no sign-up and no login. Install the app, add an agent, paste your key and switch it on.",
  },
  {
    q: "Which phones does it work on?",
    a: "Phones running Android 10 or newer. On some phones, especially Samsung, you should let the app run in the background so your agents arrive on time. The app walks you through this.",
  },
  {
    q: "Is there an iPhone version?",
    a: "Not yet. Pocket Agents is Android only for now.",
  },
  {
    q: "Is the agent output advice?",
    a: "No. Agents are helpful tools. Meal plans are not medical or diet advice, and nothing an agent shows is financial advice. Check anything important yourself.",
  },
];
