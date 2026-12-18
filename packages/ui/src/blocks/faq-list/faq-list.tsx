import { cn } from "@helvane/core";
import { ChevronDown, Plus } from "runeicons-react";
import { type ComponentProps, type ReactNode, useId } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * FAQ List
 * Questions and answers on native <details> and <summary>. The browser gives
 * the keyboard support, the expanded state and find-in-page for closed
 * answers. One shared `name` makes the list exclusive: opening a question
 * closes the others.
 *
 * Server component: no client JavaScript.
 * ───────────────────────────────────────────────────────────────────────── */

export interface FaqItem {
  /** Stable key. */
  id: string;
  /** The question, as the reader would ask it. */
  question: string;
  /** The answer. Start with the answer itself, then the detail. */
  answer: ReactNode;
  /** Open on first render. With `exclusive`, set it on one item only. */
  defaultOpen?: boolean;
}

export interface FaqListProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The questions, most asked first. */
  items: FaqItem[];
  /** First line of the headline. Default "Questions". */
  title?: ReactNode;
  /** Second line of the headline, in the muted text colour. */
  titleMuted?: ReactNode;
  /** A short line under the headline. */
  description?: ReactNode;
  /** Extra content under the description, e.g. a link to support. */
  aside?: ReactNode;
  /** Only one answer open at a time. Default true. */
  exclusive?: boolean;
  /** The marker at the end of each question. Default "plus". */
  icon?: "plus" | "chevron";
}

/* ─────────────────────────────────────────────────────────────────────────
 * Styles
 * Tailwind has no utilities for `::details-content`, so these rules live here.
 * React hoists the block to <head> and keeps one copy per page.
 * ───────────────────────────────────────────────────────────────────────── */

const ITEM = '[data-slot="faq-list-item"]';

/*
 * This is the one place the block animates height (`block-size`), not transform or opacity.
 * Reason: an opening answer must push the next question down, and only a real size change does
 * that. `interpolate-size` lets the height run from 0 to its natural size. It is a progressive
 * enhancement: a browser without it opens and closes the answer at once, with only the fade.
 * Closing (200ms) is shorter than opening (300ms). A second click mid-way reverses the move.
 */
const STYLES = `
@supports selector(::details-content) {
  ${ITEM}::details-content {
    interpolate-size: allow-keywords;
    overflow: clip;
    contain: layout;
  }
  ${ITEM}:not([open])::details-content {
    block-size: 0;
    opacity: 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    ${ITEM}::details-content {
      transition-property: block-size, opacity, content-visibility;
      transition-duration: 200ms;
      transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
      transition-behavior: allow-discrete;
    }
    ${ITEM}[open]::details-content {
      transition-duration: 300ms;
    }
  }
}`;

/* ─────────────────────────────────────────────────────────────────────────
 * FaqList
 * ───────────────────────────────────────────────────────────────────────── */

export function FaqList({
  items,
  title = "Questions",
  titleMuted,
  description,
  aside,
  exclusive = true,
  icon = "plus",
  className,
  ...props
}: FaqListProps) {
  const id = useId();
  const Icon = icon === "plus" ? Plus : ChevronDown;

  return (
    <section
      data-slot="faq-list"
      aria-labelledby={`${id}-title`}
      className={cn("@container text-fg", className)}
      {...props}
    >
      <style href="hv-faq-list" precedence="default">
        {STYLES}
      </style>
      <div className="grid gap-10 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @4xl:gap-16">
        <header data-slot="faq-list-header" className="flex flex-col gap-4">
          <h2 id={`${id}-title`} data-slot="faq-list-title" className="display-3 @3xl:display-2">
            <span className="block">{title}</span>
            {titleMuted && <span className="block text-fg-muted">{titleMuted}</span>}
          </h2>
          {description && (
            <p data-slot="faq-list-description" className="body-5 max-w-sm text-pretty text-fg-muted">
              {description}
            </p>
          )}
          {aside}
        </header>

        <div data-slot="faq-list-items" className="border-border border-t">
          {items.map((item) => (
            <details
              key={item.id}
              data-slot="faq-list-item"
              name={exclusive ? `${id}-faq` : undefined}
              open={item.defaultOpen || undefined}
              className="group border-border border-b"
            >
              <summary
                data-slot="faq-list-question"
                className={cn(
                  "flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 [&::-webkit-details-marker]:hidden",
                  "rounded-inner text-fg outline-none transition-[color] duration-200 ease-standard hover:text-fg-muted group-open:hover:text-fg motion-reduce:transition-none",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                )}
              >
                <h3 className="title-3 text-pretty">{item.question}</h3>
                <span
                  aria-hidden
                  data-slot="faq-list-icon"
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-fg-muted",
                    "transition-[rotate,color,border-color] duration-200 ease-standard group-open:border-border-strong group-open:text-fg motion-reduce:transition-none",
                    icon === "plus" ? "group-open:rotate-45" : "group-open:rotate-180",
                  )}
                >
                  <Icon size={14} />
                </span>
              </summary>
              <div data-slot="faq-list-answer" className="body-5 max-w-xl text-pretty pr-13 pb-6 text-fg-muted">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
