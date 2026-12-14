import type { PivotStep } from "./PivotTimeline";

/** 002's timeline: the homepage at each turn. Add `screen` to fill a step's phone. */
export const PIVOT_STEPS: PivotStep[] = [
  {
    date: "03.23",
    title: "Minimum Viable Product",
    body: [
      "Working only as a recommendation engine for the maturing tech-startup markets across Tier 1 India, BimaKavach had a young, adventurous and confident look to it while its first feature was a successful experiment.",
      "This is the BimaKavach I saw and joined. Days into my journey, the brief was given for how this worked so far, the change at hand, and ideas for solutions.",
    ],
    points: ["Feature 1: Recommendation Engine", "Aayra as Mascot", "Tech Founder First"],
    screen: {
      src: "/media/draft/pivot-01-mvp.png",
      alt: "BimaKavach's 2023 mobile homepage: Complete Insurance for your business, with Aayra the mascot",
      width: 484,
      height: 776,
      bg: "#1b043d",
    },
  },
  {
    date: "09.23",
    title: "The Gentle Nudge",
    body: [
      "Initial attempts to create quote generation resulted in a successful IRDAI License. We realized that the basic Product Landing Page (PLP) would require lead generation, Raters and APIs from Insurance Companies.",
      "Exploring user personas validated the need of this to tier-2, SME first companies that are entering new stages in their growth. Bonus: Got to go to Mumbai and witness Dilip Joshi’s photoshoot which we directed.",
    ],
    points: ["Feature 2: Quote Generation", "Dilip Joshi as Mascot", "SME Inclusive"],
    screen: {
      src: "/media/draft/pivot-02-gentle-nudge.png",
      alt: "BimaKavach's late-2023 mobile homepage: Get a Business Insurance Quote in Minutes, with Dilip Joshi",
      width: 968,
      height: 1552,
      bg: "#ffffff",
    },
  },
  {
    date: "11.24",
    title: "Arc of Safety",
    body: [
      "Adding the ISMP License from IRDAI around the turn of 2025, BimaKavach can now position itself as the best Insurance platform for Indian businesses to buy insurance from, directly.",
      "Checkout creates new challenges, how can the customer be retained cross-sold and upsold smartly during renewals/policy expiries.",
    ],
    points: ["Feature 3: Online Checkout", "Marketplace Positioning", "Ditching Mascots - Initial Attempts at Generative AI"],
    screen: {
      src: "/media/draft/pivot-03-arc.png",
      alt: "BimaKavach's late-2024 mobile homepage: India ka trusted business Kavach, an arc of safety over a factory floor",
      width: 968,
      height: 1552,
      bg: "#ffffff",
    },
  },
  {
    date: "06.25",
    title: "Platform as a Pivot",
    body: [
      "2025 was the year of E-Commerce implementation & 2 Product Launches.",
      "Pivoting away from a consultancy option to a self-checkout positioning came with the launch of our client Dashboard and a new App for India’s POS Agent Market.",
    ],
    points: ["Product Launch! Dashboard", "Product Launch! BimaSaathi", "E-Commerce for Business Insurance"],
    screen: {
      src: "/media/draft/pivot-04-platform-v2.png",
      alt: "BimaKavach's 2025 mobile homepage: Fast Insurance for Unstoppable Businesses, with policies sold, Google rating, total sum insured and immediate-purchase product cards",
      width: 968,
      height: 1552,
      bg: "#ffffff",
    },
  },
  {
    date: "06.26",
    title: "Orienting the Axis",
    body: [
      "It’s 2026. Saathi, and by extension the POS Vertical brings us a third of revenue. Intelligence, Analysis, and Tech becomes the focus. And the cherry above the cake, a new layer of paint.",
      "Can we create experiences for the customer that understands, then recommends? Can we automate servicing tasks, scale lead generation through Data & Automation pipelines? (WIP)",
    ],
    points: [
      "Feature 4: BimaNetra (WIP)",
      "Underwriting Intelligence: Agentic Risk Analysis",
      "Indian Identity, Product Branding",
    ],
    screen: {
      src: "/media/draft/pivot-05-axis.png",
      alt: "BimaKavach's 2026 mobile homepage: India's first AI driven Business Insurance Platform",
      width: 968,
      height: 1552,
      bg: "#fff7f0",
    },
  },
];
