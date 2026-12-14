"use client";

import Image from "next/image";
import Sheet from "@/components/home/Sheet";
import SheetPin from "@/components/home/SheetPin";
import TagMarquee from "@/components/home/TagMarquee";
import NextProject from "@/components/project/NextProject";
import GrowMedia, { type Media } from "@/components/project/GrowMedia";
import { Callout, ProjectHero, ProjectSection, Prose, Stats } from "@/components/project/parts";
import { SELECTED_WORK } from "@/data/site";
import IdentityLogo from "./IdentityLogo";
import VariableWidthType from "./VariableType";
import PivotTimeline from "@/components/draft/PivotTimeline";
import { PIVOT_STEPS } from "@/components/draft/pivot-steps";
import { QuotePhoneFrame } from "@/components/draft/frames";
import FormDemo from "@/components/draft/FormDemo";
import { FootShade, LIGHT } from "@/components/draft/ui";

/*
 * BimaKavach Identity, on the ruled sheet like /peetal and /netra (the gate renders this once
 * unlocked, so it brings its own Sheet). The copy and media are the horizontal version's
 * (IdentityHorizontal, still at /bimakavach-identity2), in its order: first the product work
 * (2024 - 2025: forms, quotes, checkout), then the brand (2026: the brief, the Indian
 * aesthetic, the typeface). Its live pieces: the logo, old to new (IdentityLogo), in a
 * frame of its own, and the ten-script typeface (VariableType).
 */

const WORK = SELECTED_WORK.find((w) => w.slug === "bimakavach-identity")!;
const MC = "/media/bk-branding/main-content";
/** The product half (2024 - 2025) is off this brand-only page for now. */
const SHOW_PRODUCT = false;

const MARQUEE = [
  "role",
  "brand designer",
  "timeline",
  "may - jul 2026",
  "skills",
  "identity design, visual communication",
  "status",
  "live",
];

/** A still in a frame; one that isn't 16:9 gets a frame of its own shape (`aspect`), so it fills it. */
const still = (name: string, alt: string, aspect?: number): Media => ({
  label: alt,
  src: `${MC}/${name}.png`,
  alt,
  aspect,
});


