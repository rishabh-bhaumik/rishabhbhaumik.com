/**
 * Single source of truth for page content. Swap copy / links / media here
 * without touching components. Media paths point at /public/media — drop your
 * own files in there to replace them.
 */

export const SITE = {
  name: "Rishabh Bhaumik",
  role: "Product & Visual Designer. Chasing.",
  domain: "rishabhbhaumik.com",
  builtWith: "Figma & Claude Code",
  /** Home hero headline. */
  greeting: "Hello, World!",
  /** Home hero pill above the headline: "shipped ’96 • v30.8", the year I was born and
   *  my age as a version (years.months), worked out from this (lib/version.ts): it
   *  ticks over on the 28th of each month, in Indian time. */
  born: { year: 1996, month: 2, day: 28, timeZone: "Asia/Kolkata" },
  /** Home hero loop (the "orbitting" piece): a dark and a light version, matched
   *  frame for frame so the theme switch swaps them in step. 12 fps, 12 s.
   *  Sources and the light version's renderer: <IGNORE>/media-sources. */
  heroVideo: {
    dark: { src: "/media/home/orbit-dark.mp4", poster: "/media/home/orbit-dark.webp" },
    light: { src: "/media/home/orbit-light.mp4", poster: "/media/home/orbit-light.webp" },
  },
  /** The dock's background music (components/Dock.tsx): one looping track, faded in and out.
      Drop a track you have the rights to at this path. */
  bgm: { src: "/media/bgm/bgm.mp3", volume: 0.2 },
} as const;

/**
 * Is the resume public? While false, /resume is a 404 in production (it still
 * opens in `npm run dev` for editing) and the header leaves it out.
 */
export const RESUME_LIVE = false;

/** `current` = the pathname for which this item is the active page (current item). */
/** `side`: which half of the wide header the link sits in (the clock is centred between them). */
export const NAV: { label: string; href: string; current?: string; side: "left" | "right" }[] = [
  { label: "home", href: "/", current: "/", side: "left" },
  { label: "work", href: "/work", current: "/work", side: "left" },
  { label: "about", href: "/about", current: "/about", side: "right" },
  { label: "play", href: "/play", current: "/play", side: "right" },
  ...(RESUME_LIVE ? [{ label: "resume", href: "/resume", current: "/resume", side: "right" as const }] : []),
];

/** A company referenced inline in the bio, rendered as a brand chip + link. */
export interface Company {
  name: string;
  href: string;
  chip: {
    /** Chip background (brand colour). */
    bg: string;
    /** Logo image in /public/media. */
    logo?: string;
    /** Inset padding (px) for the logo inside the 16px chip. */
    pad?: number;
    /** Text-only chip (e.g. 145 East) when there's no logo mark. */
    text?: string;
    textColor?: string;
  };
}

export const BIO = {
  lead: "Practicing Experience Design at",
  current: {
    name: "BimaKavach",
    href: "https://bimakavach.com",
    chip: { bg: "#4100cf", logo: "/media/bimakavach-mark.svg", pad: 2 },
  } as Company,
  middle: "in Bengaluru. Previously Rishabh has worked with",
  companies: [
    {
      name: "Vedantu",
      href: "https://vedantu.com",
      chip: { bg: "#ff693d", logo: "/media/companies/vedantu.svg", pad: 2 },
    },
    {
      name: "145 East",
      href: "#",
      chip: { bg: "#000000", text: "145", textColor: "#efbe64" },
    },
    {
      name: "Nymbl",
      href: "#",
      chip: { bg: "#000000", logo: "/media/companies/nymbl.png" },
    },
    {
      name: "UNICEF",
      href: "https://unicef.org",
      chip: { bg: "#009edb", logo: "/media/companies/unicef.svg", pad: 1 },
    },
  ] as Company[],
  tail: "iterating craft and chasing ideas.",
};

