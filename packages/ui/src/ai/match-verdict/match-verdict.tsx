"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { ArrowLeftRight, Check, Minus } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type MatchVerdictStatus = "pending" | "accepted" | "review";

export interface MatchSide {
  /** What this side is, e.g. "Bank line" or "Invoice". Shown as a small mono label. */
  label: string;
  /** The main value, e.g. an amount "$4,200.00" or a record name. */
  value: string;
  /** One or two short lines of detail, e.g. a reference and a date. */
  detail?: ReactNode;
}

export interface MatchReason {
  id: string;
  /** Why the agent thinks the two sides belong together, e.g. "Amount fits the agreed plan". */
  text: string;
  /** False when the check did not hold. Default true. */
  met?: boolean;
}

export interface MatchVerdictProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The record the agent started from. */
  left: MatchSide;
  /** The record the agent matched it to. */
  right: MatchSide;
  /** How sure the agent is, 0–100. Shown as a number, a word and a tick meter. */
  confidence: number;
  /** The checks behind the score. Use 2–4. */
  reasons?: MatchReason[];
  /** Heading of the card. Default "Match". */
  title?: string;
  /** One line under the heading, e.g. "$4,200.00 from Northwind Labs Ltd". */
  description?: string;
  /** Who made the match, shown as a small badge, e.g. "Tally". Default "Agent". */
  agentName?: string;
  /** Current decision (controlled). */
  status?: MatchVerdictStatus;
  /** Decision on first render (uncontrolled). Default `pending`. */
  defaultStatus?: MatchVerdictStatus;
  /** Called when the user accepts the match, sends it to review, or undoes that. */
  onStatusChange?: (status: MatchVerdictStatus) => void;
  /** Label of the accept action. Default "Accept match". */
  acceptLabel?: string;
  /** Label of the review action. Default "Review". */
  reviewLabel?: string;
  /** Number of ticks in the meter. Default 24. */
  ticks?: number;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** The score counts to a new value in this time, in ms. */
const TWEEN = 500;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

const BUTTON = cn(
  "caption-4 h-8 pointer-coarse:h-11 shrink-0 rounded-control px-3",
  "transition-[background-color,color,scale] duration-150 ease-standard active:scale-[0.96]",
  FOCUS,
);

/** The word next to the score, so the level never depends on colour or on reading the meter. */
function level(confidence: number) {
  if (confidence >= 90) return "High";
  if (confidence >= 70) return "Medium";
  return "Low";
}

/* ─────────────────────────────────────────────────────────────────────────
 * MatchVerdict
 * ───────────────────────────────────────────────────────────────────────── */

