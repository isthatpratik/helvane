"use client";

import { cn, DURATION, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ComponentProps, memo, type ReactNode, type SyntheticEvent, useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Clock, X } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type ToolCallStatus = "queued" | "running" | "done" | "failed";

export interface ToolCall {
  id: string;
  /** The tool's name, shown in mono, e.g. "read_file". */
  tool: string;
  /** A short summary of the arguments, e.g. "src/billing/totals.ts". Truncated to one line. */
  args?: string;
  status: ToolCallStatus;
  /** How long the call took, in ms. Use for `done` and `failed` calls. */
  durationMs?: number;
  /** When a `running` call started (ms since epoch, e.g. `Date.now()`). Its duration then counts up live. */
  startedAt?: number;
  /** What the tool returned. A string renders as preformatted mono text. Calls with output can expand. */
  output?: ReactNode;
}

export interface ToolCallLedgerProps extends Omit<ComponentProps<"section">, "children"> {
  /** In the order the agent made them, oldest first. New calls animate in at the end. */
  calls: ToolCall[];
  /** Heading of the log. Default "Tool calls". */
  label?: string;
  /** Whether the log is expanded (controlled). */
  open?: boolean;
  /** Whether the log is expanded on first render (uncontrolled). Default true. */
  defaultOpen?: boolean;
  /** Called when the user expands or collapses the log. */
  onOpenChange?: (open: boolean) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** A new row fades in and rises 4px. Removed rows only fade, and faster. */
const ROW = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_STANDARD } },
  exit: { opacity: 0, transition: { duration: DURATION.fast, ease: EASE_STANDARD } },
} as const;

/**
 * Smooth open and close for a <details>. This animates `block-size` (height)
 * on purpose: the user opened or closed the disclosure, and the content below
 * must move with it instead of jumping. It is a CSS transition, so a second
 * click retargets it mid-way. Browsers without `interpolate-size` or
 * `::details-content` open and close in one step, which is the native behaviour.
 */
const DISCLOSURE = cn(
  "[interpolate-size:allow-keywords]",
  "[&::details-content]:block [&::details-content]:overflow-y-clip [&::details-content]:[block-size:0]",
  "[&::details-content]:transition-[block-size,content-visibility] [&::details-content]:transition-discrete",
  "[&::details-content]:duration-200 [&::details-content]:ease-standard",
  "open:[&::details-content]:[block-size:auto] open:[&::details-content]:duration-300",
  "motion-reduce:[&::details-content]:transition-none",
);

/** How often a running call's live duration is redrawn, in ms. */
const TICK = 100;

const STATUS: Record<ToolCallStatus, { label: string; className: string }> = {
  queued: { label: "Queued", className: "text-fg-subtle" },
  running: { label: "Running", className: "text-tone-accent-fg" },
  done: { label: "Done", className: "text-tone-success-fg" },
  failed: { label: "Failed", className: "text-tone-danger-fg" },
};

/* ─────────────────────────────────────────────────────────────────────────
 * ToolCallLedger
 * ───────────────────────────────────────────────────────────────────────── */