export interface Project {
  slug: string;
  title: string;
  tag: string;
  description: string;
  href: string;
  /** Single media image (centered on the card's black field). */
  media?: string;
  /** Width of the centered media as a % of the card (tunes each mockup). */
  mediaWidth?: string;
  /**
   * Full-bleed cover art on a dark card instead of a mockup centered on the
   * black field. The media fills the frame and a bottom scrim lifts on
   * hover (Figma 7834-22472). Ignores `mediaWidth`.
   */
  cover?: boolean;
}

export const PROJECTS: Project[] = [
  {
    slug: "bima-netra",
    title: "Designing an AI Agent for Business Insurance Quotes",
    tag: "in staging 2026",
    description:
      "A founder types their company’s name. Netra, our AI agent, looks the business up and fills in the quote form for them to check.",
    href: "/netra",
  },
  {
    slug: "bimakavach-identity",
    title: "BimaKavach Identity",
    tag: "live 2026",
    description:
      "Building the idea of BimaKavach as an intelligence company that is rooted in India's rich history of Ornamentation, Beauty and Aesthetic Identity.",
    href: "/bimakavach-identity",
    media: "/media/work/bimakavach.branding.webp",
    cover: true,
  },
  {
    slug: "peetal",
    title: "Peetal",
    tag: "live 2024",
    description:
      "Nunc blandit sed purus commodo purus. Mattis bibendum augue urna dictumst tempor tincidunt. Mauris vestibulum nec enim posuere ornare.",
    href: "/peetal",
    media: "/media/work/design.system.png",
    cover: true,
  },
  {
    slug: "bima-saathi",
    title: "bima saathi",
    tag: "live 2026",
    description:
      "Designing the product that turned 1,000 agents into BimaKavach's second-largest revenue channel.",
    href: "/bima-saathi",
    media: "/media/work/bima.saathi.webp",
    cover: true,
  },
  {
    slug: "bima-kendra",
    title: "bima kendra",
    tag: "live 2026",
    description:
      "Creating the foundations for India's first centralized Commercial Insurance Management Software.",
    href: "#",
    media: "/media/work/bima.kendra.png",
    cover: true,
  },
];

/**
 * Home (Figma 8780:35610): the ruled 1200px sheet. Greeting in Bangla over the
 * headline, a short intro beside it, then the label marquee.
 */
export const HOME = {
  /**
   * The greeting over the headline rolls through these (components/home/Greeting.tsx):
   * the languages I speak, where I'm from, then the world, mixed so neighbours look
   * different. The first is painted on load, held longest, and is the one that stays
   * under reduced motion. `font` is a family in components/home/hello.css, cut down to
   * its word by scripts/hello-fonts.py: a new word needs its letters added there. The
   * Latin words have none: they're in the site's own sans (Arial).
   */
  greetings: [
    { text: "নমস্কার", lang: "bn", font: "Hello Bangla" },
    { text: "Hello", lang: "en" },
    { text: "नमस्ते", lang: "hi", font: "Hello Devanagari" },
    { text: "ನಮಸ್ಕಾರ", lang: "kn", font: "Hello Kannada" },
    { text: "こんにちは", lang: "ja", font: "Hello Japanese" },
    { text: "Enchanté", lang: "fr" },
    { text: "مرحبا", lang: "ar", font: "Hello Arabic", rtl: true },
    { text: "안녕하세요", lang: "ko", font: "Hello Korean" },
    { text: "Γεια σου", lang: "el", font: "Hello Greek Cyrillic" },
    { text: "สวัสดี", lang: "th", font: "Hello Thai" },
    { text: "Привет", lang: "ru", font: "Hello Greek Cyrillic" },
    { text: "你好", lang: "zh-Hans", font: "Hello Chinese" },
    { text: "שלום", lang: "he", font: "Hello Hebrew", rtl: true },
    { text: "ආයුබෝවන්", lang: "si", font: "Hello Sinhala" },
    { text: "Ciao", lang: "it" },
    { text: "ሰላም", lang: "am", font: "Hello Ethiopic" },
    { text: "გამარჯობა", lang: "ka", font: "Hello Georgian" },
  ],
  /** One string per line on wide screens; they run together and wrap below that. */
  headline: [
    "I’m Rishabh. I design brands and",
    "products with instinct and systems",
    "for 0 to 1 startups.",
  ],
  intro:
    "Designer with 6+ years across product, brand and film. Previously I’ve worked with Vedantu, 145 East, Nymbl, UNICEF, iterating craft and chasing ideas.",
  /** The marquee under the orbit, most important first. */
  tags: [
    "Product Design",
    "Visual Design",
    "Design Systems",
    "Fintech",
    "B2B SaaS",
    "Brand Identity",
    "AI Prototyping",
    "Insurtech",
    "Typography",
    "Film & Photography",
  ],
  email: "rishabh.bhaumik@gmail.com",
  /** The footer's row of links. */
  links: [
    { label: "LinkedIn", href: "https://linkedin.com/in/rishabh-bhaumik" },
    { label: "Instagram", href: "https://instagram.com/rishabhbhaumik" },
    { label: "x", href: "https://x.com/RishabhBhaumik" },
    { label: "GitHub", href: "https://github.com/rishabh-bhaumik" },
  ],
} as const;

