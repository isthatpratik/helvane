import { Hero } from "./hero";
import ApprovalGateDefault from "@helvane/ui/ai/approval-gate/examples/default";
import PhaseTickerDefault from "@helvane/ui/ai/phase-ticker/examples/default";
import SourceChipsDefault from "@helvane/ui/ai/source-chips/examples/default";
import SheetFillDefault from "@helvane/ui/ai/sheet-fill/examples/default";
import ActionDeckDefault from "@helvane/ui/ai/action-deck/examples/default";
import CapsuleBarsDefault from "@helvane/ui/charts/capsule-bars/examples/default";
import DitherWaveCards from "@helvane/ui/motion/dither-wave/examples/default";
import DotSculptureFeatures from "@helvane/ui/motion/dot-sculpture/examples/default";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { ArrowRight, ArrowUpRight } from "runeicons-react";
import { CATALOG, CATEGORIES } from "./catalog";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";

/**
 * A few pieces chosen to show the range, laid out so each card fits its demo.
 * `span` is the grid placement on wide screens. `fill`: the demo sizes itself to the card width.
 */
const SHOWCASE: { slug: string; node: ReactNode; span: string; fill?: boolean }[] = [
  { slug: "dither-wave", node: <DitherWaveCards />, span: "lg:col-span-12", fill: true },
  { slug: "approval-gate", node: <ApprovalGateDefault />, span: "lg:col-span-5 lg:row-span-2" },
  { slug: "capsule-bars", node: <CapsuleBarsDefault />, span: "lg:col-span-7", fill: true },
  { slug: "phase-ticker", node: <PhaseTickerDefault />, span: "lg:col-span-7", fill: true },
  { slug: "sheet-fill", node: <SheetFillDefault />, span: "lg:col-span-12", fill: true },
  { slug: "source-chips", node: <SourceChipsDefault />, span: "lg:col-span-6", fill: true },
  { slug: "action-deck", node: <ActionDeckDefault />, span: "lg:col-span-6", fill: true },
  { slug: "dot-sculpture", node: <DotSculptureFeatures />, span: "lg:col-span-12", fill: true },
];

const PRINCIPLES = [
  {
    title: "One set of tokens",
    body: "Colour, radius, type and motion come from one CSS file. Light and dark are designed separately, and every text pair passes 4.5:1.",
  },
  {
    title: "Motion with a reason",
    body: "Only transform and opacity animate. Canvas effects stop when they leave the screen, and reduced motion gets a still frame.",
  },
  {
    title: "Works from the keyboard",
    body: "Native buttons, links and dialogs. Every control has a visible focus ring, and screen readers hear only the changes you caused.",
  },
  {
    title: "Code you own",
    body: "Each component is one file. Copy it into your app and change what you need. There is no runtime package to keep up to date.",
  },
];

const FAQ = [
  {
    q: "What do I need to use Helvane?",
    a: "React 19 and Tailwind CSS 4. Some components also use Motion for animation and Rune Icons for icons. Each component page lists exactly what it imports.",
  },
  {
    q: "How do I add a component to my project?",
    a: "Copy the token file and the cn() helper once. Then copy the component file you want. Each component page has the commands and a usage example. A one-command registry is planned.",
  },
  {
    q: "Does it work in dark mode?",
    a: "Yes. Set data-theme=\"dark\" or the dark class on any element. Every component reads the same semantic tokens, so no component code changes between themes.",
  },
  {
    q: "Is it accessible?",
    a: "The target is WCAG 2.2 AA. Components work with the keyboard, respect reduced motion and never use colour as the only signal. Testing with screen readers on real devices is still in progress.",
  },
  {
    q: "Will the canvas effects slow my page down?",
    a: "Each effect draws only while it is on screen and the tab is visible. It caps the pixel ratio and has a quality setting. On a laptop, each one uses less than a millisecond of script time per frame.",
  },
  {
    q: "Is Helvane free?",
    a: "The plan is a free core under the MIT licence and a paid tier with more components and a Figma kit. The licence and pricing are not final yet.",
  },
];