export default function IdentityContent() {
  return (
    <Sheet>
      <article className="flex flex-col">
        <SheetPin>
          <ProjectHero
            href="/bimakavach-identity"
            tags={[WORK.year, WORK.kind]}
            title={WORK.heading}
            intro="A self-serve insurance broker needs a brand people trust at checkout. BimaKavach has built one from India’s own history of ornamentation, beauty and aesthetic identity."
          />
          <TagMarquee items={MARQUEE} />
        </SheetPin>

        <div className="relative z-10 flex flex-col bg-bg">
          <div className="pt-20">
            <GrowMedia
              media={{
                label: "BimaKavach rebranding billboard",
                src: "/media/bk-branding/composition-hero.webp",
                alt: "BimaKavach rebranding billboard",
              }}
            />
          </div>

          {/* ── The product (2024 - 2025) ── */}
          <ProjectSection id="journey" tag="context" heading="My Journey so far">
            <Prose>
              <p className="[text-wrap:pretty]">
                I was hired at BimaKavach in 2023 when the company was nascent, and was still a simple recommendation
                engine. I started off as a Senior Designer, and had to tackle challenges outside Product Design, in the
                Visual Language and Branding of the company.
              </p>
              <p className="[text-wrap:pretty]">
                Since then, the company has added live quotes and online payments, and grown its user base 4.7×*. In
                2026, I was asked to rebuild the brand to navigate these new challenges. While the old identity was made for
                leads and phone calls, this new one was positioned to earn a business’s trust in digital as well as human experiences.
              </p>
            </Prose>
          </ProjectSection>
          {/* The homepage at each turn, from /draft (the card pins while the steps scroll by). */}
          <div className="px-4 sm:px-6">
            <PivotTimeline steps={PIVOT_STEPS} minimal />
          </div>
          <div className="flex flex-col gap-6 pt-6">
            <Callout>
              This helped in pivoting BimaKavach to a distinctly Indian insurtech brand that all businesses are drawn
              to, remember and return to.
            </Callout>
            {SHOW_PRODUCT && (
              <GrowMedia media={still("section-story-2", "BimaKavach app - before and after", 810 / 649)} />
            )}
          </div>

          {/* Product work (forms, checkout, KYC): hidden while the page becomes brand-only; kept, not deleted. */}
          {SHOW_PRODUCT && (
            <>
          <ProjectSection id="forms" tag="solutions" heading="Forms & Modals for Discovery & Quote Generation">
            <Prose>
              <p>
                Redesigning Forms and Modals in order to boost discovery, expedite Quote Generation, and build intuitive
                journies towards Quote Generation was the next task.
              </p>
              <p>
                Based on Reports from Support and Sales, Analytics, we observed dropoffs after the initial form, and
                attempted to simplify the UX.
              </p>
              <p>Since our changes, we have observed faster completion and consistent reduction in drop-offs.</p>
            </Prose>
            <Stats
              items={[
                { value: "2% +", label: "Lead Conversion" },
                { value: "- 180s", label: "quote generation time" },
                { value: "0.5% +", label: "policy conversion" },
              ]}
            />
            {/* /draft's quote form on an iPhone (sharper than the old export). */}
            <GrowMedia media={{ label: "Redesigned quote form", aspect: 1400 / 810 }}>
              <QuotePhoneFrame fluid lightbox={false} />
            </GrowMedia>
            <Prose>
              <p>Two Example of Simplifying Forms:</p>
              <p>
                1. Using Data to showcase the most used options as Suggestion Chips - and allowing single select only if
                the user fits none of the most commonly used options and
              </p>
              <p>
                2. Using Visual Cues in Binary Fields in order to increase the ability to scan the form without
                increasing cognitive load.
              </p>
            </Prose>
            {/* /draft's 006.1: the business details form, live (suggestion chips, then Others opens the search). */}
            <GrowMedia media={{ label: "Share your business details" }}>
              <div {...LIGHT} className="absolute inset-0 overflow-hidden bg-white">
                <FormDemo />
                <FootShade />
              </div>
            </GrowMedia>
            <Prose>
              <p>
                By showcasing a loading state of the Quote Page and asking no brainer questions in the form of a modal -
                we were able to reduce drop-offs, as the user is now more incentivized to complete the process.
              </p>
            </Prose>
            <GrowMedia media={still("section-story-5", "Confirm last few details")} />
            <Prose>
              <p>
                Pushing a One Time User Verification to the end ensures that once the lead enters the database, it is
                already verified. This extra step also ensures that users get a feeling of security.
              </p>
            </Prose>
            <GrowMedia media={still("section-story-6", "Verify your number")} />
          </ProjectSection>

          <ProjectSection id="checkout" tag="checkout & payment" heading="Checkout and payment">
            <Prose>
              <p>
                Massive diversions and permutations from the quote page exists and change per product - meaning that
                the journey must seem consistent and concise for any user
              </p>
            </Prose>
            <GrowMedia media={still("section-story-7", "Payment flow diagram", 1000 / 623)} />
            <Prose>
              <p>
                The Quote Page acts as a feed - filtering and sorting coverage offerings based on the user’s needs. Each
                Card contains further details and available quotes can be compared.
              </p>
            </Prose>
            <GrowMedia media={still("section-story-8-top", "Quote page feed")} />
            <Prose>
              <p>
                Steppers help assess the user in how much or little work is pending. The Price is always shown next to
                the Button to encourage Further Movement and Constant Action.
              </p>
            </Prose>
            <GrowMedia media={still("section-story-8-bottom", "Stepper / primary details")} />
            <Prose>
              <p>Contextual Cues via Smart Alerts help reduce action, and thus increase movement in the flow.</p>
            </Prose>
            {/* The one themed pair: its own render for each theme. */}
            <GrowMedia media={{ label: "KYC states", alt: "KYC states" }}>
              <div className="absolute inset-0 bg-surface">
                <Image src={`${MC}/section-story-9.png`} alt="KYC states" fill sizes="(min-width: 1200px) 1200px, 100vw" className="object-contain light:hidden" />
                <Image src={`${MC}/section-story-9-light.png`} alt="" fill sizes="(min-width: 1200px) 1200px, 100vw" className="hidden object-contain light:block" />
              </div>
            </GrowMedia>
            <Prose>
              <p>
                Insurance APIs are wonky - at any step should the API fail in anticipation of or during payment -
                contingency loaders and screens appear to bridge gaps.
              </p>
            </Prose>
            {/* Two 573 × 440 screens side by side, in a frame their shape. */}
            <GrowMedia
              media={{
                label: "Personal assistance screen and contingency loader",
                alt: "Personal assistance screen and contingency loader",
                aspect: (573 * 2) / 440,
              }}
            >
              <div className="absolute inset-0 grid grid-cols-2">
                {[
                  ["section-story-10-left", "Personal assistance screen"],
                  ["section-story-10-right", "Contingency loader"],
                ].map(([name, alt]) => (
                  <div key={name} className="relative">
                    <Image src={`${MC}/${name}.png`} alt={alt} fill sizes="(min-width: 1200px) 560px, 50vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </GrowMedia>
          </ProjectSection>
            </>
          )}

          <ProjectSection id="positioning" tag="brand positioning" heading="How do we capitalize on this first movers advantage?">
            <Prose>
              <p>
                By the turn of 2025, BimaKavach had received its IRDAI-approved ISMP Payment License, and had built
                underwriting partnerships with insurers, including Delegated Underwriting Authority (DUA) partnerships, to
                bring their policies online.
              </p>
              <p>
                The product moved from a recommendation engine, to a quote page, to the first few online purchases, and finally to a proper
                online checkout. These were problems of product, and solving them gave BimaKavach its first movers
                advantage. It was now time for the brand to pick up from there.
              </p>
            </Prose>
          </ProjectSection>

          {/* ── The brand (2026) ── */}
          <div className="pt-20">
            <GrowMedia media={{ label: "BimaKavach logo, old to new" }}>
              <IdentityLogo />
            </GrowMedia>
          </div>

          <ProjectSection id="brief" tag="the brief" heading="Product got it online. Brand made it a category.">
            <Prose>
              <p>
                During my time creating leaps in product sophistication, we retrospectively realized that the brand was
                falling behind.
              </p>
              <p>
                Along the way, we had tried a 3D mascot, made before AI, and a celebrity collaboration, as BimaKavach
                grew from a traditional brokerage into India’s go-to destination for commercial insurance online. Neither
                made buying insurance online feel like a category of its own.
              </p>
            </Prose>
          </ProjectSection>

          <ProjectSection id="task" tag="pivots and challenges" heading="My Task at Hand">
            <Prose>
              <p>
                While still maintaining the minimalism and sleek execution of a Technology Company with{" "}
                <span className="underline decoration-muted/50 underline-offset-2">SAAS Enterprise Software Offerings</span>,
                BimaKavach is to be perceived as a Global Indian Company.
              </p>
            </Prose>
            <GrowMedia media={still("section-work-3", "Directors & Officers Insurance brochure")} />
            <Prose>
              <p>
                We decided to go back and understand what makes the “Indian” Aesthetic - what are the first principles
                involved in the making of an Indian Brand.
              </p>
            </Prose>
            <GrowMedia media={still("section-work-4", "Indian aesthetic research", 783 / 626)} />
          </ProjectSection>

          <ProjectSection id="typeface" tag="solutions" heading="A Typeface for All India">
            <Prose>
              <p>
                In order to cater to the multicultural hyperlocal nature of Tier 2 and Tier 3 Businesses, we started with
                Foundational Typography. We had decided that Anek Variable would be the typeface of choice.
              </p>
            </Prose>
            {/* Hover a line: it becomes the large one, and its letters swell under the pointer. */}
            <div className="h-[560px] border-y border-rule bg-gradient-to-br from-surface to-bg px-4 py-10 sm:h-[640px] sm:px-6">
              <VariableWidthType />
            </div>
          </ProjectSection>

          <ProjectSection id="result" tag="the result" heading="What changed after July">
            <Prose>
              <p>
                The new brand went live with the website on 13 July 2026. The figures below are my own estimates, put
                together after the fact, and they count only policies bought fully online, with no person involved in the
                sale.
              </p>
            </Prose>
            {/* The figures, laid out as /draft's stats (Figma's numbers row). */}
            <div className="px-6 pb-10 sm:pb-16">
              <dl className="mt-2 grid w-full grid-cols-2 gap-x-6 gap-y-6 border-t-[0.5px] border-ink/10 pt-6 sm:flex sm:flex-wrap sm:gap-x-10">
                {[
                  { value: "8 Weeks", label: ["From Brief and Kickoff", "To Initial Launch"] },
                  { value: "~12", label: ["Policies Sold With No Person Involved", "Up From None"] },
                  { value: "~₹15 Lakh", label: ["Premiums Sold Online", "Since Website Relaunch"] },
                ].map((s) => (
                  <div key={s.value} className="flex flex-col gap-2 sm:flex-1">
                    <dd className="text-[32px] leading-none tracking-[-0.02em] text-ink tabular-nums">{s.value}</dd>
                    <dt className="text-12 leading-[1.4] text-muted sm:whitespace-nowrap">
                      {s.label[0]}
                      <br />
                      {s.label[1]}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>
            {/* Set to the right of the sheet, under the figures. */}
            <Prose className="sm:ml-auto">
              <p>
                Online checkout had been live for about a year before the rebrand, and in that year no liability policy was bought fully online. Between the two periods the brand changed, along with a few
                small fixes to checkout, so I say these sales came alongside the rebrand.
              </p>
              <p>
                The old identity was made for leads and phone calls. Checkout and the digital journey became the main
                path, and the brand had to earn a business&apos;s trust all the way to payment. The product won small and
                medium businesses by solving their problems. The brand widened the market to businesses that are drawn to
                good design and to Indian aesthetics, and it helped win them and keep them.
              </p>
            </Prose>
          </ProjectSection>

          <div className="pt-20">
            <NextProject after="bimakavach-identity" />
          </div>
        </div>
      </article>
    </Sheet>
  );
}
