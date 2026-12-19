"use client";

import { cn } from "@helvane/core";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { ArrowUpRight, Check, CircleAlert, RotateCcw, ShieldCheck, X } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * The life of one request.
 * `pending` waits for you, `running` is the action in progress, `approved` is
 * the finished receipt, `rejected` means nothing ran, `error` means the run stopped.
 */
export type ApprovalStatus = "pending" | "running" | "approved" | "rejected" | "error";

export interface ApprovalLine {
  /** `add` and `remove` are diff lines, `context` is an unchanged line, `command` is a shell command. */
  kind: "add" | "remove" | "context" | "command";
  /** The line itself, without a leading +, − or $. */
  text: string;
}

export interface ApprovalPreview {
  /** What the lines belong to, e.g. a file path or "Shell". Shown in mono above the lines. */
  label?: string;
  /** Keep it short: 3–8 lines. Long lines scroll sideways. */
  lines: ApprovalLine[];
}

export interface ApprovalDetail {
  /** Row name, e.g. "Customer". */
  label: string;
  /** Row value, e.g. "Ana Ruiz". */
  value: ReactNode;
  /** Set the value in mono, for IDs and codes. */
  mono?: boolean;
}

export interface ApprovalHighlight {
  /** What the figure is, e.g. "Refund amount". */
  label: string;
  /** The figure, e.g. "$1,240.00". Shown large, with tabular numbers. */
  value: string;
}

export interface ApprovalResult {
  /** Receipt title, e.g. "Refund sent". Default: the request title. */
  title?: string;
  /** One line under the title, e.g. "Ana gets an email with the receipt." */
  description?: string;
  /** Highlight label on the receipt, e.g. "Refunded". Default: the request's label. */
  highlightLabel?: string;
  /** Rows on the receipt. Default: the request's rows. */
  details?: ApprovalDetail[];
  /** How long the run took, e.g. "3.4 s". Default: measured from approve to finish. */
  duration?: string;
}

/** Passed to `run`. Call `step(i)` when the run reaches step `i` of `steps`. */
export interface ApprovalRunContext {
  /** Move the progress line to step `index` (0-based) of `steps`. */
  step: (index: number) => void;
  /** Aborted if the card unmounts during the run. */
  signal: AbortSignal;
}

export interface ApprovalGateProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The action the agent wants to take, e.g. "Refund order #4821". One line. */
  title: string;
  /** Why the agent wants to do it. One or two short sentences. */
  reason?: string;
  /** Who asks, shown in the eyebrow, e.g. "Ledger". Default "Agent". */
  agentName?: string;
  /** One key figure, shown large at the top of the summary. In the receipt it takes the success tone. */
  highlight?: ApprovalHighlight;
  /** Key and value rows that say exactly what will happen. Keep it to 2–5 rows. */
  details?: ApprovalDetail[];
  /** A compact diff or command so you can see exactly what will run. */
  preview?: ApprovalPreview;

  /** Current status (controlled). */
  status?: ApprovalStatus;
  /** Status on first render (uncontrolled). Default `pending`. */
  defaultStatus?: ApprovalStatus;
  /** Called on every status change: approve, reject, run finished, run failed, back. */
  onStatusChange?: (status: ApprovalStatus) => void;

  /** How you confirm. `hold` (default) needs a press and hold, so nothing ships by accident. `click` is one press. */
  confirmMode?: "hold" | "click";
  /** How long Approve must be held, in ms. Never under 400. Default 700. */
  holdDuration?: number;
  /** Label of the approve action. Default "Approve". */
  approveLabel?: string;
  /** Label of the reject action. Default "Reject". */
  rejectLabel?: string;

  /** Named steps the run goes through, e.g. ["Checking the charge", "Issuing the refund"]. Shown one at a time while running. */
  steps?: string[];
  /** The step on show while running (controlled). Use it with `status="running"`. */
  step?: number;
  /**
   * The action itself. Called after approval. Resolve to show the receipt, throw to show the error state.
   * Without `run`, approval goes straight to the receipt.
   */
  run?: (context: ApprovalRunContext) => Promise<ApprovalResult | void>;
  /** Receipt content. A result returned by `run` wins over this. */
  result?: ApprovalResult;
  /** Message for the error state (controlled). A thrown error's message is used otherwise. */
  errorMessage?: string;

  /** Shows an undo button on the receipt, e.g. a rollback. */
  onUndo?: () => void;
  /** Label of the undo button. Default "Undo". */
  undoLabel?: string;
  /** Shows a link to the run's log on the receipt. */
  logHref?: string;
  /** Label of the log link. Default "View log". */
  logLabel?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const HOLD = {
  /** Default hold time. Long enough to be deliberate, short enough not to annoy. */
  duration: 700,
  min: 400,
  /** The fill retracts quickly when the hold is released early. */
  retract: 200,
  /** How long "Keep holding" stays after a tap that was too short. */
  hint: 1600,
} as const;

