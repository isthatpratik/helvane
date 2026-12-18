import { cn } from "@helvane/core";
import { HalftoneAvatar } from "@helvane/ui/components/halftone-avatar";
import type { ComponentProps, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Quote Wall
 * Three to six short customer quotes in a ruled grid. The quotes share
 * hairlines, like a table: no cards and no shadows. Each one names the
 * person, their role and their company, with a Halftone Avatar drawn from
 * the name.
 *
 * Server component. It has no motion: quotes are for reading.
 * ───────────────────────────────────────────────────────────────────────── */

export interface Quote {
  /** Stable key. */
  id: string;
  /** What the person said, without quotation marks. Two or three sentences at most. */
  quote: ReactNode;
  /** The person's name. Also draws the avatar. */
  name: string;
  /** Their role, e.g. "Staff engineer". */
  role?: string;
  /** Their company, shown as a mono label above the quote. */
  company?: string;
  /** Your own avatar, e.g. an `<img>`. Replaces the Halftone Avatar. */
  avatar?: ReactNode;
  /** Give this quote two columns and larger type. Use on one quote only. */
  featured?: boolean;
}

export interface QuoteWallProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** Three to six quotes. */
  quotes: Quote[];
  /** Short mono label above the headline. */
  eyebrow?: ReactNode;
  /** First line of the headline. */
  title?: ReactNode;
  /** Second line of the headline, in the muted text colour. */
  titleMuted?: ReactNode;
}

/* ─────────────────────────────────────────────────────────────────────────
 * QuoteWall
 * ───────────────────────────────────────────────────────────────────────── */

export function QuoteWall({ quotes, eyebrow, title, titleMuted, className, ...props }: QuoteWallProps) {
  return (
    <section data-slot="quote-wall" className={cn("@container text-fg", className)} {...props}>
      {(eyebrow || title) && (
        <header data-slot="quote-wall-header" className="flex flex-col gap-4 pb-10 @4xl:pb-12">
          {eyebrow && (
            <p data-slot="quote-wall-eyebrow" className="label-mono flex items-center gap-2 text-fg-muted">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {eyebrow}
            </p>
          )}
          {title && (
            <h2 data-slot="quote-wall-title" className="display-3 @3xl:display-2 max-w-3xl">
              <span className="block">{title}</span>
              {titleMuted && <span className="block text-fg-muted">{titleMuted}</span>}
            </h2>
          )}
        </header>
      )}

      {/* The frame draws the outer hairline. Cells draw only their right and bottom edge, and the
          grid hangs 1px out of the frame, so no line is ever doubled and a short row still closes. */}
      <div data-slot="quote-wall-frame" className="overflow-hidden border border-border">
        <ul data-slot="quote-wall-grid" className="-mr-px -mb-px grid grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {quotes.map((q) => (
            <li
              key={q.id}
              data-slot="quote-wall-item"
              data-featured={q.featured ? "" : undefined}
              className={cn("flex min-w-0 border-border border-r border-b", q.featured && "@2xl:col-span-2")}
            >
              <figure className="flex min-w-0 flex-1 flex-col gap-6 p-6 @3xl:p-8">
                {q.company && (
                  <p data-slot="quote-wall-company" className="label-mono text-fg-subtle">
                    {q.company}
                  </p>
                )}
                <blockquote
                  data-slot="quote-wall-quote"
                  className={cn("text-pretty text-fg", q.featured ? "body-5 @3xl:display-3" : "body-5")}
                >
                  <p>
                    <span aria-hidden className="text-fg-subtle">
                      “
                    </span>
                    {q.quote}
                    <span aria-hidden className="text-fg-subtle">
                      ”
                    </span>
                  </p>
                </blockquote>
                <figcaption data-slot="quote-wall-person" className="mt-auto flex items-center gap-3 pt-2">
                  {q.avatar ?? <HalftoneAvatar name={q.name} size="md" aria-hidden />}
                  <span className="flex min-w-0 flex-col">
                    <span className="title-4 truncate" title={q.name}>
                      {q.name}
                    </span>
                    {q.role && (
                      <span className="caption-5 truncate text-fg-muted" title={q.role}>
                        {q.role}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
