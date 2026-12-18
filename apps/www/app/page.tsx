import { Hero } from "./hero";
import { GroupSpy } from "./group-spy";
import PromptComposerDefault from "@helvane/ui/ai/prompt-composer/examples/default";
import MatchVerdictDefault from "@helvane/ui/ai/match-verdict/examples/default";
import ChangeFeedDefault from "@helvane/ui/ai/change-feed/examples/default";
import SourceChipsDefault from "@helvane/ui/ai/source-chips/examples/default";
import HalftoneImageDefault from "@helvane/ui/components/halftone-image/examples/default";
import ArcGlowDefault from "@helvane/ui/motion/arc-glow/examples/default";
import DotNumeralsDefault from "@helvane/ui/motion/dot-numerals/examples/default";
import SegmentedControlDefault from "@helvane/ui/components/segmented-control/examples/default";
import MorphMatrixDefault from "@helvane/ui/motion/morph-matrix/examples/default";
import CapsuleBarsDefault from "@helvane/ui/charts/capsule-bars/examples/default";
import TickMeterDefault from "@helvane/ui/charts/tick-meter/examples/default";
import DotWaffleDefault from "@helvane/ui/charts/dot-waffle/examples/default";
import SplitBarDefault from "@helvane/ui/charts/split-bar/examples/default";
import ArcGaugeDefault from "@helvane/ui/charts/arc-gauge/examples/default";
import ActivityGridDefault from "@helvane/ui/charts/activity-grid/examples/default";
import FeatureBentoDefault from "@helvane/ui/blocks/feature-bento/examples/default";
import LogoRailDefault from "@helvane/ui/blocks/logo-rail/examples/default";
import StatBandDefault from "@helvane/ui/blocks/stat-band/examples/default";
import FaqListDefault from "@helvane/ui/blocks/faq-list/examples/default";
import CtaBandDefault from "@helvane/ui/blocks/cta-band/examples/default";
import QuoteWallDefault from "@helvane/ui/blocks/quote-wall/examples/default";
import ApprovalGateDefault from "@helvane/ui/ai/approval-gate/examples/default";
import IssueStackDefault from "@helvane/ui/ai/issue-stack/examples/default";
import PhaseTickerDefault from "@helvane/ui/ai/phase-ticker/examples/default";
import ReasoningTraceDefault from "@helvane/ui/ai/reasoning-trace/examples/default";
import ToolCallLedgerDefault from "@helvane/ui/ai/tool-call-ledger/examples/default";
import { IndexFooter } from "@helvane/ui/blocks/index-footer";
import PlanMatrixDefault from "@helvane/ui/blocks/plan-matrix/examples/default";
import GappedDonutDefault from "@helvane/ui/charts/gapped-donut/examples/default";
import MetricDeltaDefault from "@helvane/ui/charts/metric-delta/examples/default";
import EdgeFrostChangelog from "@helvane/ui/components/edge-frost/examples/default";
import HalftoneAvatarDemo from "@helvane/ui/components/halftone-avatar/examples/default";
import CopyChipDefault from "@helvane/ui/motion/copy-chip/examples/default";
import DitherWaveCards from "@helvane/ui/motion/dither-wave/examples/default";
import DotMatrixLoaderDefault from "@helvane/ui/motion/dot-matrix-loader/examples/default";
import GrainFieldPanel from "@helvane/ui/motion/grain-field/examples/default";
import RollingCounterDefault from "@helvane/ui/motion/rolling-counter/examples/default";
import RouteGridPanel from "@helvane/ui/motion/route-grid/examples/default";
import ScrambleLabelDefault from "@helvane/ui/motion/scramble-label/examples/default";
import Link from "next/link";
import { type CSSProperties, type ReactNode, Suspense } from "react";
import { ArrowRight, ArrowUpRight } from "runeicons-react";
import { CATALOG, CATEGORIES, type CategoryId, REPO_URL } from "./catalog";
import { SiteNav } from "./site-nav";

/** Live previews on the home page. Blocks are shown in place (hero, footer) or linked. */
/** `fill`: the demo sizes itself with container queries, so it needs the full tile width.
 * `menusUp`: the demo opens menus upward, so it sits at the bottom of a taller tile.
 * `grows`: the demo adds rows as it plays, so its tile reserves the final height up front. */
