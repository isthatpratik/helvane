"use client";

import { cn, DURATION, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ComponentProps, memo, type SyntheticEvent, useState } from "react";
import { ChevronRight } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type ReasoningStepStatus = "done" | "active" | "pending";

export interface ReasoningStep {
  id: string;
  /** What the agent is doing in this step, e.g. "Read the failing test". One short line. */
  title: string;
  /** Optional detail: what it found or decided. One or two sentences. Hidden while the step is pending. */
  detail?: string;
  /** Sets the step's state directly. Wins over `activeIndex`. */
  status?: ReasoningStepStatus;
}

export interface ReasoningTraceProps extends Omit<ComponentProps<"section">, "children"> {
  /** The steps so far, in order. Append steps as they stream in: new ones fade in. */
  steps: ReasoningStep[];
  /**
   * The step the agent is on. Steps before it are done, steps after it are pending.
   * Leave it out (and set no per-step `status`) when the agent has finished: every step is done.
   */
  activeIndex?: number;
  /** Seconds spent thinking. Shown in the summary once the agent has finished, e.g. "Thought for 12 s". */
  duration?: number;
  /** Whether the steps are shown (controlled). */
  open?: boolean;
  /** Whether the steps are shown on first render (uncontrolled). Default true. */
  defaultOpen?: boolean;
  /** Called when the user expands or collapses the trace. */
  onOpenChange?: (open: boolean) => void;
  /** Name for screen readers. Default "Reasoning". */
  label?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** A streamed step fades in and rises 4px. */
const STEP = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_STANDARD } },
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

const SPOKEN: Record<ReasoningStepStatus, string> = {
  done: "Done: ",
  active: "In progress: ",
  pending: "Next: ",
};

/* ─────────────────────────────────────────────────────────────────────────
 * ReasoningTrace
 * ───────────────────────────────────────────────────────────────────────── */

export function ReasoningTrace({
  steps,
  activeIndex,
  duration,
  open,
  defaultOpen = true,
  onOpenChange,
  label = "Reasoning",
  className,
  ...props
}: ReasoningTraceProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;

  const statuses = steps.map((step, i) => stepStatus(step, i, activeIndex));
  const activeAt = statuses.indexOf("active");
  const thinking = activeAt !== -1 || statuses.includes("pending");

  function onToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    const next = event.currentTarget.open;
    if (next === isOpen) return;
    setInner(next);
    onOpenChange?.(next);
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={label}
        data-slot="reasoning-trace"
        data-state={thinking ? "thinking" : "done"}
        className={cn("w-full max-w-120", className)}
        {...props}
      >
        <details open={isOpen} onToggle={onToggle} className={cn("group/trace", DISCLOSURE)}>
          <summary
            data-slot="reasoning-trace-summary"
            className={cn(
              // 28px tall; the pseudo-element extends the hit area to 40px.
              "relative before:absolute before:inset-x-0 before:-inset-y-1.5 pointer-coarse:before:inset-0",
              "inline-flex h-7 pointer-coarse:h-11 cursor-pointer list-none items-center gap-2 rounded-control pr-2 pl-1 outline-none select-none [&::-webkit-details-marker]:hidden",
              "text-fg-muted transition-[background-color,color,scale] duration-150 ease-standard hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
              "focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            <span
              aria-hidden
              className="inline-flex shrink-0 text-fg-subtle transition-transform duration-150 ease-standard group-open/trace:rotate-90"
            >
              <ChevronRight size={14} />
            </span>
            {thinking ? (
              <span className="body-6">
                Thinking
                <span className="text-fg-subtle tabular-nums">
                  {" "}
                  · step {Math.max(activeAt, 0) + 1}
                  {/* The total is only known when later steps are already listed as pending. */}
                  {statuses.includes("pending") && ` of ${steps.length}`}
                </span>
              </span>
            ) : (
              <span className="body-6">
                {duration !== undefined ? `Thought for ${formatSeconds(duration)}` : "Thought"}
                <span className="text-fg-subtle tabular-nums">
                  {" "}
                  · {steps.length} {steps.length === 1 ? "step" : "steps"}
                </span>
              </span>
            )}
          </summary>

          <ol data-slot="reasoning-trace-steps" className="pt-2 pl-1">
            <AnimatePresence initial={false}>
              {steps.map((step, i) => (
                <motion.li
                  key={step.id}
                  initial={STEP.initial}
                  animate={STEP.animate}
                  exit={STEP.exit}
                  data-slot="reasoning-trace-step"
                  data-state={statuses[i]}
                  aria-current={statuses[i] === "active" ? "step" : undefined}
                  className="relative grid grid-cols-[0.75rem_1fr] gap-x-3 pb-3 last:pb-0"
                >
                  <Step step={step} status={statuses[i] ?? "pending"} last={i === steps.length - 1} />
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
 * Step: a node on the rail, a title and optional detail.
 *
 *   done     filled neutral node, title muted
 *   active   accent node with a ripple, title in full colour
 *   pending  hollow node, title subtle, detail hidden
 *
 * The rail segment under a node is a 1px line that runs to the next node.
 * ───────────────────────────────────────────────────────────────────────── */

const Step = memo(function Step({
  step,
  status,
  last,
}: {
  step: ReasoningStep;
  status: ReasoningStepStatus;
  last: boolean;
}) {
  return (
    <>
      <span aria-hidden className="relative flex justify-center">
        {!last && (
          <span
            data-slot="reasoning-trace-rail"
            className={cn(
              // The rail draws down from its node when the next step arrives.
              "absolute top-4 -bottom-4 w-px origin-top transition-[scale,background-color] duration-300 ease-standard starting:scale-y-0 motion-reduce:transition-none",
              status === "done" ? "bg-border-strong" : "bg-border",
            )}
          />
        )}
        <span data-slot="reasoning-trace-node" className="relative mt-1.5 grid size-2 place-items-center">
          {status === "active" && (
            <span className="absolute -inset-1 rounded-full ring-1 ring-accent animate-breathe-ring motion-reduce:animate-none motion-reduce:opacity-0" />
          )}
          <span
            className={cn(
              "size-2 rounded-full border transition-[background-color,border-color] duration-300 ease-standard",
              status === "done" && "border-fg-subtle bg-fg-subtle",
              status === "active" && "border-accent bg-accent",
              status === "pending" && "border-border-strong bg-surface",
            )}
          />
        </span>
      </span>

      <div className="min-w-0">
        <p
          data-slot="reasoning-trace-title"
          className={cn(
            "body-6 transition-[color] duration-300 ease-standard",
            status === "active" ? "text-fg" : status === "done" ? "text-fg-muted" : "text-fg-subtle",
          )}
        >
          <span className="sr-only">{SPOKEN[status]}</span>
          {step.title}
        </p>
        {step.detail && status !== "pending" && (
          <p
            data-slot="reasoning-trace-detail"
            className="caption-5 mt-0.5 text-pretty text-fg-subtle transition-[opacity] duration-300 ease-standard starting:opacity-0 motion-reduce:transition-none"
          >
            {step.detail}
          </p>
        )}
      </div>
    </>
  );
});

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

function stepStatus(step: ReasoningStep, index: number, activeIndex?: number): ReasoningStepStatus {
  if (step.status) return step.status;
  if (activeIndex === undefined) return "done";
  if (index < activeIndex) return "done";
  return index === activeIndex ? "active" : "pending";
}

/** 8 s, 12 s, then 1 m 05 s from a minute up. */
function formatSeconds(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  return `${Math.floor(s / 60)} m ${String(s % 60).padStart(2, "0")} s`;
}
