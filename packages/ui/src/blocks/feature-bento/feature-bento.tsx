import { cn } from "@helvane/core";
import { ArrowUpRight } from "runeicons-react";
import type { ComponentProps, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Feature Bento
 * A ruled grid of feature cells in mixed widths. The cells share hairlines,
 * like a table: there are no floating cards and no shadows. Each cell has a
 * mono eyebrow, a title, one short line and an optional visual.
 *
 * Server component: no client JavaScript.
 * ───────────────────────────────────────────────────────────────────────── */

/** How much of a row a cell takes on wide screens. */
export type BentoSpan = "third" | "half" | "two-thirds" | "full";

export interface BentoFeature {
  /** Stable key. */
  id: string;
  /** Short mono label above the title, e.g. "Previews". */
  eyebrow?: ReactNode;
  /** The feature in a few words. */
  title: string;
  /** One or two short sentences. */
  description?: ReactNode;
  /** A small illustration under the copy. Mark it `aria-hidden` if it is decorative. */
  visual?: ReactNode;
  /** Width on wide screens. Default "third". Make each row add up to a full row. */
  span?: BentoSpan;
  /** Makes the whole cell one link to this address. */
  href?: string;
}

export interface FeatureBentoProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The cells, in reading order. */
  features: BentoFeature[];
  /** Short mono label above the headline. */
  eyebrow?: ReactNode;
  /** First line of the headline, in the primary text colour. */
  title?: ReactNode;
  /** Second line of the headline, in the muted text colour. */
  titleMuted?: ReactNode;
  /** One or two sentences next to the headline. */
  description?: ReactNode;
  /** Show a running number ("01") before each eyebrow. Default true. */
  numbered?: boolean;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** Two columns from `@2xl`, six from `@5xl`. Literal class names, so Tailwind can see them. */
const SPAN: Record<BentoSpan, string> = {
  third: "@5xl:col-span-2",
  half: "@5xl:col-span-3",
  "two-thirds": "@2xl:col-span-2 @5xl:col-span-4",
  full: "@2xl:col-span-2 @5xl:col-span-6",
};

/* ─────────────────────────────────────────────────────────────────────────
 * FeatureBento
 * ───────────────────────────────────────────────────────────────────────── */

export function FeatureBento({
  features,
  eyebrow,
  title,
  titleMuted,
  description,
  numbered = true,
  className,
  ...props
}: FeatureBentoProps) {
  return (
    <section data-slot="feature-bento" className={cn("@container text-fg", className)} {...props}>
      {(eyebrow || title || description) && (
        <header
          data-slot="feature-bento-header"
          className="grid gap-6 pb-10 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @4xl:items-end @4xl:gap-12 @4xl:pb-12"
        >
          <div className="flex flex-col gap-4">
            {eyebrow && (
              <p data-slot="feature-bento-eyebrow" className="label-mono flex items-center gap-2 text-fg-muted">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 data-slot="feature-bento-title" className="display-3 @3xl:display-2 max-w-2xl">
                <span className="block">{title}</span>
                {titleMuted && <span className="block text-fg-muted">{titleMuted}</span>}
              </h2>
            )}
          </div>
          {description && (
            <p data-slot="feature-bento-description" className="body-5 max-w-md text-pretty text-fg-muted">
              {description}
            </p>
          )}
        </header>
      )}

      {/* The frame draws the outer hairline. Cells draw only their right and bottom edge, and the
          grid hangs 1px out of the frame, so no line is ever doubled and a short row still closes. */}
      <div data-slot="feature-bento-frame" className="overflow-hidden border border-border">
        <ul data-slot="feature-bento-grid" className="-mr-px -mb-px grid grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-6">
          {features.map((feature, i) => (
            <li
              key={feature.id}
              data-slot="feature-bento-cell"
              data-span={feature.span ?? "third"}
              className={cn(
                "group relative flex min-w-0 flex-col gap-6 border-border border-r border-b p-6 @3xl:p-8",
                feature.href && "transition-[background-color] duration-200 ease-standard hover:bg-surface motion-reduce:transition-none",
                SPAN[feature.span ?? "third"],
              )}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <p data-slot="feature-bento-cell-eyebrow" className="label-mono flex items-center gap-2 text-fg-subtle">
                    {numbered && <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>}
                    {numbered && feature.eyebrow && <span aria-hidden className="h-px w-3 bg-border-strong" />}
                    {feature.eyebrow}
                  </p>
                  {feature.href && (
                    <span
                      aria-hidden
                      className="inline-flex shrink-0 text-fg-subtle transition-[color,translate] duration-200 ease-standard group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg motion-reduce:transition-none"
                    >
                      <ArrowUpRight size={16} />
                    </span>
                  )}
                </div>
                <h3 data-slot="feature-bento-cell-title" className="title-3 text-balance">
                  {feature.href ? (
                    <a
                      href={feature.href}
                      className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    >
                      {feature.title}
                    </a>
                  ) : (
                    feature.title
                  )}
                </h3>
                {feature.description && (
                  <p data-slot="feature-bento-cell-description" className="body-6 max-w-md text-pretty text-fg-muted">
                    {feature.description}
                  </p>
                )}
              </div>
              {feature.visual && (
                <div data-slot="feature-bento-cell-visual" className="mt-auto min-w-0">
                  {feature.visual}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