const PREVIEWS: Partial<Record<string, { node: ReactNode; wide?: boolean; grows?: boolean; fill?: boolean; menusUp?: boolean }>> = {
  "issue-stack": { node: <IssueStackDefault autoPlay={false} /> },
  "approval-gate": { node: <ApprovalGateDefault /> },
  "phase-ticker": { node: <PhaseTickerDefault />, wide: true },
  "tool-call-ledger": { node: <ToolCallLedgerDefault />, grows: true },
  "reasoning-trace": { node: <ReasoningTraceDefault />, grows: true },
  "dither-wave": { node: <DitherWaveCards />, wide: true },
  "scramble-label": { node: <ScrambleLabelDefault trigger="hover" /> },
  "rolling-counter": { node: <RollingCounterDefault /> },
  "dot-matrix-loader": { node: <DotMatrixLoaderDefault /> },
  "copy-chip": { node: <CopyChipDefault /> },
  "route-grid": { node: <RouteGridPanel />, wide: true },
  "grain-field": { node: <GrainFieldPanel />, wide: true },
  "halftone-avatar": { node: <HalftoneAvatarDemo /> },
  "edge-frost": { node: <EdgeFrostChangelog /> },
  "metric-delta": { node: <MetricDeltaDefault />, wide: true },
  "gapped-donut": { node: <GappedDonutDefault />, wide: true, fill: true },
  "plan-matrix": { node: <PlanMatrixDefault />, wide: true, fill: true },
  "capsule-bars": { node: <CapsuleBarsDefault />, wide: true, fill: true },
  "tick-meter": { node: <TickMeterDefault />, fill: true },
  "dot-waffle": { node: <DotWaffleDefault />, fill: true },
  "split-bar": { node: <SplitBarDefault />, fill: true },
  "arc-gauge": { node: <ArcGaugeDefault />, fill: true },
  "activity-grid": { node: <ActivityGridDefault />, wide: true, fill: true },
  "feature-bento": { node: <FeatureBentoDefault />, wide: true, fill: true },
  "logo-rail": { node: <LogoRailDefault />, wide: true, fill: true },
  "stat-band": { node: <StatBandDefault />, wide: true, fill: true },
  "faq-list": { node: <FaqListDefault />, wide: true, fill: true },
  "cta-band": { node: <CtaBandDefault />, wide: true, fill: true },
  "quote-wall": { node: <QuoteWallDefault />, wide: true, fill: true },
  "halftone-image": { node: <HalftoneImageDefault />, wide: true, fill: true },
  "arc-glow": { node: <ArcGlowDefault />, wide: true, fill: true },
  "dot-numerals": { node: <DotNumeralsDefault /> },
  "segmented-control": { node: <SegmentedControlDefault /> },
  "morph-matrix": { node: <MorphMatrixDefault /> },
  "prompt-composer": { node: <PromptComposerDefault />, wide: true, fill: true, menusUp: true },
  "match-verdict": { node: <MatchVerdictDefault /> },
  "change-feed": { node: <ChangeFeedDefault /> },
  "source-chips": { node: <SourceChipsDefault /> },
};

/** Blocks that already run full size on this page: their tiles point there instead. */
const IN_PAGE: Partial<Record<string, { href: string; label: string }>> = {
  "ruled-hero": { href: "#main", label: "Running at the top of this page" },
  "index-footer": { href: "#site-footer", label: "Running at the bottom of this page" },
};

const PRINCIPLES = [
  {
    title: "One set of tokens",
    body: "Every colour, radius and text style comes from one CSS file. Light and dark are designed separately, and every text pair is measured at 4.5:1 or better.",
  },
  {
    title: "Motion that behaves",
    body: "Only transform and opacity move. Effects pause off-screen and in hidden tabs, and reduced motion gets a still frame or a plain swap.",
  },
  {
    title: "Keyboard first",
    body: "Native buttons, links and details elements. A visible focus ring on every control, and live regions only for changes you caused.",
  },
  {
    title: "Source you own",
    body: "Each component is one file. Copy it into your app, change what you like, and keep it. No runtime to install and no lock in.",
  },
];

