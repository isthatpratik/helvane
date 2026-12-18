"use client";

import { cn, DURATION, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ComponentProps, useEffect, useRef } from "react";
import { Check, X } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type PhaseTickerStatus = "running" | "done" | "failed";

export interface PhaseTickerProps extends Omit<ComponentProps<"div">, "children"> {
  /** The phases of the task, in order, e.g. ["Plan", "Edit files", "Run tests"]. One segment each. Use 2–8. */
  phases: string[];
  /** Index of the phase in progress. Phases before it are complete. */
  current: number;
  /** `running` ticks the timer, `done` fills every segment, `failed` marks the current phase. Default `running`. */
  status?: PhaseTickerStatus;
  /** When the task started (ms since epoch, e.g. `Date.now()`). The timer counts up from it while running. */
  startedAt?: number;
  /** Elapsed time in ms. Wins over `startedAt`. Use it when your own clock drives the timer, or to show a final time. */
  elapsed?: number;
  /** Name for screen readers. Default "Agent task". */
  label?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const MOTION = {
  /** A finished segment fills from the left. */
  fill: 500,
  /** The current segment's sweep: one pass, then it starts again. */
  sweep: 1.6,
  /** The phase label swaps with a short fade and 4px rise; the old label leaves faster. */
  labelIn: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_STANDARD } },
  labelOut: { opacity: 0, y: -4, transition: { duration: DURATION.fast, ease: EASE_STANDARD } },
} as const;

/** The live timer redraws once a second. */
const TICK = 1000;

/* ─────────────────────────────────────────────────────────────────────────
 * PhaseTicker
 * ───────────────────────────────────────────────────────────────────────── */

