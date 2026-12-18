import { ArcGlow } from "@helvane/ui/motion/arc-glow";
import Link from "next/link";
import { ArrowRight } from "runeicons-react";
import { CATALOG, REPO_URL } from "./catalog";

const STACK = ["React 19", "Tailwind CSS 4", "Light and dark", "Keyboard ready"];

/** The home hero: what Helvane is, who it is for, and one way in. A quiet arc of light sits behind it. */
export function Hero() {
  return (
    <ArcGlow color="var(--hv-hero-glow)" intensity={0.75} apex={0.08} quality="medium">
      <section aria-labelledby="hero-title" className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-36 pb-20 text-center sm:px-6 sm:pt-48 sm:pb-32">
        <p className="label-mono text-fg-muted">{CATALOG.length} components · Copy and own the code</p>
        <h1 id="hero-title" className="display-2 sm:display-1 mt-6 max-w-4xl text-balance">
          Interface pieces for AI products
          <span className="block text-fg-muted">and the sites that sell them.</span>
        </h1>
        <p className="body-5 mt-6 max-w-140 text-pretty text-fg-muted">
          Agent status, approvals, charts, motion and landing page sections. Each one is a single React file on
          shared tokens, so any two of them fit together.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/components"
            className="title-4 inline-flex h-11 items-center gap-2 rounded-full bg-fg px-5 text-bg transition-[translate,scale] duration-200 ease-standard hover:-translate-y-px active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Browse components
            <span aria-hidden className="inline-flex">
              <ArrowRight size={16} />
            </span>
          </Link>
          <a
            href={REPO_URL}
            className="title-4 inline-flex h-11 items-center rounded-full border border-border px-5 text-fg transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            View on GitHub
          </a>
        </div>
        <ul aria-label="Built with" className="caption-5 mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-fg-subtle">
          {STACK.map((item, i) => (
            <li key={item} className="flex items-center gap-4">
              {i > 0 && <span aria-hidden className="size-1 rounded-full bg-border-strong" />}
              {item}
            </li>
          ))}
        </ul>
      </section>
    </ArcGlow>
  );
}