const FAQ = [
  {
    q: "What do I need to use Helvane?",
    a: "React 19 and Tailwind CSS 4. Some components also use Motion for animation and Rune Icons for icons. The README lists the exact steps.",
  },
  {
    q: "How do I install a component?",
    a: "For now, copy the token file, the cn() helper and the component file into your project. A shadcn compatible registry is planned, so a single command will do this later.",
  },
  {
    q: "Does it work in dark mode?",
    a: "Yes. Set data-theme=\"dark\" or the dark class on any ancestor. Every component reads semantic tokens, so no component code changes between themes.",
  },
  {
    q: "Is it accessible?",
    a: "The target is WCAG 2.2 AA. Components support the keyboard, respect reduced motion and never use colour as the only signal. Screen reader testing on real devices is still in progress.",
  },
  {
    q: "Will the canvas effects slow my page down?",
    a: "Each effect draws only while it is on screen and the tab is visible, caps the pixel ratio and has a quality setting. On a laptop, Grain Field and Route Grid each use under a millisecond of script time per frame.",
  },
  {
    q: "Is Helvane free?",
    a: "The plan is a free core under the MIT licence, plus a paid Pro tier with deeper components and a Figma kit. Pricing is not decided yet.",
  },
];

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />

        <Tagline />

        <section id="components" tabIndex={-1} aria-labelledby="components-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 outline-none sm:px-6">
          <Eyebrow>Components</Eyebrow>
          <h2 id="components-title" className="display-2 mt-3 max-w-2xl">
            {CATALOG.length} pieces, <span className="text-fg-muted">one system.</span>
          </h2>
          <p className="body-5 mt-4 max-w-xl text-pretty text-fg-muted">
            Every preview below is the real component, running live. Open any of them to see it full size with a light and dark switch.
          </p>
          <CategoryIndex />
          <div className="mt-12 flex flex-col gap-24">
            {CATEGORIES.map((category) => (
              <Category key={category.id} id={category.id} name={category.name} summary={category.summary} />
            ))}
          </div>
        </section>

        <section id="principles" tabIndex={-1} aria-labelledby="principles-title" className="border-border border-t outline-none">
          <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
            <Eyebrow>Principles</Eyebrow>
            <h2 id="principles-title" className="display-2 mt-3 max-w-2xl">
              Rules that hold <span className="text-fg-muted">across every piece.</span>
            </h2>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {PRINCIPLES.map((p, i) => (
                <li key={p.title} className="reveal bg-surface p-6">
                  <span className="label-mono text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="title-3 mt-6">{p.title}</h3>
                  <p className="body-6 mt-2 text-pretty text-fg-muted">{p.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" tabIndex={-1} aria-labelledby="faq-title" className="border-border border-t outline-none">
          <div className="mx-auto grid max-w-6xl scroll-mt-24 gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_2fr]">
            <div>
              <Eyebrow>FAQ</Eyebrow>
              <h2 id="faq-title" className="display-3 mt-3">
                Questions <span className="text-fg-muted">before you copy.</span>
              </h2>
            </div>
            <div className="divide-y divide-border border-border border-y">
              {FAQ.map((item) => (
                <details key={item.q} className="group">
                  <summary className="title-3 flex cursor-pointer list-none items-center justify-between gap-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span aria-hidden className="inline-flex shrink-0 text-fg-subtle transition-transform duration-200 ease-standard group-open:rotate-45">
                      <PlusGlyph />
                    </span>
                  </summary>
                  <p className="body-6 max-w-xl pb-5 text-pretty text-fg-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-title" className="border-border border-t">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-24 sm:px-6 md:flex-row md:items-end md:justify-between">
            <h2 id="cta-title" className="display-2 max-w-xl">
              Start with one component. <span className="text-fg-muted">Keep the rest in reach.</span>
            </h2>
            <a
              href="#components"
              className="title-4 inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-bg transition-transform duration-200 ease-standard hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
            >
              Browse the components
              <span aria-hidden className="inline-flex">
                <ArrowRight size={16} />
              </span>
            </a>
          </div>
        </section>
      </main>

      <IndexFooter
        id="site-footer"
        wordmark="helvane"
        tagline="Calm, precise components for AI products and the pages that sell them."
        columns={CATEGORIES.map((c) => ({
          title: c.name,
          links: CATALOG.filter((i) => i.category === c.id).map((i) => ({ label: i.name, href: `/qa/${i.slug}` })),
        }))}
        legal={[
          { label: "Design rules", href: `${REPO_URL}/blob/main/DESIGN.md` },
          { label: "Product", href: `${REPO_URL}/blob/main/PRODUCT.md` },
          { label: "Source", href: REPO_URL },
        ]}
        copyright="© 2026 Helvane"
        status={{ label: "Early preview · Milestone M0", href: `${REPO_URL}/blob/main/docs/execution-plan.md`, tone: "success" }}
      />
    </>
  );
}

/** The tagline reveal: each word moves from muted to full ink as the section scrolls through. */
function Tagline() {
  const words = "Put any two pieces side by side. They look like they were made together, because they were.".split(" ");
  return (
    <section aria-label="Tagline" className="tagline mx-auto max-w-6xl px-4 py-32 sm:px-6">
      <p className="display-1 max-w-4xl">
        {words.map((word, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static copy, order never changes
          <span key={i} className="tagline-word" style={{ "--i": i, "--n": words.length } as CSSProperties}>
            {word}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}

/** A sticky ruled index of the five groups, with counts, so every group is one click away. */
function CategoryIndex() {
  return (
    <nav aria-label="Component groups" className="sticky top-18 z-30 -mx-4 mt-10 bg-bg px-4 sm:-mx-6 sm:px-6">
      <ol className="flex gap-1 overflow-x-auto border-border border-y py-2 [scrollbar-width:none]">
        {CATEGORIES.map((c, i) => (
          <li key={c.id} className="shrink-0">
            <a
              href={`#group-${c.id}`}
              className="caption-4 inline-flex h-9 items-center gap-2 rounded-control px-3 text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard hover:bg-tone-neutral-fill hover:text-fg aria-[current=true]:bg-tone-neutral-fill aria-[current=true]:text-fg active:scale-[0.96] pointer-coarse:h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="label-mono tabular-nums text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
              {c.name}
              <span className="label-mono tabular-nums text-fg-subtle">{CATALOG.filter((item) => item.category === c.id).length}</span>
            </a>
          </li>
        ))}
      </ol>
      <GroupSpy ids={GROUP_IDS} />
    </nav>
  );
}

const GROUP_IDS = CATEGORIES.map((c) => c.id);

function Category({ id, name, summary }: { id: CategoryId; name: string; summary: string }) {
  const items = CATALOG.filter((item) => item.category === id);
  return (
    <div id={`group-${id}`} aria-labelledby={`cat-${id}`} className="scroll-mt-36">
      <div className="flex flex-col gap-2 border-border border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
        <h3 id={`cat-${id}`} className="display-3">
          {name}
        </h3>
        <p className="body-6 max-w-sm text-pretty text-fg-muted sm:text-right">{summary}</p>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const preview = PREVIEWS[item.slug];
          return (
            <li key={item.slug} className={`reveal min-w-0 ${preview?.wide ? "md:col-span-2" : ""}`}>
              <Tile slug={item.slug} name={item.name} summary={item.summary} inPage={IN_PAGE[item.slug]} grows={preview?.grows} fill={preview?.fill} menusUp={preview?.menusUp}>
                {/* One boundary per demo: React hydrates the tiles one by one and yields between them. */}
                {preview?.node && <Suspense>{preview.node}</Suspense>}
              </Tile>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Tile({
  slug,
  name,
  summary,
  inPage,
  grows,
  fill,
  menusUp,
  children,
}: {
  slug: string;
  name: string;
  summary: string;
  inPage?: { href: string; label: string };
  grows?: boolean;
  fill?: boolean;
  menusUp?: boolean;
  children?: ReactNode;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface">
      {children && (
        <div
          className={`grid flex-1 grid-cols-[minmax(0,1fr)] overflow-hidden border-border border-b bg-bg p-6 sm:p-8 [&>*]:max-w-full ${
            grows ? "min-h-112 items-start justify-items-center" : menusUp ? "min-h-112 items-end justify-items-center" : "min-h-72 place-items-center"
          }`}
        >
          {fill ? <div className="grid w-full justify-items-center [&>*]:w-full">{children}</div> : children}
        </div>
      )}
      <div className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <h4 className="title-4">{name}</h4>
          <p className="body-6 mt-1 text-pretty text-fg-muted">{summary}</p>
          {inPage && (
            <a
              href={inPage.href}
              className="caption-4 mt-3 inline-flex items-center gap-1.5 rounded-inner text-accent-fg underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {inPage.label}
            </a>
          )}
        </div>
        <Link
          href={`/qa/${slug}`}
          aria-label={`Open ${name}`}
          className="grid size-8 pointer-coarse:size-11 shrink-0 place-items-center rounded-full border border-border text-fg-muted transition-[color,background-color,transform] duration-200 ease-standard hover:bg-tone-neutral-fill hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
        >
          <span aria-hidden className="inline-flex">
            <ArrowUpRight size={14} />
          </span>
        </Link>
      </div>
    </article>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="label-mono text-accent-fg">{children}</p>;
}

/** A hairline plus that turns into a cross when the answer opens. */
function PlusGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}
