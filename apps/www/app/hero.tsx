import PromptComposerDefault from "@helvane/ui/ai/prompt-composer/examples/default";
import { RuledHero } from "@helvane/ui/blocks/ruled-hero";
import { ArcGlow } from "@helvane/ui/motion/arc-glow";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "runeicons-react";
import { CATALOG, REPO_URL } from "./catalog";

const FEATURED = "prompt-composer";

/**
 * The home hero: copy centred on the cutting mat, a quiet arc of light behind it,
 * and one real component pinned below it as a specimen you can use.
 */
export function Hero() {
  return (
    <ArcGlow color="var(--hv-hero-glow)" intensity={0.75} apex={0.08} quality="medium" className="pt-20">
      <RuledHero
        className="bg-transparent"
        align="center"
        eyebrow={`Helvane · ${CATALOG.length} components`}
        title="Calm interfaces for products that think,"
        titleMuted="and for the page that sells them."
        description="React components for AI products and their marketing pages. One set of tokens, light and dark, with keyboard support and reduced motion in every piece."
        primaryAction={{ label: "Browse the components", href: "#components", icon: <ArrowRight size={16} /> }}
        secondaryAction={{ label: "Read the design rules", href: `${REPO_URL}/blob/main/DESIGN.md` }}
        visual={<Specimen slug={FEATURED} />}
      />
    </ArcGlow>
  );
}

/** One component pinned to the mat, with a specimen tag: index, name and a link to its sheet. */
function Specimen({ slug }: { slug: string }) {
  const index = CATALOG.findIndex((c) => c.slug === slug);
  const item = CATALOG[index];
  if (!item) return null;
  return (
    <figure className="mx-auto mt-4 grid w-full max-w-170 gap-3">
      <figcaption className="flex items-center gap-3">
        <span className="label-mono tabular-nums text-fg-subtle">
          {String(index + 1).padStart(2, "0")} / {CATALOG.length}
        </span>
        <span aria-hidden className="h-px flex-1 bg-border" />
        <Link
          href={`/qa/${slug}`}
          className="caption-4 inline-flex items-center gap-1.5 rounded-inner text-fg-muted transition-colors duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {item.name}
          <span aria-hidden className="inline-flex shrink-0">
            <ArrowUpRight size={14} />
          </span>
        </Link>
      </figcaption>
      <PromptComposerDefault />
    </figure>
  );
}