export function ToolCallLedger({
  calls,
  label = "Tool calls",
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: ToolCallLedgerProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;

  function onToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    // `toggle` doesn't bubble, but guard anyway: rows are <details> too.
    if (event.target !== event.currentTarget) return;
    const next = event.currentTarget.open;
    if (next === isOpen) return;
    setInner(next);
    onOpenChange?.(next);
  }

  const running = calls.filter((c) => c.status === "running").length;
  const failed = calls.filter((c) => c.status === "failed").length;
  const totalMs = calls.reduce((sum, c) => sum + (c.status === "done" || c.status === "failed" ? (c.durationMs ?? 0) : 0), 0);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={label}
        data-slot="tool-call-ledger"
        data-state={isOpen ? "open" : "closed"}
        className={cn("@container w-full max-w-140 overflow-hidden rounded-card border border-border bg-surface", className)}
        {...props}
      >
        <details open={isOpen} onToggle={onToggle} className={cn("group/ledger", DISCLOSURE)}>
          <summary
            data-slot="tool-call-ledger-header"
            className={cn(
              "flex h-11 cursor-pointer list-none items-center gap-2 px-4 outline-none select-none [&::-webkit-details-marker]:hidden",
              "active:bg-tone-neutral-fill",
              "transition-[background-color] duration-150 ease-standard hover:bg-tone-neutral-fill",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
            )}
          >
            <span
              aria-hidden
              className="inline-flex shrink-0 text-fg-subtle transition-transform duration-150 ease-standard group-open/ledger:rotate-90"
            >
              <ChevronRight size={14} />
            </span>
            <span className="title-4 text-fg">{label}</span>
            <span data-slot="tool-call-ledger-totals" className="caption-5 font-mono text-fg-subtle tabular-nums">
              {calls.length} {calls.length === 1 ? "call" : "calls"} · {formatDuration(totalMs)}
            </span>
            <span className="ml-auto flex items-center gap-3">
              {running > 0 && (
                <span className="caption-4 flex items-center gap-1.5 text-tone-accent-fg">
                  <LiveDot />
                  {running} running
                </span>
              )}
              {failed > 0 && (
                <span className="caption-4 flex items-center gap-1 text-tone-danger-fg">
                  <span aria-hidden className="inline-flex shrink-0">
                    <X size={14} />
                  </span>
                  {failed} failed
                </span>
              )}
            </span>
          </summary>

          {calls.length === 0 && (
            <p data-slot="tool-call-ledger-empty" className="caption-5 border-t border-border px-4 py-3 text-fg-subtle">
              No tool calls yet.
            </p>
          )}
          <ol data-slot="tool-call-ledger-list" className="border-t border-border empty:hidden">
            <AnimatePresence initial={false}>
              {calls.map((call) => (
                <motion.li
                  key={call.id}
                  initial={ROW.initial}
                  animate={ROW.animate}
                  exit={ROW.exit}
                  data-slot="tool-call-ledger-item"
                  data-state={call.status}
                  className="border-b border-border last:border-b-0"
                >
                  <CallRow call={call} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </details>
      </section>
    </MotionConfig>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Rows. A call with output is a <details>, so Enter and Space expand it with
 * no script, and find-in-page can reach the output.
 * ───────────────────────────────────────────────────────────────────────── */

const ROW_CLASS = "flex h-10 pointer-coarse:h-11 items-center gap-3 px-4";

/** Memoised: a new call or a live tick elsewhere doesn't re-render finished rows. */
const CallRow = memo(function CallRow({ call }: { call: ToolCall }) {
  const content = <RowContent call={call} expandable={call.output !== undefined} />;
  if (call.output === undefined) return <div className={ROW_CLASS}>{content}</div>;

  return (
    <details className={cn("group/row", DISCLOSURE)}>
      <summary
        data-slot="tool-call-ledger-trigger"
        className={cn(
          ROW_CLASS,
          "cursor-pointer list-none outline-none [&::-webkit-details-marker]:hidden",
          "transition-[background-color] duration-150 ease-standard hover:bg-tone-neutral-fill",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        )}
      >
        {content}
      </summary>
      <div
        data-slot="tool-call-ledger-output"
        className={cn(
          "px-4 pb-3",
          // Opening fades the output in from 4px above. Only opacity and translate move.
          "transition-[opacity,translate] duration-200 ease-standard starting:-translate-y-1 starting:opacity-0",
          "motion-reduce:transition-[opacity] motion-reduce:starting:translate-y-0",
        )}
      >
        {typeof call.output === "string" ? (
          <pre className="caption-5 max-h-48 overflow-auto rounded-control border border-border bg-surface-raised px-3 py-2 font-mono whitespace-pre-wrap text-fg-muted">
            {call.output}
          </pre>
        ) : (
          call.output
        )}
      </div>
    </details>
  );
});

function RowContent({ call, expandable }: { call: ToolCall; expandable: boolean }) {
  const status = STATUS[call.status];
  return (
    <>
      <span aria-hidden className="grid size-3.5 shrink-0 place-items-center text-fg-subtle">
        {expandable && (
          <span className="inline-flex transition-transform duration-150 ease-standard group-open/row:rotate-90">
            <ChevronRight size={14} />
          </span>
        )}
      </span>
      <span data-slot="tool-call-ledger-tool" className="caption-4 shrink-0 font-mono text-fg">
        {call.tool}
      </span>
      <span
        data-slot="tool-call-ledger-args"
        className="caption-5 min-w-0 flex-1 truncate font-mono text-fg-subtle"
        title={call.args}
      >
        {call.args}
      </span>
      <span
        data-slot="tool-call-ledger-status"
        className={cn("caption-4 relative flex shrink-0 items-center gap-1.5 @sm:w-18", status.className)}
      >
        {/* Keyed, so a status change mounts a new mark and it scales in. */}
        <StatusIcon key={call.status} status={call.status} />
        {/* Narrow containers keep the mark and hide the word; screen readers still get it. */}
        <span className="sr-only @sm:not-sr-only">{status.label}</span>
      </span>
      <span data-slot="tool-call-ledger-duration" className="caption-5 w-12 shrink-0 text-right font-mono text-fg-subtle tabular-nums">
        {call.status === "running" && call.startedAt !== undefined ? (
          <LiveDuration startedAt={call.startedAt} />
        ) : call.durationMs !== undefined && call.status !== "queued" ? (
          formatDuration(call.durationMs)
        ) : (
          <>
            <span aria-hidden>–</span>
            <span className="sr-only">No duration yet</span>
          </>
        )}
      </span>
    </>
  );
}

/** A new mark fades and scales in from its `@starting-style`. */
const MARK_IN =
  "transition-[opacity,scale] duration-200 ease-standard starting:scale-50 starting:opacity-0 motion-reduce:transition-none";

function StatusIcon({ status }: { status: ToolCallStatus }) {
  if (status === "running")
    return (
      <span className={cn("inline-flex shrink-0", MARK_IN)}>
        <LiveDot />
      </span>
    );
  const Icon = status === "done" ? Check : status === "failed" ? X : Clock;
  return (
    <span aria-hidden className={cn("inline-flex shrink-0", MARK_IN)}>
      <Icon size={14} />
    </span>
  );
}

/** The live indicator: a small dot that breathes, with a ring rippling out. Still under reduced motion. */
function LiveDot() {
  return (
    <span aria-hidden data-slot="tool-call-ledger-live" className="relative grid size-3 shrink-0 place-items-center">
      <span className="absolute inset-0.5 rounded-full ring-1 ring-current animate-breathe-ring motion-reduce:animate-none motion-reduce:opacity-0" />
      <span className="size-1.5 rounded-full bg-current animate-breathe motion-reduce:animate-none" />
    </span>
  );
}

/**
 * Counts up while a call runs. It writes to the DOM directly, so a tick never
 * re-renders React, and it stops while the tab is hidden.
 */
function LiveDuration({ startedAt }: { startedAt: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let id: ReturnType<typeof setInterval> | undefined;
    const draw = () => {
      if (ref.current) ref.current.textContent = formatDuration(Date.now() - startedAt);
    };
    const sync = () => {
      clearInterval(id);
      if (document.visibilityState !== "visible") return;
      draw();
      id = setInterval(draw, TICK);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [startedAt]);
  return (
    <span ref={ref} suppressHydrationWarning>
      {formatDuration(Math.max(0, Date.now() - startedAt))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

/** 0.3 s, 2.4 s, 12.0 s, then 1:05 from a minute up. */
function formatDuration(ms: number) {
  const s = Math.max(0, ms) / 1000;
  if (s < 60) return `${s.toFixed(1)} s`;
  const whole = Math.floor(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