export function PhaseTicker({
  phases,
  current,
  status = "running",
  startedAt,
  elapsed,
  label = "Agent task",
  className,
  ...props
}: PhaseTickerProps) {
  const count = phases.length;
  const at = clamp(current, 0, Math.max(count - 1, 0));
  const completed = status === "done" ? count : at;
  const phase = phases[at] ?? "";
  const text = status === "done" ? "Done" : status === "failed" ? `Failed at ${lower(phase)}` : phase;
  const valueText =
    status === "done" ? `All ${count} phases done` : `Phase ${at + 1} of ${count}: ${phase}${status === "failed" ? ", failed" : ""}`;

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="group"
        aria-label={label}
        data-slot="phase-ticker"
        data-state={status}
        className={cn("w-full max-w-120", className)}
        {...props}
      >
        <div className="flex h-5 items-center gap-2">
          <StatusMark status={status} />
          <span className="relative min-w-0 flex-1 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={text}
                initial={{ opacity: 0, y: 4 }}
                animate={MOTION.labelIn}
                exit={MOTION.labelOut}
                data-slot="phase-ticker-label"
                className={cn(
                  "body-6 block truncate",
                  status === "failed" ? "text-tone-danger-fg" : status === "done" ? "text-fg-muted" : "text-fg",
                )}
              >
                {text}
              </motion.span>
            </AnimatePresence>
          </span>
          <span data-slot="phase-ticker-count" aria-hidden className="label-mono shrink-0 text-fg-subtle tabular-nums">
            {status === "done" ? count : at + 1}/{count}
          </span>
          <Clock status={status} startedAt={startedAt} elapsed={elapsed} />
        </div>

        <div
          role="progressbar"
          aria-label={`${label} progress`}
          aria-valuemin={0}
          aria-valuemax={count}
          aria-valuenow={completed}
          aria-valuetext={valueText}
          data-slot="phase-ticker-rule"
          className="mt-2 flex h-1 gap-1"
        >
          {phases.map((name, i) => (
            <Segment
              key={`${i}-${name}`}
              name={name}
              state={i < completed ? "complete" : i === at && status === "running" ? "current" : i === at && status === "failed" ? "failed" : "upcoming"}
            />
          ))}
        </div>

        {/* Only the end of the task is announced; phase changes happen by themselves. */}
        <div role="status" className="sr-only">
          {status === "running" ? "" : text}
        </div>
      </div>
    </MotionConfig>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Segments
 *   complete  fills from the left (scaleX 0 → 1)
 *   current   a short accent sweep runs through it; a still half fill under reduced motion
 *   failed    full, in the danger tone
 *   upcoming  empty track
 * ───────────────────────────────────────────────────────────────────────── */

type SegmentState = "complete" | "current" | "failed" | "upcoming";

function Segment({ state, name }: { state: SegmentState; name: string }) {
  return (
    <span
      data-slot="phase-ticker-segment"
      data-state={state}
      title={name}
      className="relative flex-1 overflow-hidden rounded-full bg-fg-faint"
    >
      <span
        className={cn(
          "absolute inset-0 origin-left rounded-full transition-transform ease-standard motion-reduce:transition-none",
          state === "failed" ? "bg-tone-danger-fg" : "bg-fg-muted",
          state === "complete" || state === "failed" ? "scale-x-100" : "scale-x-0",
        )}
        style={{ transitionDuration: `${MOTION.fill}ms` }}
      />
      {state === "current" && (
        <>
          {/* CSS picks the branch, so server and client markup match. */}
          <span className="absolute inset-y-0 left-0 hidden w-1/2 rounded-full bg-accent motion-reduce:block" />
          <motion.span
            className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-accent motion-reduce:hidden"
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: MOTION.sweep, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY, repeatDelay: 0.2 }}
          />
        </>
      )}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Status mark and clock
 * ───────────────────────────────────────────────────────────────────────── */

function StatusMark({ status }: { status: PhaseTickerStatus }) {
  if (status === "done")
    return (
      <span aria-hidden className="inline-flex shrink-0 text-tone-success-fg">
        <Check size={14} />
      </span>
    );
  if (status === "failed")
    return (
      <span aria-hidden className="inline-flex shrink-0 text-tone-danger-fg">
        <X size={14} />
      </span>
    );
  return (
    <span aria-hidden data-slot="phase-ticker-live" className="relative grid size-3.5 shrink-0 place-items-center text-tone-accent-fg">
      <span className="absolute inset-0.5 rounded-full ring-1 ring-current animate-breathe-ring motion-reduce:animate-none motion-reduce:opacity-0" />
      <span className="size-1.5 rounded-full bg-current animate-breathe motion-reduce:animate-none" />
    </span>
  );
}

/**
 * mm:ss in tabular mono. With `elapsed` it shows that value. With `startedAt`
 * it counts up once a second while running, writing to the DOM directly so a
 * tick never re-renders React, and it stops while the tab is hidden.
 */
function Clock({ status, startedAt, elapsed }: { status: PhaseTickerStatus; startedAt?: number; elapsed?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const live = elapsed === undefined && startedAt !== undefined;

  useEffect(() => {
    if (!live) return;
    const draw = () => {
      if (ref.current) ref.current.textContent = formatClock(Date.now() - startedAt);
    };
    draw();
    // A finished task keeps the time it stopped at.
    if (status !== "running") return;
    let id: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      draw();
      // Land each tick on the next whole second, so the clock never skips or stutters.
      id = setTimeout(tick, TICK - ((Date.now() - startedAt) % TICK));
    };
    const sync = () => {
      clearTimeout(id);
      if (document.visibilityState === "visible") tick();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [live, startedAt, status]);

  if (elapsed === undefined && startedAt === undefined) return null;
  return (
    <span
      ref={ref}
      role="timer"
      aria-label="Elapsed time"
      data-slot="phase-ticker-time"
      suppressHydrationWarning
      className="caption-5 min-w-12 shrink-0 text-right font-mono text-fg-subtle tabular-nums"
    >
      {formatClock(elapsed ?? Date.now() - (startedAt ?? Date.now()))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

/** 02:14, or 1:02:14 from an hour up. */
function formatClock(ms: number) {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mmss = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

/** Lower-case the first letter, so "Run tests" reads "Failed at run tests". */
function lower(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