/** Text that changes with the state fades in once, on mount (keyed by its content). */
const FADE_IN = "transition-[opacity] duration-200 ease-standard starting:opacity-0 motion-reduce:transition-none";

const MARKER: Record<ApprovalLine["kind"], { glyph: string; spoken: string; className: string }> = {
  add: { glyph: "+", spoken: "Added: ", className: "bg-tone-success-fill [&>[data-marker]]:text-tone-success-fg" },
  remove: { glyph: "−", spoken: "Removed: ", className: "bg-tone-danger-fill [&>[data-marker]]:text-tone-danger-fg" },
  context: { glyph: " ", spoken: "", className: "text-fg-muted" },
  command: { glyph: "$", spoken: "Command: ", className: "[&>[data-marker]]:text-fg-subtle" },
};

const BUTTON = cn(
  "caption-4 inline-flex h-10 pointer-coarse:h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-container px-3 outline-none select-none",
  "transition-[background-color,color,scale] duration-150 ease-standard active:scale-[0.97]",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
);
const BUTTON_SECONDARY = cn(BUTTON, "bg-tone-neutral-fill text-fg hover:bg-fg-faint");
const BUTTON_PRIMARY = cn(BUTTON, "bg-fg text-bg");

function formatSeconds(ms: number) {
  return `${(ms / 1000).toFixed(1)} s`;
}

/* ─────────────────────────────────────────────────────────────────────────
 * ApprovalGate
 * ───────────────────────────────────────────────────────────────────────── */