/**
 * Home's Selected Work (Figma 8785:37079), in order. `href` is where Overview goes;
 * without one the card shows "Work in progress" instead. `media` is optional art
 * for the 16:9 frame, filling it edge to edge (cropped top and bottom); without it the
 * frame stays empty. `whole` shows all of it instead, at full height, its left and
 * right edges fading into the card: for art cut off at its own sides (Identity's shirt).
 */
export type SelectedWork = {
  slug: string;
  heading: string[];
  body: string;
  year: string;
  kind: string;
  href?: string;
  media?: string;
  whole?: boolean;
  /** A live NetraBot in the card's frame instead of an image (BimaNetra): NetraCardBot. */
  bot?: boolean;
};

export const SELECTED_WORK: SelectedWork[] = [
  {
    slug: "bima-netra",
    heading: ["Designing an AI Agent", "for Business Insurance Quotes"],
    body: "A founder types their company’s name. Netra, our AI agent, looks the business up and fills in the quote form for them to check.",
    year: "2026",
    kind: "ai saas",
    href: "/netra",
    bot: true,
  },
  {
    slug: "bimakavach-identity",
    heading: ["Giving Agentic Insurance a visual language"],
    body: "BimaKavach Identity WIP Body Copy. Feature 1 with Impact.",
    year: "2025",
    kind: "brand identity",
    href: "/bimakavach-identity",
    media: "/media/work/bimakavach.branding.webp",
    whole: true,
  },
  {
    slug: "peetal",
    heading: [
      "Designing the first principles for scaling a design system built for",
      "marketing, tech & product.",
    ],
    body: "Peetal WIP Body Copy. Feature 1 with Impact.",
    year: "2025",
    kind: "mobile app",
    href: "/peetal",
    media: "/media/work/design.system.png",
  },
  {
    slug: "bima-saathi",
    heading: ["Designing the product that turned 1,000 agents into BimaKavach's", "second-largest revenue channel."],
    body: "BimaSaathi WIP Body Copy. Feature 1 with Impact.",
    year: "2026",
    kind: "mobile app",
    href: "/bima-saathi",
    media: "/media/work/bima.saathi.webp",
  },
  {
    slug: "bima-kendra",
    heading: ["A centralized Commercial Insurance", "Management Software"],
    body: "bimakendra WIP Body Copy. Feature 1 with Impact.",
    year: "2026",
    kind: "SaaS",
    media: "/media/work/bima.kendra.png",
  },
];

