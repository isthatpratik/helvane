import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "runeicons-react";
import { CATALOG, CATEGORIES } from "../catalog";

export const metadata: Metadata = {
  title: "Components",
  description: `All ${CATALOG.length} Helvane components, grouped by what they are for.`,
};

/** The overview: every component, grouped, with one sentence each. Each card opens the component's page. */
export default function ComponentsIndex() {
  return (
    <>
      <header className="grid gap-4">
        <h1 className="display-2">Components</h1>
        <p className="body-5 max-w-2xl text-pretty text-fg-muted">
          {CATALOG.length} components in {CATEGORIES.length} groups. Each page shows the component running, its code, the
          steps to add it to your project, and the parts you can restyle.
        </p>
      </header>

      <div className="mt-16 grid gap-16">
        {CATEGORIES.map((cat) => {
          const items = CATALOG.filter((c) => c.category === cat.id);
          return (
            <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="scroll-mt-28">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 id={`${cat.id}-title`} className="display-3">
                  {cat.name}
                </h2>
                <span className="caption-5 text-fg-subtle tabular-nums">{items.length}</span>
              </div>
              <p className="body-6 mt-2 max-w-xl text-pretty text-fg-muted">{cat.summary}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/components/${c.slug}`}
                      className="group grid h-full content-start gap-1 rounded-container border border-border bg-surface p-4 transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="title-4 flex items-center justify-between gap-3">
                        {c.name}
                        <span aria-hidden className="inline-flex text-fg-subtle opacity-0 transition-[opacity,translate] duration-200 ease-standard group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100">
                          <ArrowRight size={14} />
                        </span>
                      </span>
                      <span className="body-6 text-pretty text-fg-muted">{c.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