export function ApprovalGate({
  title,
  reason,
  agentName = "Agent",
  highlight,
  details,
  preview,
  status,
  defaultStatus = "pending",
  onStatusChange,
  confirmMode = "hold",
  holdDuration = HOLD.duration,
  approveLabel = "Approve",
  rejectLabel = "Reject",
  steps,
  step,
  run,
  result,
  errorMessage,
  onUndo,
  undoLabel = "Undo",
  logHref,
  logLabel = "View log",
  className,
  ...props
}: ApprovalGateProps) {
  const [inner, setInner] = useState<ApprovalStatus>(defaultStatus);
  const current = status ?? inner;
  const [innerStep, setInnerStep] = useState(0);
  const [runResult, setRunResult] = useState<ApprovalResult | void>(undefined);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [innerError, setInnerError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const titleRef = useRef<HTMLHeadingElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const moveFocus = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const titleId = useId();

  useEffect(() => () => abort.current?.abort(), []);

  // The footer swaps its buttons on every decision. If focus was inside the
  // card, put it on the new footer's first button, or on the title.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const next = footerRef.current?.querySelector<HTMLElement>("button:not([disabled]), a[href]");
    (next ?? titleRef.current)?.focus({ preventScroll: true });
  }, [current]);

  function go(next: ApprovalStatus, message?: string) {
    if (rootRef.current?.contains(document.activeElement)) moveFocus.current = true;
    if (status === undefined) setInner(next);
    onStatusChange?.(next);
    if (message) setAnnouncement(message);
  }

  async function approve() {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setInnerStep(0);
    setInnerError(null);
    setRunResult(undefined);
    setElapsed(null);
    // Timing starts in the event handler, never during render.
    const startedAt = performance.now();

    if (!run) {
      go("approved", `Approved: ${result?.title ?? title}`);
      return;
    }
    go("running", steps?.[0] ? `Approved. ${steps[0]}` : `Approved: ${title}`);
    try {
      const value = await run({
        step: (index) => {
          if (!controller.signal.aborted) setInnerStep(index);
        },
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setRunResult(value);
      setElapsed(performance.now() - startedAt);
      go("approved", `Done: ${value?.title ?? result?.title ?? title}`);
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "The run stopped.";
      setInnerError(message);
      go("error", `Run failed: ${message}`);
    }
  }

  const receipt: ApprovalResult = { ...result, ...(runResult || {}) };
  const done = current === "approved";
  const running = current === "running";
  const failed = current === "error";
  const rejected = current === "rejected";
  const shownTitle = done ? (receipt.title ?? title) : title;
  const shownReason = done ? (receipt.description ?? reason) : reason;
  const shownDetails = done ? (receipt.details ?? details) : details;
  const stepIndex = Math.min(step ?? innerStep, Math.max((steps?.length ?? 1) - 1, 0));
  const duration = receipt.duration ?? (elapsed === null ? undefined : formatSeconds(elapsed));
  const message = errorMessage ?? innerError ?? "The run stopped before it finished.";
  const hasSummary = !!highlight || (shownDetails && shownDetails.length > 0) || (preview && preview.lines.length > 0);

  const eyebrow = {
    pending: { icon: <ShieldCheck size={14} />, text: `${agentName} needs approval`, tone: "text-tone-accent-fg" },
    running: { icon: <Spinner />, text: `${agentName} is working`, tone: "text-fg-muted" },
    approved: { icon: <Check size={14} />, text: "Done", tone: "text-tone-success-fg" },
    rejected: { icon: <X size={14} />, text: "Rejected", tone: "text-fg-muted" },
    error: { icon: <CircleAlert size={14} />, text: "Run stopped", tone: "text-tone-danger-fg" },
  }[current];

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      aria-busy={running || undefined}
      data-slot="approval-gate"
      data-state={current}
      // 20px card with 8px padding: the summary well and the buttons take 12px.
      className={cn(
        "relative isolate w-full max-w-120 overflow-hidden rounded-overlay border border-border bg-surface p-2",
        className,
      )}
      {...props}
    >
      <Glow state={current} />

      <div
        data-slot="approval-gate-body"
        inert={running || failed}
        className={cn(
          // `filter` animates on purpose: the soft blur is the "working" signal from the
          // reference. It is short, runs once per decision and is cut under reduced motion.
          "transition-[filter,opacity] duration-300 ease-standard motion-reduce:transition-none",
          (running || failed) && "opacity-50 blur-[6px]",
          rejected && "opacity-70",
        )}
      >
        <header data-slot="approval-gate-header" className="px-3 pt-2.5 pb-3">
          <p key={current} className={cn("flex items-center gap-2", FADE_IN)}>
            <span aria-hidden className={cn("inline-flex shrink-0", eyebrow.tone)}>
              {eyebrow.icon}
            </span>
            <span className="label-mono text-fg-subtle">{eyebrow.text}</span>
          </p>
          <h3
            ref={titleRef}
            id={titleId}
            key={`t-${shownTitle}`}
            tabIndex={-1}
            data-slot="approval-gate-title"
            className={cn("title-3 mt-3 text-balance text-fg outline-none", FADE_IN)}
          >
            {shownTitle}
          </h3>
          {shownReason && (
            <p
              key={`r-${shownReason}`}
              data-slot="approval-gate-reason"
              className={cn("body-6 mt-1 text-pretty text-fg-muted", FADE_IN)}
            >
              {shownReason}
            </p>
          )}
        </header>

        {hasSummary && (
          <div
            data-slot="approval-gate-summary"
            className="flex flex-col gap-3 rounded-container border border-border bg-surface-raised p-3"
          >
            {highlight && (
              <div data-slot="approval-gate-highlight">
                <p key={`hl-${done}`} className={cn("caption-5 text-fg-muted", FADE_IN)}>
                  {done ? (receipt.highlightLabel ?? highlight.label) : highlight.label}
                </p>
                <p
                  className={cn(
                    "display-3 mt-1 tabular-nums transition-[color] duration-300 ease-standard",
                    done ? "text-tone-success-fg" : "text-fg",
                  )}
                >
                  {highlight.value}
                </p>
              </div>
            )}

            {shownDetails && shownDetails.length > 0 && (
              <dl data-slot="approval-gate-details" className="flex flex-col gap-2">
                {shownDetails.map((row) => (
                  <div key={row.label} data-slot="approval-gate-detail" className="flex items-baseline gap-4">
                    <dt className="caption-5 shrink-0 text-fg-muted">{row.label}</dt>
                    <dd
                      className={cn(
                        "body-6 ml-auto min-w-0 truncate text-right text-fg tabular-nums",
                        row.mono && "caption-5 font-mono",
                      )}
                      title={typeof row.value === "string" ? row.value : undefined}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {preview && preview.lines.length > 0 && <Preview preview={preview} />}
          </div>
        )}
      </div>

      {/* Run status: sits over the blurred body while running or after a failure. */}
      <RunStatus
        state={current}
        label={failed ? message : (steps?.[stepIndex] ?? "Running")}
        position={steps && steps.length > 1 ? `${stepIndex + 1} of ${steps.length}` : undefined}
      />

      <div
        ref={footerRef}
        data-slot="approval-gate-footer"
        className={cn(
          "mt-2 flex min-h-10 pointer-coarse:min-h-11 items-center gap-2",
          "transition-[filter,opacity] duration-300 ease-standard motion-reduce:transition-none",
          running && "opacity-30 blur-[6px]",
        )}
        inert={running}
      >
        {(current === "pending" || running) && (
          <ApprovalActions
            key="pending"
            confirmMode={confirmMode}
            holdDuration={Math.max(holdDuration, HOLD.min)}
            approveLabel={approveLabel}
            rejectLabel={rejectLabel}
            onApprove={approve}
            onReject={() => go("rejected", `Rejected: ${title}. Nothing ran.`)}
          />
        )}

        {done && (
          <div key="done" className={cn("flex w-full items-center gap-2", FADE_IN)}>
            <p className="caption-5 mr-auto px-3 text-fg-subtle">
              {duration ? (
                <>
                  Finished in <span className="tabular-nums">{duration}</span>
                </>
              ) : (
                "Finished"
              )}
            </p>
            {onUndo && (
              <button
                type="button"
                data-slot="approval-gate-undo"
                onClick={onUndo}
                className={cn(BUTTON_SECONDARY, "flex-none")}
              >
                <span aria-hidden className="inline-flex shrink-0">
                  <RotateCcw size={14} />
                </span>
                {undoLabel}
              </button>
            )}
            {logHref && (
              <a href={logHref} data-slot="approval-gate-log" className={cn(BUTTON_SECONDARY, "flex-none")}>
                {logLabel}
                <span aria-hidden className="inline-flex shrink-0 text-fg-muted">
                  <ArrowUpRight size={14} />
                </span>
              </a>
            )}
          </div>
        )}

        {rejected && (
          <div key="rejected" className={cn("flex w-full items-center gap-2", FADE_IN)}>
            <p className="caption-5 mr-auto px-3 text-fg-subtle">Nothing ran. {agentName} was told why.</p>
            <button
              type="button"
              data-slot="approval-gate-reconsider"
              onClick={() => go("pending", `Back to review: ${title}`)}
              className={cn(BUTTON_SECONDARY, "flex-none")}
            >
              Review again
            </button>
          </div>
        )}

        {failed && (
          <div key="error" className={cn("flex w-full items-center gap-2", FADE_IN)}>
            <button
              type="button"
              data-slot="approval-gate-back"
              onClick={() => go("pending", `Back to review: ${title}`)}
              className={BUTTON_SECONDARY}
            >
              Back
            </button>
            <button type="button" data-slot="approval-gate-retry" onClick={approve} className={BUTTON_PRIMARY}>
              <span aria-hidden className="inline-flex shrink-0">
                <RotateCcw size={14} />
              </span>
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Announce only what the user caused: a decision and the end of the run it started. */}
      <div role="status" className="sr-only">
        {announcement}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Glow: a halftone accent field that rises from the bottom edge while the
 * action runs. On finish it keeps rising and dissolves as the receipt lands.
 * Only transform and opacity move. Hidden under reduced motion.
 * ───────────────────────────────────────────────────────────────────────── */

function Glow({ state }: { state: ApprovalStatus }) {
  const position =
    state === "running" ? "translate-y-[25%] opacity-100 duration-500" : state === "approved" ? "-translate-y-1/3 opacity-0 duration-500" : "translate-y-full opacity-0 duration-200";
  return (
    <div
      aria-hidden
      data-slot="approval-gate-glow"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-full transition-[translate,opacity] ease-standard motion-reduce:hidden",
        position,
      )}
    >
      <div
        className={cn("absolute inset-0", state === "running" && "motion-safe:animate-[pulse_2.4s_ease-in-out_infinite]")}
        style={{
          backgroundImage: [
            "radial-gradient(var(--hv-color-accent) 1px, transparent 1.4px)",
            "radial-gradient(120% 80% at 50% 100%, color-mix(in oklab, var(--hv-color-accent) 28%, transparent), transparent 70%)",
          ].join(","),
          backgroundSize: "6px 6px, 100% 100%",
          maskImage: "linear-gradient(to top, black 0%, transparent 75%)",
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * RunStatus: spinner and the named step, or the error message.
 * ───────────────────────────────────────────────────────────────────────── */

function RunStatus({ state, label, position }: { state: ApprovalStatus; label: string; position?: string }) {
  const shown = state === "running" || state === "error";
  return (
    <div
      data-slot="approval-gate-run"
      data-state={state === "error" ? "error" : "running"}
      aria-hidden={!shown}
      className={cn(
        "pointer-events-none absolute inset-x-6 top-0 bottom-14 grid place-items-center",
        "transition-[opacity] ease-standard motion-reduce:transition-none",
        shown ? "opacity-100 delay-100 duration-200" : "opacity-0 duration-150",
      )}
    >
      {shown && (
        <div key={label} className={cn("flex max-w-full flex-col items-center gap-1 text-center", FADE_IN)}>
          <p className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn("inline-flex shrink-0", state === "error" ? "text-tone-danger-fg" : "text-fg-muted")}
            >
              {state === "error" ? <CircleAlert size={14} /> : <Spinner />}
            </span>
            <span className="title-4 text-pretty text-fg">
              {state === "error" ? label : `${label}…`}
            </span>
          </p>
          {state === "running" && position && (
            <span className="label-mono text-fg-subtle tabular-nums">Step {position}</span>
          )}
        </div>
      )}
    </div>
  );
}

/** A 14px arc. It turns while running and stays still under reduced motion. */
function Spinner() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      data-slot="approval-gate-spinner"
      className="motion-safe:animate-spin"
    >
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M12.5 7A5.5 5.5 0 0 0 7 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Preview: diff or command lines.
 * The +, − and $ markers carry the meaning, the tone tint only supports it.
 * ───────────────────────────────────────────────────────────────────────── */

function Preview({ preview }: { preview: ApprovalPreview }) {
  return (
    <figure
      data-slot="approval-gate-preview"
      // Inside the 12px well with 12px padding, the nested code box takes the smaller control radius.
      className="overflow-hidden rounded-control border border-border bg-surface"
    >
      {preview.label && (
        <figcaption
          data-slot="approval-gate-preview-label"
          className="caption-5 truncate px-3 pt-2 font-mono text-fg-subtle"
          title={preview.label}
        >
          {preview.label}
        </figcaption>
      )}
      <pre className="caption-5 overflow-x-auto py-2 font-mono text-fg">
        <code className="block min-w-max">
          {preview.lines.map((line, i) => {
            const marker = MARKER[line.kind];
            return (
              <span
                // Lines have no stable id and never reorder.
                key={i}
                data-slot="approval-gate-line"
                data-kind={line.kind}
                className={cn("flex gap-3 px-3", marker.className)}
              >
                <span data-marker aria-hidden className="w-2 shrink-0 select-none text-center">
                  {marker.glyph}
                </span>
                {marker.spoken && <span className="sr-only">{marker.spoken}</span>}
                <span className="whitespace-pre">{line.text || " "}</span>
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Actions: Reject is a plain button. Approve is held (default) or clicked.
 *
 * Hold paths:
 *   pointer   press and hold; releasing or leaving the button early cancels.
 *   keyboard  hold Space or Enter; releasing early cancels.
 *   assistive tech  a click with no pointer or key press behind it (detail 0)
 *             arms the button; a second activation approves.
 * A setTimeout decides completion, not the fill's transitionend, so it still
 * works when reduced motion removes the transition.
 * ───────────────────────────────────────────────────────────────────────── */

function ApprovalActions({
  confirmMode,
  holdDuration,
  approveLabel,
  rejectLabel,
  onApprove,
  onReject,
}: {
  confirmMode: "hold" | "click";
  holdDuration: number;
  approveLabel: string;
  rejectLabel: string;
  onApprove: () => void;
  onReject: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const [armed, setArmed] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fromKey = useRef(false);
  const hintId = useId();
  const hold = confirmMode === "hold";

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(hintTimer.current);
    },
    [],
  );

  function start() {
    if (holding) return;
    clearTimeout(hintTimer.current);
    setHint(false);
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onApprove();
    }, holdDuration);
  }

  function cancel(showHint: boolean) {
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
    if (showHint) {
      setHint(true);
      hintTimer.current = setTimeout(() => setHint(false), HOLD.hint);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    start();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    // Stop the native click, which would approve without a hold.
    event.preventDefault();
    fromKey.current = true;
    if (!event.repeat) start();
  }

  function onKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    cancel(true);
    // Firefox can still dispatch a click after keyup: ignore it.
    setTimeout(() => {
      fromKey.current = false;
    });
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    // Pointer clicks (detail ≥ 1) and key presses go through the hold path.
    if (event.detail > 0 || fromKey.current) return;
    if (armed) onApprove();
    else setArmed(true);
  }

  const verb = approveLabel.toLowerCase();
  const label = !hold
    ? approveLabel
    : armed
      ? `Confirm: ${verb}`
      : hint
        ? "Keep holding"
        : `Hold to ${verb}`;

  return (
    <>
      <button type="button" data-slot="approval-gate-reject" onClick={onReject} className={BUTTON_SECONDARY}>
        {rejectLabel}
      </button>

      {hold ? (
        <button
          type="button"
          data-slot="approval-gate-approve"
          data-state={holding ? "holding" : armed ? "armed" : "idle"}
          aria-describedby={hintId}
          onPointerDown={onPointerDown}
          onPointerUp={() => cancel(true)}
          onPointerLeave={() => cancel(false)}
          onPointerCancel={() => cancel(false)}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={() => {
            cancel(false);
            setArmed(false);
          }}
          onClick={onClick}
          onContextMenu={(event) => event.preventDefault()}
          className={cn(BUTTON_PRIMARY, "relative isolate touch-manipulation overflow-hidden")}
        >
          {/* The fill is the timer, so it moves linearly while held and retracts fast on release. */}
          <span
            aria-hidden
            data-slot="approval-gate-fill"
            className="absolute inset-0 -z-10 origin-left border-accent border-b-2 bg-bg/20"
            style={{
              transform: holding ? "scaleX(1)" : "scaleX(0)",
              transition: `transform ${holding ? holdDuration : HOLD.retract}ms ${holding ? "linear" : "var(--ease-standard)"}`,
            }}
          />
          <span aria-hidden className="inline-flex shrink-0">
            <Check size={14} />
          </span>
          <span className="truncate">{label}</span>
        </button>
      ) : (
        <button type="button" data-slot="approval-gate-approve" onClick={onApprove} className={BUTTON_PRIMARY}>
          <span aria-hidden className="inline-flex shrink-0">
            <Check size={14} />
          </span>
          <span className="truncate">{label}</span>
        </button>
      )}
      {hold && (
        // Outside the button, so it describes Approve without becoming part of its name.
        <span id={hintId} className="sr-only">
          {armed
            ? "Press again to confirm."
            : `Press and hold Space or Enter for about ${(holdDuration / 1000).toFixed(1)} seconds, or activate the button twice.`}
        </span>
      )}
    </>
  );
}