export function MatchVerdict({
  left,
  right,
  confidence,
  reasons = [],
  title = "Match",
  description,
  agentName = "Agent",
  status,
  defaultStatus = "pending",
  onStatusChange,
  acceptLabel = "Accept match",
  reviewLabel = "Review",
  ticks = 24,
  className,
  ...props
}: MatchVerdictProps) {
  const [inner, setInner] = useState<MatchVerdictStatus>(defaultStatus);
  const current = status ?? inner;
  const [announcement, setAnnouncement] = useState("");
  const titleId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  const score = Math.round(Math.min(Math.max(confidence, 0), 100));
  const pending = current === "pending";

  function decide(next: MatchVerdictStatus) {
    // The buttons the user pressed go inert. If focus was on one, move it to the row that replaces them.
    moveFocus.current = !!rootRef.current?.contains(document.activeElement);
    if (status === undefined) setInner(next);
    onStatusChange?.(next);
    setAnnouncement(next === "accepted" ? "Match accepted" : next === "review" ? "Sent to review" : "Decision undone");
  }

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (pending ? acceptRef : undoRef).current?.focus({ preventScroll: true });
  }, [pending]);

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      data-slot="match-verdict"
      data-state={current}
      className={cn("@container w-full max-w-120 rounded-card border border-border bg-surface p-4", className)}
      {...props}
    >
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 id={titleId} data-slot="match-verdict-title" className="title-4 text-fg">
            {title}
          </h3>
          {description && (
            <p data-slot="match-verdict-description" className="caption-5 mt-0.5 truncate text-fg-subtle" title={description}>
              {description}
            </p>
          )}
        </div>
        <span data-slot="match-verdict-agent" className="label-mono shrink-0 rounded-inner border border-border px-1.5 py-0.5 text-fg-muted">
          {agentName}
        </span>
      </header>

      {/* Two records and the link between them. Side by side from 24rem, stacked below. */}
      <div data-slot="match-verdict-pair" className="relative mt-3 grid gap-1.5 @sm:grid-cols-2">
        <Side side={left} />
        <Side side={right} />
        <span
          aria-hidden
          data-slot="match-verdict-link"
          className="absolute top-1/2 left-1/2 grid size-7 -translate-1/2 rotate-90 place-items-center rounded-full border border-border bg-surface text-fg-muted @sm:rotate-0"
        >
          <ArrowLeftRight size={14} />
        </span>
      </div>

      <div className="mt-4 grid gap-x-5 gap-y-3 @sm:grid-cols-[auto_minmax(0,1fr)]">
        <Confidence score={score} ticks={ticks} />
        {reasons.length > 0 && (
          <ul data-slot="match-verdict-reasons" aria-label="Reasons" className="flex flex-col justify-end gap-1">
            {reasons.map((reason) => {
              const met = reason.met !== false;
              return (
                <li key={reason.id} data-state={met ? "met" : "unmet"} className="caption-5 flex items-start gap-1.5">
                  <span aria-hidden className={cn("mt-px inline-flex shrink-0", met ? "text-tone-success-fg" : "text-fg-subtle")}>
                    {met ? <Check size={14} /> : <Minus size={14} />}
                  </span>
                  <span className={cn("text-pretty", met ? "text-fg-muted" : "text-fg-subtle")}>
                    {!met && <span className="sr-only">Not met: </span>}
                    {reason.text}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/*
       * Footer: the actions and the decision share one grid cell, so the card
       * keeps its height when one replaces the other. Both stay mounted and
       * cross-fade with opacity and translate; the hidden one is inert.
       */}
      <footer data-slot="match-verdict-footer" className="mt-4 grid border-border border-t pt-3">
        <div
          data-slot="match-verdict-actions"
          inert={!pending}
          aria-hidden={!pending}
          className={cn(SWAP, "flex items-center justify-end gap-2", !pending && SWAP_OUT)}
        >
          <button
            type="button"
            data-slot="match-verdict-review"
            onClick={() => decide("review")}
            className={cn(BUTTON, "border border-border-strong text-fg-muted hover:bg-tone-neutral-fill hover:text-fg")}
          >
            {reviewLabel}
          </button>
          <button
            ref={acceptRef}
            type="button"
            data-slot="match-verdict-accept"
            onClick={() => decide("accepted")}
            className={cn(BUTTON, "bg-fg text-bg")}
          >
            {acceptLabel}
          </button>
        </div>
        <div
          data-slot="match-verdict-decision"
          inert={pending}
          aria-hidden={pending}
          className={cn(SWAP, "flex items-center gap-2", pending && SWAP_OUT)}
        >
          <span
            aria-hidden
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-inner",
              current === "review" ? "bg-tone-warning-fill text-tone-warning-fg" : "bg-tone-success-fill text-tone-success-fg",
            )}
          >
            {current === "review" ? <Minus size={12} /> : <Check size={12} />}
          </span>
          <span className="caption-4 min-w-0 flex-1 truncate text-fg">
            {current === "review" ? "Sent to review" : "Accepted and posted to the ledger"}
          </span>
          <button
            ref={undoRef}
            type="button"
            data-slot="match-verdict-undo"
            onClick={() => decide("pending")}
            className={cn(BUTTON, "text-fg-muted hover:bg-tone-neutral-fill hover:text-fg")}
          >
            Undo
          </button>
        </div>
      </footer>

      {/* Announce only what the user decided. */}
      <div role="status" className="sr-only">
        {announcement}
      </div>
    </section>
  );
}

/** Both footer rows sit in the same cell. The one that leaves fades faster than the one that arrives. */
const SWAP =
  "col-start-1 row-start-1 min-w-0 transition-[opacity,translate] duration-200 delay-75 ease-standard motion-reduce:transition-none";
const SWAP_OUT = "translate-y-1 opacity-0 delay-0 duration-150";

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

function Side({ side }: { side: MatchSide }) {
  return (
    <div data-slot="match-verdict-side" className="min-w-0 rounded-control bg-surface-raised px-3 py-2.5 @sm:first:pr-5 @sm:nth-2:pl-5">
      <p className="label-mono truncate text-fg-subtle">{side.label}</p>
      <p className="title-3 mt-1 truncate text-fg tabular-nums" title={side.value}>
        {side.value}
      </p>
      {side.detail && <div className="caption-5 mt-0.5 text-pretty text-fg-subtle">{side.detail}</div>}
    </div>
  );
}

/**
 * The score in large tabular figures, a word for the level, and a tick meter.
 * When `score` changes, the figure counts to the new value. The count writes
 * to the DOM directly, so it never re-renders React. Server and first client
 * render both show the final value. Reduced motion is read after mount and
 * skips the count.
 */
function Confidence({ score, ticks }: { score: number; ticks: number }) {
  const figure = useRef<HTMLSpanElement>(null);
  const shown = useRef(score);
  const filled = Math.round((score / 100) * ticks);

  useEffect(() => {
    const from = shown.current;
    if (from === score) return;
    const el = figure.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = score;
      if (el) el.textContent = String(score);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / TWEEN, 1);
      // Ease out, close to the standard curve.
      const eased = 1 - (1 - t) ** 4;
      shown.current = Math.round(from + (score - from) * eased);
      el.textContent = String(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // An interrupted count continues from the number on screen.
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <div data-slot="match-verdict-confidence" className="min-w-0">
      <p className="label-mono text-fg-subtle">Confidence</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="display-2 text-fg tabular-nums" aria-hidden>
          <span ref={figure} data-slot="match-verdict-score">
            {score}
          </span>
          <span className="text-fg-subtle">%</span>
        </span>
        <span className="sr-only">{score} percent, </span>
        <span data-slot="match-verdict-level" className="caption-4 text-fg-muted">
          {level(score)}
        </span>
      </p>
      <div data-slot="match-verdict-meter" aria-hidden className="mt-2 flex h-3 gap-0.5">
        {Array.from({ length: ticks }, (_, i) => (
          <span
            // Ticks are positional and never reorder.
            key={i}
            data-state={i < filled ? "on" : "off"}
            // A colour change, staggered a little so the meter fills from the left.
            style={{ transitionDelay: `${i * 12}ms` }}
            className={cn(
              "w-0.5 rounded-full transition-[background-color] duration-300 ease-standard motion-reduce:transition-none",
              i < filled ? (i === filled - 1 ? "bg-accent" : "bg-fg") : "bg-fg-faint",
            )}
          />
        ))}
      </div>
    </div>
  );
}
