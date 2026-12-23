// One place for every fact that appears on more than one page.

export const SITE = {
  name: "Pocket Agents",
  brand: "AI Agents For Everyone",
  url: "https://getpocketagents.com",
  tagline: "Everyday helpers for your Android phone.",
  description:
    "38 free, ready-made agents for reminders, money, documents, family and travel. Most work without an AI key. No account, no ads, and your data stays on your phone.",
  contactEmail: "contact@getpocketagents.com",
  // One mailbox handles support, privacy and everything else.
  supportEmail: "contact@getpocketagents.com",
  privacyEmail: "contact@getpocketagents.com",
  // Must match the developer name on the Google Play listing.
  developer: "Abhinav Maheshwari",
  // <!-- TODO: verify --> Effective date of the legal pages. Change it whenever they change.
  legalEffectiveDate: "23 December 2026",
  legalEffectiveDateISO: "2026-12-23",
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

export type AiNeed = "none" | "optional" | "required";
export const AI_LABEL: Record<AiNeed, string> = {
  none: "No AI key",
  optional: "AI optional",
  required: "AI required",
};

export type Agent = { icon: string; name: string; text: string; ai: AiNeed };
export type Category = { id: string; title: string; blurb: string; agents: Agent[] };

// Mirrors catalog/catalog.json in the app repo (Play build). Keep the two in step.
export const CATEGORIES: Category[] = [
  {
    id: "productivity",
    title: "Productivity",
    blurb: "Plans, reminders and focus",
    agents: [
      { icon: "🗓", name: "Daily Planner", ai: "optional", text: "Your day on one page. Add tasks in a line, get a short plan each morning, and unfinished tasks roll over." },
      { icon: "⏰", name: "Smart Reminder", ai: "none", text: "Type it the way you'd say it, like \u201cCall mom every Sunday 6pm\u201d. It rings on time with Done and Snooze." },
      { icon: "📅", name: "Calendar Assistant", ai: "optional", text: "Your week at a glance with free time marked. Add events by typing them like a message." },
      { icon: "🎯", name: "Focus Assistant", ai: "none", text: "Start a focus session and put the phone down. It tells you when to break and tracks your focused time." },
      { icon: "🎙", name: "Voice Notes", ai: "optional", text: "Record a thought in one tap and play it back later. With an AI key, get it written out and summed up." },
      { icon: "🗣", name: "Meeting Assistant", ai: "optional", text: "Record a meeting once everyone agrees, then get a summary, decisions and who does what." },
      { icon: "☀️", name: "Morning Briefing", ai: "optional", text: "A 60-second start to your day: weather, top headlines with their publishers, and one thing worth knowing." },
      { icon: "📚", name: "Word of the Day", ai: "optional", text: "One new word a day with examples, a memory trick and a weekly quiz." },
      { icon: "🪔", name: "Daily Wisdom", ai: "optional", text: "A short saying each morning from Kabir, Rahim, the Gita and classic thinkers, with a one-line reflection." },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    blurb: "Bills, spending and renewals",
    agents: [
      { icon: "💸", name: "Expense Tracker", ai: "optional", text: "Type \u201cSwiggy 349\u201d or scan the receipt. See the month at a glance, with a warning near your budget." },
      { icon: "🧾", name: "Bill Reminder", ai: "none", text: "Reminders before credit card bills, rent, EMIs and yearly renewals, plus your month ahead." },
      { icon: "🔁", name: "Subscription Tracker", ai: "none", text: "What your subscriptions cost a month and a year, with a reminder before each renewal." },
      { icon: "🏦", name: "EMI Tracker", ai: "none", text: "Next due date, EMIs left and what's still to pay, with a Paid button on each reminder." },
      { icon: "📑", name: "Financial Document Assistant", ai: "required", text: "Open a card bill, bank statement or salary slip and see the amount due, fees and where the money went." },
      { icon: "🛡", name: "Warranty Manager", ai: "none", text: "Keeps a photo of the bill and reminds you before each warranty ends, so a repair is still free." },
    ],
  },
  {
    id: "household",
    title: "Household",
    blurb: "Shopping and meals",
    agents: [
      { icon: "🛒", name: "Shopping List", ai: "none", text: "One list for the house. Add several things at once, tick them off, and share it on WhatsApp." },
      { icon: "🍽️", name: "Daily Meal Planner", ai: "optional", text: "A practical day of meals you can cook, with a short shopping list, every morning at your time." },
    ],
  },
  {
    id: "utility",
    title: "Phone Utilities",
    blurb: "Scan, extract and tidy up",
    agents: [
      { icon: "📄", name: "Document Scanner", ai: "none", text: "Scan papers into clean PDFs with edges found for you, ready to share." },
      { icon: "🔤", name: "Text Extractor", ai: "none", text: "Get the words out of photos, screenshots and PDFs, read right on your phone." },
      { icon: "🔳", name: "QR Assistant", ai: "none", text: "See what's inside a QR code before you open it, including who a UPI QR pays. Make your own too." },
      { icon: "🗂", name: "Screenshot Organizer", ai: "optional", text: "Find the screenshots you add by what's in them: tickets, payments, orders and codes." },
      { icon: "🗄", name: "File Organizer", ai: "none", text: "A tidy plan for a messy folder like Downloads. Nothing moves until you say yes." },
      { icon: "🧹", name: "Photo Cleanup", ai: "none", text: "Finds near-identical photos and keeps the best one. Deletes only after you confirm." },
      { icon: "💾", name: "Storage Assistant", ai: "none", text: "See what's filling a folder: the biggest files, old downloads and installers. You decide what goes." },
      { icon: "📋", name: "Clipboard Assistant", ai: "none", text: "Paste text to pull out numbers, emails, links and dates, or tidy it up." },
    ],
  },
  {
    id: "family",
    title: "Family & Health",
    blurb: "Medicines, kids, pets and special days",
    agents: [
      { icon: "💊", name: "Medicine Reminder", ai: "none", text: "Rings at your times with Taken, Snooze and Skip, and keeps a 7-day record. No medical advice." },
      { icon: "💧", name: "Hydration Reminder", ai: "none", text: "Gentle reminders to drink water. Tap \u201cDrank a glass\u201d and watch the day's count." },
      { icon: "🍼", name: "Baby Routine Tracker", ai: "none", text: "One tap to log feeds, sleep and diapers, and a day you can share with family or the doctor." },
      { icon: "🐾", name: "Pet Care Assistant", ai: "none", text: "Feeding and walk reminders, vet visits and vaccine dates, and a record to show the vet." },
      { icon: "🎂", name: "Birthday Reminder", ai: "optional", text: "Birthdays, anniversaries and Indian festivals, each with a greeting ready to send." },
      { icon: "✅", name: "Daily Habit Check-in", ai: "optional", text: "Tap ✅ 🟡 ⭕ for up to 5 habits each evening, keep streaks and get a Sunday summary." },
    ],
  },
  {
    id: "travel",
    title: "Travel",
    blurb: "Trips and parking",
    agents: [
      { icon: "🅿️", name: "Parking Locator", ai: "none", text: "Save where you parked in one tap and walk back with Maps. Your location stays on your phone." },
      { icon: "🧳", name: "Travel Organizer", ai: "optional", text: "Train, flight and bus tickets in one itinerary, with reminders and Add to calendar. Reads IRCTC tickets on the phone." },
    ],
  },
  {
    id: "advanced",
    title: "Advanced AI",
    blurb: "Write, research and understand documents",
    agents: [
      { icon: "✍️", name: "Communication Writer", ai: "required", text: "Emails, messages and posts in your voice. Make them more formal or warmer, then copy or share." },
      { icon: "🧠", name: "Document Intelligence", ai: "required", text: "Any notice, agreement or circular in plain language: the dates and amounts that matter, and answers to your questions." },
      { icon: "👁", name: "Visual Intelligence", ai: "required", text: "Ask about a photo: what plant this is, what a label says, or translate a menu." },
      { icon: "🔎", name: "Research Assistant", ai: "required", text: "Short answers from Wikipedia and pages you link, with numbered sources you can open." },
      { icon: "🗃", name: "Personal Knowledge Assistant", ai: "optional", text: "Save notes, links and documents, then ask questions about your own stuff. Search works offline." },
    ],
  },
];

export const ALL_AGENTS = CATEGORIES.flatMap((c) => c.agents);
export const AGENT_COUNT = ALL_AGENTS.length;
export const NO_KEY_COUNT = ALL_AGENTS.filter((a) => a.ai === "none").length;
export const WORKS_WITHOUT_KEY_COUNT = ALL_AGENTS.filter((a) => a.ai !== "required").length;

export const AI_PROVIDERS =
  "OpenAI, Anthropic (Claude), Google Gemini, OpenRouter, Groq or any OpenAI-compatible service";

export type Faq = { q: string; a: string; todo?: string };

export const FAQS: Faq[] = [
  {
    q: "Is Pocket Agents free?",
    a: `Yes. The app and all ${AGENT_COUNT} agents are free, with no ads and no in-app purchases. The only possible cost is your own AI provider, if you choose to use AI and go past its free allowance.`,
  },
  {
    q: "Do I need an AI key?",
    a: "No, not for most agents. Reminders, trackers, scanning, QR codes, lists and more work fully without one, offline. Agents marked \u201cAI optional\u201d work without a key and get smarter with one. Only the five \u201cAI required\u201d agents, such as Communication Writer and Document Intelligence, need a key.",
  },
  {
    q: "What is an AI key, and how do I add one?",
    a: `An AI key (also called an API key) lets the app use an AI service under your own account. Get one from ${AI_PROVIDERS}, then paste it once in Settings \u2192 AI connection. Every agent that can use AI shares it.`,
    todo: "Free-tier availability and limits change. If you mention a provider's free allowance anywhere, check it first.",
  },
  {
    q: "Who pays for the AI?",
    a: "You pay your AI provider directly, under your own account, if you go past any free allowance. We never see your bill or your key, and we don't add a markup.",
  },
  {
    q: "Where is my data kept?",
    a: "On your phone. Your key is encrypted with the Android Keystore and never backed up or logged. Your lists, reminders, recordings, scans and results stay in the app. When you use an AI agent, only what it needs goes straight from your phone to your own AI provider, and card, account and ID numbers in documents are hidden first.",
  },
  {
    q: "Which permissions does it ask for?",
    a: "Only when you tap a button that needs one: the microphone for Voice Notes and Meeting Assistant, your location once for Parking Locator, and your calendar for Calendar Assistant. Scanning and QR use Google's own screens, so no camera permission is needed. Photos and files go through Android's pickers, and nothing is deleted or moved without your OK.",
  },
  {
    q: "Do I need an account?",
    a: "No. There is no sign-up and no login. Install the app, add agents from the Agents tab, and they start working.",
  },
  {
    q: "Which phones does it work on?",
    a: "Phones running Android 10 or newer. On some phones, especially Samsung, allow the app to run in the background so reminders ring on time. Settings \u2192 Permissions & battery walks you through it.",
  },
  {
    q: "Is there an iPhone version?",
    a: "Not yet. Pocket Agents is Android only for now.",
  },
  {
    q: "Is anything an agent shows advice?",
    a: "No. Agents are helpful tools. Medicine Reminder follows only the schedule you enter, meal plans aren't diet advice, and finance agents aren't financial advice. Check anything important yourself.",
  },
];
