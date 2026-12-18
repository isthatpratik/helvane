"use client";

import { cn } from "@helvane/core";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Check, ShieldCheck, X } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type ApprovalStatus = "pending" | "approved" | "rejected";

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

export interface ApprovalGateProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The action the agent wants to take, e.g. "Run the migration on staging". One line. */
  title: string;
  /** Why the agent wants to do it. One or two short sentences. */
  reason?: string;
  /** A compact diff or command so you can see exactly what will happen. */
  preview?: ApprovalPreview;
  /** Current decision (controlled). */
  status?: ApprovalStatus;
  /** Decision on first render (uncontrolled). Default `pending`. */
  defaultStatus?: ApprovalStatus;
  /** Called when the user approves or rejects. */
  onStatusChange?: (status: ApprovalStatus) => void;
  /** How long Approve must be held, in ms. Never under 400. Default 700. */
  holdDuration?: number;
  /** Label of the approve action. Default "Approve". */
  approveLabel?: string;
  /** Label of the reject action. Default "Reject". */
  rejectLabel?: string;
  /** Who asks, shown in the eyebrow, e.g. "Patch". Default "Agent". */
  agentName?: string;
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
  /** How long the "Hold to approve" hint stays after a tap that was too short. */
  hint: 1600,
} as const;

/**
 * The card has two stacked rows: the pending body and the resolved summary.
 * Both stay mounted. A decision collapses one row and opens the other.
 *
 * `grid-template-rows` (a height change) animates here on purpose: the card
 * gets shorter after a decision, and without the tween everything below it
 * would jump in one step. The user caused the change, so the move is expected.
 * It is a CSS transition, so a new decision (or a reset) can interrupt it
 * mid-way and it retargets from where it is. The content swap itself only
 * uses opacity and translate. The row that leaves fades faster (150ms) than
 * the row that arrives (200ms, after a 100ms delay).
 */
const ROW =
  "grid transition-[grid-template-rows] duration-300 ease-standard motion-reduce:transition-none data-[shown=false]:grid-rows-[0fr] data-[shown=true]:grid-rows-[1fr]";
const ROW_BODY = cn(
  "min-h-0 overflow-hidden transition-[opacity,translate] ease-standard motion-reduce:transition-none",
  "group-data-[shown=false]/row:-translate-y-1 group-data-[shown=false]/row:opacity-0 group-data-[shown=false]/row:duration-150",
  "group-data-[shown=true]/row:delay-100 group-data-[shown=true]/row:duration-200",
);

const MARKER: Record<ApprovalLine["kind"], { glyph: string; spoken: string; className: string }> = {
  add: { glyph: "+", spoken: "Added: ", className: "bg-tone-success-fill [&>[data-marker]]:text-tone-success-fg" },
  remove: { glyph: "−", spoken: "Removed: ", className: "bg-tone-danger-fill [&>[data-marker]]:text-tone-danger-fg" },
  context: { glyph: " ", spoken: "", className: "text-fg-muted" },
  command: { glyph: "$", spoken: "Command: ", className: "[&>[data-marker]]:text-fg-subtle" },
};

/* ─────────────────────────────────────────────────────────────────────────
 * ApprovalGate
 * ───────────────────────────────────────────────────────────────────────── */

