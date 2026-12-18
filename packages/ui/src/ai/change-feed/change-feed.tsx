"use client";

import { cn, DURATION, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ComponentProps, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type ChangeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

export interface ChangeItem {
  id: string;
  /** Colour of the status dot. The label carries the meaning. Default `neutral`. */
  tone?: ChangeTone;
  /** The status in one or two words, e.g. "Promised" or "Matched". */
  status: string;
  /** What changed, in one line, e.g. "Orbit Retail promised $12,900 for Friday". Truncates. */
  text: string;
  /** Who or what made the change, e.g. "Tally" or "Mara Okafor". */
  actor?: string;
  /** When, already formatted, e.g. "2h" or "Yesterday". The component does not read the clock. */
  time: string;
  /** Machine-readable time for the `<time>` element, e.g. "2026-12-18T09:14:00Z". */
  dateTime?: string;
}

export interface ChangeFeedProps extends Omit<ComponentProps<"section">, "children" | "title"> {
  /** Newest first. Prepend new changes: they enter at the top. */
  items: ChangeItem[];
  /** Heading. Default "What changed". */
  title?: string;
  /** The start of the period, shown after the title, e.g. "Monday". */
  since?: string;
  /** How many rows are visible before the list scrolls. This sets the height. Default 4. */
  rows?: number;
  /** Text shown when `items` is empty. Default "Nothing changed yet." */
  emptyLabel?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** Row height in px (`h-14`, two lines). The list height is `rows` × this. */
const ROW = 56;

/** A new row fades in and settles down 8px. Rows under it slide with a transform. */
const ENTER = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_STANDARD } },
  exit: { opacity: 0, transition: { duration: DURATION.fast, ease: EASE_STANDARD } },
  layout: { duration: DURATION.slow, ease: EASE_STANDARD },
} as const;

const DOT: Record<ChangeTone, string> = {
  neutral: "bg-fg-subtle",
  accent: "bg-accent",
  success: "bg-tone-success-fg",
  warning: "bg-tone-warning-fg",
  danger: "bg-tone-danger-fg",
  info: "bg-tone-info-fg",
};

/* ─────────────────────────────────────────────────────────────────────────
 * ChangeFeed
 *
 * How space is handled: the list has a fixed height (`rows` × 56px) and
 * scrolls inside it. A new row never changes the height of the card, so
 * nothing outside the card moves.
 *
 * Inside the list there are two cases:
 *   at the top      the new row enters above, and the older rows slide down
 *                   by one row (transform only).
 *   scrolled down   the reader stays on the same row: the scroll position
 *                   moves by the height of the new rows in the same frame,
 *                   and a "new" button appears over the list. It returns to
 *                   the top. Nothing animates under the reader.
 * ───────────────────────────────────────────────────────────────────────── */

export function ChangeFeed({
  items,
  title = "What changed",
  since,
  rows = 4,
  emptyLabel = "Nothing changed yet.",
  className,
  ...props
}: ChangeFeedProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const known = useRef<string[]>(items.map((item) => item.id));
  const [unseen, setUnseen] = useState(0);

  // Before paint: if the reader has scrolled, hold their place when rows arrive above.
  useLayoutEffect(() => {
    const el = scroller.current;
    const before = known.current;
    known.current = items.map((item) => item.id);
    if (!el || before.length === 0) return;
    const anchor = known.current.indexOf(before[0] as string);
    if (anchor <= 0 || el.scrollTop <= 0) return;
    el.scrollTop += anchor * ROW;
    setUnseen((count) => count + anchor);
  }, [items]);

  function toTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    scroller.current?.focus({ preventScroll: true });
  }

  const heading = since ? `${title} since ${since}` : title;

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={heading}
        data-slot="change-feed"
        className={cn("relative w-full max-w-120 overflow-hidden rounded-card border border-border bg-surface", className)}
        {...props}
      >
        <header data-slot="change-feed-header" className="flex h-11 items-center gap-2 border-border border-b px-4">
          <h3 className="title-4 min-w-0 truncate text-fg">
            {title}
            {since && <span className="text-fg-muted"> since {since}</span>}
          </h3>
          <span data-slot="change-feed-count" className="label-mono ml-auto shrink-0 text-fg-subtle tabular-nums">
            {items.length} {items.length === 1 ? "change" : "changes"}
          </span>
        </header>

        <div
          ref={scroller}
          // A scrolling region must be reachable by keyboard.
          tabIndex={0}
          role="group"
          aria-label={`${heading}, newest first`}
          data-slot="change-feed-list"
          onScroll={(event) => {
            if (unseen > 0 && event.currentTarget.scrollTop < ROW / 2) setUnseen(0);
          }}
          style={{ height: rows * ROW }}
          className="relative overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {items.length === 0 && (
            <p data-slot="change-feed-empty" className="caption-5 grid h-full place-items-center text-fg-subtle">
              {emptyLabel}
            </p>
          )}
          <ol>
            <AnimatePresence initial={false} mode="popLayout">
              {items.map((item) => (
                <motion.li
                  key={item.id}
                  layout="position"
                  initial={ENTER.initial}
                  animate={ENTER.animate}
                  exit={ENTER.exit}
                  transition={{ layout: ENTER.layout }}
                  data-slot="change-feed-item"
                  className="flex h-14 flex-col justify-center gap-0.5 border-border border-b px-4 last:border-b-0"
                >
                  <Row item={item} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>

        {/* Floats over the list, so it takes no space. It is only reachable while it is shown. */}
        <button
          type="button"
          data-slot="change-feed-new"
          data-state={unseen > 0 ? "shown" : "hidden"}
          inert={unseen === 0}
          aria-hidden={unseen === 0}
          onClick={toTop}
          className={cn(
            "caption-4 absolute top-13 left-1/2 flex h-7 pointer-coarse:h-11 -translate-x-1/2 items-center gap-1 rounded-full bg-fg pr-3 pl-2 text-bg shadow-float outline-none",
            "transition-[opacity,translate,scale] duration-200 ease-standard active:scale-[0.96] motion-reduce:transition-none",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            unseen === 0 && "-translate-y-1 opacity-0 duration-150",
          )}
        >
          <span aria-hidden className="inline-flex shrink-0">
            <ArrowUp size={14} />
          </span>
          {/* The count stays on its last value while the button fades out. */}
          <span className="tabular-nums">{Math.max(unseen, 1)} new</span>
        </button>
      </section>
    </MotionConfig>
  );
}

function Row({ item }: { item: ChangeItem }) {
  return (
    <>
      <p className="flex items-baseline gap-3">
        <span data-slot="change-feed-text" className="body-6 min-w-0 flex-1 truncate text-fg" title={item.text}>
          {item.text}
        </span>
        <time data-slot="change-feed-time" dateTime={item.dateTime} className="caption-5 shrink-0 font-mono text-fg-subtle tabular-nums">
          {item.time}
        </time>
      </p>
      <p className="flex items-center gap-1.5">
        <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[item.tone ?? "neutral"])} />
        <span data-slot="change-feed-status" className="label-mono shrink-0 text-fg-muted">
          {item.status}
        </span>
        {item.actor && (
          <span data-slot="change-feed-actor" className="caption-5 min-w-0 truncate text-fg-subtle">
            <span aria-hidden>· </span>
            <span className="sr-only">by </span>
            {item.actor}
          </span>
        )}
      </p>
    </>
  );
}