export interface SocialLink {
  handle: string;
  href: string;
  /** Which platform glyph shows on hover (see components/SocialIcons). */
  platform: "mail" | "x" | "li" | "ig";
  ariaLabel: string;
}

export const FOOTER = {
  blurb: "This is my internet home and a repository of my work and play.",
  meta: `This is v2, made with ${SITE.builtWith}.`,
  elsewhere: [
    {
      handle: "rishabh.bhaumik@gmail.com",
      href: "mailto:rishabh.bhaumik@gmail.com",
      platform: "mail",
      ariaLabel: "Email",
    },
    {
      handle: "@RishabhBhaumik",
      href: "https://x.com/RishabhBhaumik",
      platform: "x",
      ariaLabel: "X",
    },
    {
      handle: "rishabh-bhaumik",
      href: "https://linkedin.com/in/rishabh-bhaumik",
      platform: "li",
      ariaLabel: "LinkedIn",
    },
    {
      handle: "@rishabhbhaumik",
      href: "https://instagram.com/rishabhbhaumik",
      platform: "ig",
      ariaLabel: "Instagram",
    },
  ] as SocialLink[],
};

/**
 * "Play" gallery (Home #play). Each card shows a cover thumbnail auto-fetched
 * from the provider's oEmbed (see lib/play.ts); clicking swaps in `embed` (the
 * autoplay player iframe).
 */
export interface PlayItem {
  slug: string;
  title: string;
  tag: string;
  description: string;
  /** "link" items open `href` in a new tab instead of playing an embed. */
  provider: "vimeo" | "soundcloud" | "link";
  /** Public URL used for the oEmbed thumbnail lookup. */
  oembed: string;
  /** Player iframe src loaded on click (autoplay on). */
  embed: string;
  /** Destination for a "link" item. */
  href?: string;
}

export const PLAY: PlayItem[] = [
  {
    slug: "icon-lab",
    title: "Icon Lab",
    tag: "tool",
    description:
      "A Quick Tool made to create the effects of my icon on this website",
    provider: "link",
    oembed: "",
    embed: "",
    href: "/logo",
  },
  {
    slug: "mr-rays-sequence",
    title: "mr. ray's sequence",
    tag: "narrative-film",
    description: "A Tribute in Visual Expression for the Maestro himself.",
    provider: "vimeo",
    oembed: "https://vimeo.com/530915046/0ffa518b50",
    embed:
      "https://player.vimeo.com/video/530915046?h=0ffa518b50&autoplay=1&title=0&byline=0&portrait=0",
  },
  {
    slug: "gold",
    title: "gold",
    tag: "audio-track",
    description: "spiritual podcasting sampled",
    provider: "soundcloud",
    oembed: "https://soundcloud.com/rishabhbhaumik/gold",
    embed:
      "https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F1216424269&auto_play=true&visual=true&color=%234100cf&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false",
  },
  {
    slug: "dystopia",
    title: "dystopia",
    tag: "art-direction",
    description: "In 2021, I made an experimental zero budget fashion film.",
    provider: "vimeo",
    oembed: "https://vimeo.com/532172140/81618c0b21",
    embed:
      "https://player.vimeo.com/video/532172140?h=81618c0b21&autoplay=1&title=0&byline=0&portrait=0",
  },
];

/** The openings of /work and /play (PageHero, then the marquee under it). */
export const WORK_PAGE = {
  title: ["Products, systems and brands,", "taken from zero to one."],
  intro: "Case studies in AI tools, SaaS dashboards and apps, and the design systems that hold them together.",
  marquee: ["AI", "SaaS", "Dashboard", "Digital Product", "App", "Design System"],
} as const;

export const PLAY_PAGE = {
  title: ["Films, photographs and", "things made for the joy of it."],
  intro: "The work away from product: short films, music, photography and creative direction.",
  marquee: ["Filmmaker", "Photographer", "Creative Director", "Editor", "Storyteller", "Motion"],
} as const;