export default function Home() {
  const items = SHOWCASE.map((entry) => ({ ...entry, item: CATALOG.find((c) => c.slug === entry.slug) }));
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />

        <section id="components" tabIndex={-1} aria-labelledby="components-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-32 outline-none sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow>Selected components</Eyebrow>
              <h2 id="components-title" className="display-2 mt-3 max-w-3xl text-balance">
                Eight pieces, running live. <span className="text-fg-muted">Try them here.</span>
              </h2>
            </div>
            <ViewAll />
          </div>
          <ul className="mt-12 grid gap-4 lg:grid-cols-12">
            {items.map(({ slug, node, span, fill, item }) =>
              item ? (
                <li key={slug} className={`reveal min-w-0 ${span}`}>
                  <ShowcaseCard slug={slug} name={item.name} summary={item.summary} category={CATEGORIES.find((c) => c.id === item.category)?.name ?? ""} fill={fill}>
                    {/* One boundary per demo: React hydrates the cards one by one and yields between them. */}
                    <Suspense>{node}</Suspense>
                  </ShowcaseCard>
                </li>
              ) : null,
            )}
          </ul>
        </section>

        <section id="principles" tabIndex={-1} aria-labelledby="principles-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-32 outline-none sm:px-6">
          <Eyebrow>Principles</Eyebrow>
          <h2 id="principles-title" className="display-2 mt-3 max-w-2xl text-balance">
            Four rules, <span className="text-fg-muted">kept in every component.</span>
          </h2>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="reveal grid content-start gap-2">
                <span className="label-mono text-accent-fg tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="title-3 mt-2">{p.title}</h3>
                <p className="body-6 text-pretty text-fg-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" tabIndex={-1} aria-labelledby="faq-title" className="mx-auto grid max-w-6xl scroll-mt-24 gap-12 px-4 pb-32 outline-none sm:px-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2 id="faq-title" className="display-3 mt-3 text-balance">
              Questions <span className="text-fg-muted">before you start.</span>
            </h2>
          </div>
          <div className="divide-y divide-border">
            {FAQ.map((item) => (
              <details key={item.q} name="faq" className="group">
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
        </section>

        <section aria-labelledby="cta-title" className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pb-32 sm:px-6 md:flex-row md:items-end md:justify-between">
          <h2 id="cta-title" className="display-2 max-w-xl text-balance">
            Start with one component. <span className="text-fg-muted">Add the next when you need it.</span>
          </h2>
          <Link
            href="/components"
            className="title-4 inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-fg px-5 text-bg transition-[translate,scale] duration-200 ease-standard hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
          >
            Browse components
            <span aria-hidden className="inline-flex">
              <ArrowRight size={16} />
            </span>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function ViewAll() {
  return (
    <Link
      href="/components"
      className="title-4 group inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-border px-4 text-fg transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      All {CATALOG.length} components
      <span aria-hidden className="inline-flex transition-transform duration-200 ease-standard group-hover:translate-x-0.5">
        <ArrowRight size={16} />
      </span>
    </Link>
  );
}

/**
 * One showcase card: the live demo in an inset well, then a caption that links to its page.
 * The well's radius is the card's minus the 8px gap (16 − 8 = 8), so the corners stay concentric.
 */
function ShowcaseCard({
  slug,
  name,
  summary,
  category,
  fill,
  children,
}: {
  slug: string;
  name: string;
  summary: string;
  category: string;
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="group/card flex h-full flex-col rounded-card border border-border bg-surface p-2">
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-control bg-bg p-6 sm:p-10 [&>*]:max-w-full">
        {fill ? <div className="w-full">{children}</div> : children}
      </div>
      <div className="flex items-center justify-between gap-4 px-3 pt-4 pb-2">
        <div className="min-w-0">
          <h3 className="title-4 flex items-baseline gap-2">
            <Link href={`/components/${slug}`} className="rounded-inner focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {name}
            </Link>
            <span className="caption-5 text-fg-subtle">{category}</span>
          </h3>
          <p className="body-6 mt-0.5 text-pretty text-fg-muted">{summary}</p>
        </div>
        <Link
          href={`/components/${slug}`}
          tabIndex={-1}
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full text-fg-subtle transition-[color,background-color] duration-200 ease-standard hover:bg-tone-neutral-fill hover:text-fg group-hover/card:text-fg pointer-coarse:size-11"
        >
          <ArrowUpRight size={14} />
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