export function ApprovalGate({
  title,
  reason,
  preview,
  status,
  defaultStatus = "pending",
  onStatusChange,
  holdDuration = HOLD.duration,
  approveLabel = "Approve",
  rejectLabel = "Reject",
  agentName = "Agent",
  className,
  ...props
}: ApprovalGateProps) {
  const [inner, setInner] = useState<ApprovalStatus>(defaultStatus);
  const current = status ?? inner;
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const focusSummary = useRef(false);
  const titleId = useId();
  const pending = current === "pending";
  const [lastDecision, setLastDecision] = useState<Exclude<ApprovalStatus, "pending">>(
    current === "pending" ? "approved" : current,
  );
  if (current !== "pending" && current !== lastDecision) setLastDecision(current);

  // The actions become inert after a decision. If focus was on one, move it to the summary.
  useEffect(() => {
    if (pending || !focusSummary.current) return;
    focusSummary.current = false;
    summaryRef.current?.focus({ preventScroll: true });
  }, [pending]);

  const resolve = useCallback(
    (next: ApprovalStatus) => {
      // If focus was on an action, it would be lost when the actions go inert: move it to the summary.
      focusSummary.current = !!rootRef.current?.contains(document.activeElement);
      if (status === undefined) setInner(next);
      onStatusChange?.(next);
      setAnnouncement(next === "approved" ? `Approved: ${title}` : `Rejected: ${title}`);
    },
    [status, onStatusChange, title],
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      data-slot="approval-gate"
      data-state={current}
      className={cn("w-full max-w-120 rounded-card border border-border bg-surface", className)}
      {...props}
    >
      <div data-slot="approval-gate-pending" data-shown={pending} inert={!pending} aria-hidden={!pending} className={cn(ROW, "group/row")}>
        <div className={ROW_BODY}>
          <div className="p-4">
            <header data-slot="approval-gate-header" className="flex items-center gap-2 text-fg-subtle">
              <span aria-hidden className="inline-flex shrink-0 text-tone-accent-fg">
                <ShieldCheck size={14} />
              </span>
              <span className="label-mono">{agentName} needs approval</span>
            </header>

            <h3 id={pending ? titleId : undefined} data-slot="approval-gate-title" className="title-4 mt-3 text-balance text-fg">
              {title}
            </h3>
            {reason && (
              <p data-slot="approval-gate-reason" className="body-6 mt-1 text-pretty text-fg-muted">
                {reason}
              </p>
            )}

            {preview && preview.lines.length > 0 && <Preview preview={preview} />}

            <ApprovalActions
              holdDuration={Math.max(holdDuration, HOLD.min)}
              approveLabel={approveLabel}
              rejectLabel={rejectLabel}
              onApprove={() => resolve("approved")}
              onReject={() => resolve("rejected")}
            />
          </div>
        </div>
      </div>

      <div data-slot="approval-gate-resolved" data-shown={!pending} inert={pending} aria-hidden={pending} className={cn(ROW, "group/row")}>
        <div className={ROW_BODY}>
          <ResolvedSummary
            ref={summaryRef}
            titleId={pending ? undefined : titleId}
            title={title}
            // While the summary collapses on a reset, it keeps the decision it showed.
            status={current === "pending" ? lastDecision : current}
          />
        </div>
      </div>

      {/* Announce only what the user decided. */}
      <div role="status" className="sr-only">
        {announcement}
      </div>
    </section>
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
      // Inside a 16px card with 16px padding, the nested surface takes the smaller control radius.
      className="mt-3 overflow-hidden rounded-control border border-border bg-surface-raised"
    >
      {preview.label && (
        <figcaption
          data-slot="approval-gate-preview-label"
          className="caption-5 truncate border-b border-border px-3 py-1.5 font-mono text-fg-subtle"
          title={preview.label}
        >
          {preview.label}
        </figcaption>
      )}
      <pre className="caption-5 overflow-x-auto py-1.5 font-mono text-fg">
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
 * Actions: Reject is a plain button, Approve must be held.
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
  holdDuration,
  approveLabel,
  rejectLabel,
  onApprove,
  onReject,
}: {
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

  const label = armed ? `Confirm: ${approveLabel.toLowerCase()}` : approveLabel;

  return (
    <div data-slot="approval-gate-actions" className="mt-4 flex items-center gap-2">
      <p
        id={hintId}
        data-slot="approval-gate-hint"
        className={cn(
          "caption-5 mr-auto text-fg-subtle transition-[color] duration-150 ease-standard",
          hint && "text-fg",
        )}
      >
        {armed ? "Press again to confirm" : `Hold to ${approveLabel.toLowerCase()}`}
        <span className="sr-only">
          {armed
            ? "."
            : `. Press and hold Space or Enter for about ${(holdDuration / 1000).toFixed(1)} seconds, or activate the button twice.`}
        </span>
      </p>

      <button
        type="button"
        data-slot="approval-gate-reject"
        onClick={onReject}
        className={cn(
          "caption-4 h-8 pointer-coarse:h-11 rounded-control border border-border-strong px-3 text-fg-muted outline-none",
          "transition-[background-color,color,scale] duration-150 ease-standard",
          "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        )}
      >
        {rejectLabel}
      </button>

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
        className={cn(
          // The primary action is the inverted ink fill. The accent only marks the hold timer.
          "caption-4 relative isolate h-8 pointer-coarse:h-11 touch-manipulation overflow-hidden rounded-control bg-fg px-3 text-bg outline-none select-none",
          "transition-[scale] duration-150 ease-standard active:scale-[0.96]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        )}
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
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="inline-flex shrink-0">
            <Check size={14} />
          </span>
          {label}
        </span>
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Resolved: the card settles into one quiet line.
 * ───────────────────────────────────────────────────────────────────────── */

function ResolvedSummary({
  ref,
  titleId,
  title,
  status,
}: {
  ref: Ref<HTMLDivElement>;
  titleId: string | undefined;
  title: string;
  status: Exclude<ApprovalStatus, "pending">;
}) {
  const approved = status === "approved";
  const Icon = approved ? Check : X;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot="approval-gate-summary"
      className="flex items-center gap-2 rounded-card px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <span
        aria-hidden
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-inner",
          approved ? "bg-tone-success-fill text-tone-success-fg" : "bg-tone-neutral-fill text-tone-neutral-fg",
        )}
      >
        <Icon size={12} />
      </span>
      <span className={cn("caption-4 shrink-0", approved ? "text-tone-success-fg" : "text-fg-muted")}>
        {approved ? "Approved" : "Rejected"}
      </span>
      <h3 id={titleId} className="body-6 min-w-0 truncate text-fg-muted" title={title}>
        {title}
      </h3>
    </div>
  );
}
