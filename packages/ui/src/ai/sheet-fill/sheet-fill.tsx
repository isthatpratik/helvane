"use client";

import { cn, useEffectCanvas } from "@helvane/core";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type SheetFillStatus = "idle" | "generating" | "done";

/** Badge tones. They map to the `tone-*` tokens. */
export type SheetFillTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

/** One row of data. `id` must be stable and unique. */
export type SheetFillRow = { id: string } & Record<string, unknown>;

export interface SheetFillColumn<T extends SheetFillRow = SheetFillRow> {
  /** The row field this column shows. */
  key: keyof T & string;
  /** Header text, in sentence case. */
  label: string;
  /** `end` for numbers and money. Default `start`. */
  align?: "start" | "end";
  /** Turns the raw value into what the cell shows. Use a fixed locale ("en-US") so server and client match. */
  format?: (value: T[keyof T], row: T) => ReactNode;
  /** Shows the cell as a badge in the returned tone. Colour is never the only signal: the text stays. */
  tone?: (value: T[keyof T], row: T) => SheetFillTone;
  /** Use mono figures, for IDs and dates. Numbers always get tabular figures. */
  mono?: boolean;
}

export interface SheetFillProps<T extends SheetFillRow = SheetFillRow>
  extends Omit<ComponentProps<"section">, "children" | "onKeyDown"> {
  /** Columns in order. The first column is the row header and stays put when the table scrolls sideways. */
  columns: SheetFillColumn<T>[];
  /** The rows the agent writes, in the order they appear. The empty sheet shows one placeholder row for each. */
  rows: T[];
  /** The request shown in the prompt box. */
  prompt: string;
  /** Current status (controlled). */
  status?: SheetFillStatus;
  /** Status on first render (uncontrolled). Default `idle`. */
  defaultStatus?: SheetFillStatus;
  /** Called whenever the status changes, by a button or because the fill finished. */
  onStatusChange?: (status: SheetFillStatus) => void;
  /** Called when the user presses Generate. */
  onGenerate?: () => void;
  /** Called when the user presses Stop or Escape. Gets the number of rows written so far. */
  onStop?: (rowsAdded: number) => void;
  /** Called when the user presses Clear. */
  onClear?: () => void;
  /** Time the agent "reads" before the first row, in ms. Default 1100. */
  thinkDuration?: number;
  /** Time between two rows, in ms. Default 150. */
  rowInterval?: number;
  /** Dot pitch of the wash in CSS px. Larger is cheaper and coarser. Default 5. */
  pitch?: number;
  /** Name of the table for screen readers. Default "Sheet". */
  label?: string;
  /** Caps the height of the table area in px. The header stays visible while the rows scroll. */
  maxHeight?: number;
  /** Status text while the agent reads. Default "Reading the pipeline". */
  thinkingLabel?: string;
  ref?: Ref<HTMLElement>;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** 4×4 ordered-dither matrix. A dot shows when the wash is stronger than its cell's threshold. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Placeholder bar widths, picked per cell so the empty sheet looks hand-filled, not striped. */
const BAR_WIDTHS = ["w-3/5", "w-2/5", "w-4/5", "w-1/2", "w-2/3", "w-1/3"];

const TONE_CLASS: Record<SheetFillTone, string> = {
  neutral: "bg-tone-neutral-fill text-tone-neutral-fg",
  accent: "bg-tone-accent-fill text-tone-accent-fg",
  success: "bg-tone-success-fill text-tone-success-fg",
  warning: "bg-tone-warning-fill text-tone-warning-fg",
  danger: "bg-tone-danger-fill text-tone-danger-fg",
  info: "bg-tone-info-fill text-tone-info-fg",
};

/** Fade of the wash after Stop, and after the last row. */
const WASH_FADE = 240;

/* ─────────────────────────────────────────────────────────────────────────
 * Wash: a band of lime dither that rises from the prompt, then pulls back down
 * and leaves written rows behind its edge.
 * ───────────────────────────────────────────────────────────────────────── */

interface Sweep {
  /** performance.now() at Generate, or 0 when no play is running. */
  start: number;
  think: number;
  interval: number;
  rows: number;
  headerH: number;
  rowH: number;
  /** performance.now() at Stop or at the end, or 0. */
  fadeAt: number;
}

const idleSweep = (): Sweep => ({ start: 0, think: 0, interval: 0, rows: 0, headerH: 0, rowH: 0, fadeAt: 0 });

function easeOut(t: number) {
  return 1 - (1 - t) ** 3;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

export function SheetFill<T extends SheetFillRow>({
  columns,
  rows,
  prompt,
  status: statusProp,
  defaultStatus = "idle",
  onStatusChange,
  onGenerate,
  onStop,
  onClear,
  thinkDuration = 1100,
  rowInterval = 150,
  pitch = 5,
  label = "Sheet",
  maxHeight,
  thinkingLabel = "Reading the pipeline",
  className,
  ref,
  ...props
}: SheetFillProps<T>) {
  const [statusState, setStatusState] = useState<SheetFillStatus>(defaultStatus);
  const status = statusProp ?? statusState;
  const [revealed, setRevealed] = useState(status === "done" ? rows.length : 0);
  const [washOn, setWashOn] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const tableRef = useRef<HTMLTableElement>(null);
  const timers = useRef<number[]>([]);
  const sweep = useRef<Sweep>(idleSweep());
  const revealedRef = useRef(revealed);
  revealedRef.current = revealed;
  const prevStatus = useRef(status);
  const accent = useRef({ color: "", readAt: -1e9 });

  const setStatus = useCallback(
    (next: SheetFillStatus) => {
      setStatusState(next);
      onStatusChange?.(next);
    },
    [onStatusChange],
  );

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const fadeWash = useCallback(() => {
    if (!sweep.current.start) return;
    sweep.current.fadeAt = performance.now();
    timers.current.push(window.setTimeout(() => {
      sweep.current = idleSweep();
      setWashOn(false);
    }, WASH_FADE + 50));
  }, []);

  /* Start the play: timers write rows, the canvas reads `sweep` to follow them. */
  const start = useCallback(() => {
    clearTimers();
    setRevealed(0);
    setAnnouncement("");
    const total = rows.length;
    const finish = () => {
      setAnnouncement(`${total} ${total === 1 ? "row" : "rows"} added`);
      setStatus("done");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(total);
      finish();
      return;
    }

    const table = tableRef.current;
    const head = table?.tHead?.getBoundingClientRect();
    const first = table?.tBodies[0]?.rows[0]?.getBoundingClientRect();
    sweep.current = {
      start: performance.now(),
      think: thinkDuration,
      interval: rowInterval,
      rows: total,
      headerH: head?.height ?? 0,
      rowH: first?.height ?? 36,
      fadeAt: 0,
    };
    setWashOn(true);

    for (let i = 0; i < total; i++) {
      timers.current.push(window.setTimeout(() => setRevealed(i + 1), thinkDuration + i * rowInterval));
    }
    // The wash edge leaves the last row one interval after it is written.
    timers.current.push(window.setTimeout(() => {
      fadeWash();
      finish();
    }, thinkDuration + total * rowInterval));
  }, [clearTimers, fadeWash, rowInterval, rows.length, setStatus, thinkDuration]);

  const stop = useCallback(() => {
    clearTimers();
    fadeWash();
    const n = revealedRef.current;
    setAnnouncement(`Stopped. ${n} of ${rows.length} rows added`);
    setStatus("done");
    onStop?.(n);
  }, [clearTimers, fadeWash, onStop, rows.length, setStatus]);

  /* React to status changes, from the buttons or from a controlling parent. */
  useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (prev === status) return;
    if (status === "generating") start();
    else if (status === "idle") {
      clearTimers();
      sweep.current = idleSweep();
      setWashOn(false);
      setRevealed(0);
    } else if (status === "done" && prev === "idle") setRevealed(rows.length);
    else if (status === "done" && prev === "generating" && timers.current.length > 0 && !sweep.current.fadeAt) {
      // A parent ended the play: keep what is written, like Stop.
      clearTimers();
      fadeWash();
    }
  }, [status, start, clearTimers, fadeWash, rows.length]);

  useEffect(() => clearTimers, [clearTimers]);

  const generate = () => {
    onGenerate?.();
    setStatus("generating");
  };
  const clear = () => {
    onClear?.();
    setAnnouncement("");
    setStatus("idle");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape" && status === "generating") {
      e.preventDefault();
      stop();
    }
  };

  /* ── Canvas ── */
  const canvasRef = useEffectCanvas({
    paused: !washOn,
    maxDpr: 1.5,
    draw: ({ ctx, width, height, time }) => {
      ctx.clearRect(0, 0, width, height);
      const s = sweep.current;
      if (!s.start) return;
      const now = performance.now();
      const el = ctx.canvas;
      if (now - accent.current.readAt > 500) {
        accent.current = { color: getComputedStyle(el).getPropertyValue("--hv-color-accent").trim(), readAt: now };
      }

      const elapsed = now - s.start;
      const soft = Math.max(48, height * 0.18);
      let edge: number;
      if (elapsed < s.think) {
        // Rise from the prompt to the header.
        edge = height - (height - s.headerH + soft) * easeOut(elapsed / s.think);
      } else {
        // Pull back down; the edge sits on the top of the next row to write.
        edge = s.headerH + ((elapsed - s.think) / s.interval) * s.rowH;
      }
      const fade = s.fadeAt ? Math.max(0, 1 - (now - s.fadeAt) / WASH_FADE) : 1;
      if (fade <= 0) return;

      const p = Math.max(3, pitch);
      const dot = Math.max(1.5, p * 0.45);
      ctx.fillStyle = accent.current.color || "#9bd13f";
      ctx.globalAlpha = 0.6 * fade;
      const top = Math.max(s.headerH, Math.floor((edge - soft) / p) * p);
      for (let y = top; y < height; y += p) {
        const lead = y < edge ? 1 - (edge - y) / soft : 1;
        const depth = Math.max(0, y - edge) / soft;
        // Strongest at the edge, a quiet tint behind it.
        const band = lead * (0.06 + 0.94 * Math.exp(-depth * 2.4));
        const cy = Math.round(y / p) & 3;
        for (let x = 0; x < width; x += p) {
          const shimmer = 0.8 + 0.2 * Math.sin(x * 0.045 + y * 0.03 - time * 0.005);
          const cx = Math.round(x / p) & 3;
          if (band * shimmer > (BAYER[cy * 4 + cx]! + 0.5) / 16) ctx.fillRect(x, y, dot, dot);
        }
      }
      ctx.globalAlpha = 1;
    },
  });

  /* ── Status line ── */
  const total = rows.length;
  const thinking = status === "generating" && revealed === 0;
  const stopped = status === "done" && revealed < total;
  const statusText =
    status === "idle"
      ? `Empty · ${columns.length} columns`
      : thinking
        ? thinkingLabel
        : status === "generating"
          ? `Row ${revealed} of ${total}`
          : stopped
            ? `Stopped · ${revealed} of ${total} rows`
            : `${total} rows added`;

  return (
    <section
      ref={ref}
      data-slot="sheet-fill"
      data-state={status}
      aria-label={props["aria-label"] ?? label}
      onKeyDown={onKeyDown}
      className={cn("flex w-full flex-col gap-1 rounded-card border border-border bg-surface p-1 text-fg", className)}
      {...props}
    >
      <div
        data-slot="sheet-fill-viewport"
        role="region"
        aria-label={`${label}, scrollable`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users must be able to scroll the table.
        tabIndex={0}
        className="relative overflow-auto rounded-container outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <div className="relative min-w-160">
          <table
            ref={tableRef}
            data-slot="sheet-fill-table"
            aria-busy={status === "generating"}
            className="w-full border-separate border-spacing-0 text-left"
          >
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr>
                {columns.map((col, c) => (
                  <th
                    key={col.key}
                    scope="col"
                    data-slot="sheet-fill-header"
                    className={cn(
                      "caption-5 sticky top-0 z-30 h-9 border-b border-border bg-surface px-3 font-normal whitespace-nowrap text-fg-subtle",
                      col.align === "end" && "text-right",
                      c === 0 && "left-0 z-40",
                    )}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => {
                const on = r < revealed;
                return (
                  <tr key={row.id} data-slot="sheet-fill-row" data-state={on ? "filled" : "empty"}>
                    {columns.map((col, c) => {
                      const Cell = c === 0 ? "th" : "td";
                      const value = row[col.key];
                      const shown = col.format ? col.format(value, row) : (value as ReactNode);
                      const tone = col.tone?.(value, row);
                      return (
                        <Cell
                          key={col.key}
                          scope={c === 0 ? "row" : undefined}
                          data-slot="sheet-fill-cell"
                          className={cn(
                            "body-6 h-9 border-b border-border px-3 font-normal whitespace-nowrap",
                            r === rows.length - 1 && "border-transparent",
                            c === 0 && "sticky left-0 z-10 bg-surface text-fg",
                            c > 0 && "text-fg-muted",
                          )}
                        >
                          <span className="grid items-center">
                            {/* Placeholder bar: holds the row's place, fades as the value lands. */}
                            <span
                              aria-hidden
                              data-slot="sheet-fill-placeholder"
                              className={cn(
                                "col-start-1 row-start-1 h-2 rounded-inner bg-fg-faint transition-opacity ease-standard motion-reduce:transition-none",
                                BAR_WIDTHS[(r * 5 + c * 3) % BAR_WIDTHS.length],
                                col.align === "end" && "justify-self-end",
                                on ? "opacity-0 duration-150" : "opacity-60 duration-300",
                              )}
                            />
                            {/* The value. `filter` (blur) animates on purpose: the value resolves out of the wash. */}
                            <span
                              aria-hidden={!on || undefined}
                              data-slot="sheet-fill-value"
                              className={cn(
                                "col-start-1 row-start-1 min-w-0 tabular-nums transition-[opacity,translate,filter] ease-standard motion-reduce:transition-none",
                                col.align === "end" && "justify-self-end",
                                col.mono && "caption-5 font-mono",
                                on ? "translate-y-0 opacity-100 blur-none duration-300" : "translate-y-1 opacity-0 blur-xs duration-150",
                              )}
                            >
                              {tone ? (
                                <span
                                  data-slot="sheet-fill-badge"
                                  data-tone={tone}
                                  className={cn("caption-4 inline-flex h-5 items-center rounded-inner px-1.5", TONE_CLASS[tone])}
                                >
                                  {shown}
                                </span>
                              ) : (
                                shown
                              )}
                            </span>
                          </span>
                        </Cell>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <canvas
            ref={canvasRef}
            aria-hidden
            data-slot="sheet-fill-wash"
            className="pointer-events-none absolute inset-0 z-20 size-full"
          />
        </div>
      </div>

      <div
        data-slot="sheet-fill-prompt"
        className="flex flex-col gap-3 rounded-container border border-border bg-bg p-3"
      >
        <p className="body-6 text-pretty text-fg">{prompt}</p>
        <div className="flex items-center justify-between gap-3">
          <span data-slot="sheet-fill-status" className="label-mono truncate text-fg-subtle tabular-nums">
            {status === "generating" && (
              <span aria-hidden className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle" />
            )}
            {statusText}
          </span>
          <ActionButton status={status} onGenerate={generate} onStop={stop} onClear={clear} />
        </div>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Action button: one button, three labels stacked in one grid cell so the
 * width never changes. Generate is the ink fill; Stop and Clear are quiet.
 * ───────────────────────────────────────────────────────────────────────── */

function ActionButton({
  status,
  onGenerate,
  onStop,
  onClear,
}: {
  status: SheetFillStatus;
  onGenerate: () => void;
  onStop: () => void;
  onClear: () => void;
}) {
  const action = status === "idle" ? onGenerate : status === "generating" ? onStop : onClear;
  const labels: { key: SheetFillStatus; node: ReactNode }[] = [
    { key: "idle", node: "Generate" },
    {
      key: "generating",
      node: (
        <span className="inline-flex items-center gap-1.5">
          <Spinner />
          Stop
        </span>
      ),
    },
    { key: "done", node: "Clear" },
  ];
  return (
    <button
      type="button"
      data-slot="sheet-fill-action"
      data-state={status}
      onClick={action}
      aria-keyshortcuts={status === "generating" ? "Escape" : undefined}
      className={cn(
        "caption-4 relative grid h-8 shrink-0 cursor-pointer rounded-control border px-3.5 outline-none",
        "transition-[background-color,border-color,color,scale] duration-300 ease-standard active:scale-[0.97]",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "pointer-coarse:h-11 motion-reduce:transition-none",
        status === "idle"
          ? "border-fg bg-fg text-bg hover:bg-fg/85"
          : "border-border bg-surface text-fg hover:border-border-strong",
      )}
    >
      {labels.map((l) => (
        <span
          key={l.key}
          aria-hidden={l.key !== status || undefined}
          className={cn(
            "col-start-1 row-start-1 flex items-center justify-center transition-[opacity,translate] ease-standard motion-reduce:transition-none",
            l.key === status ? "translate-y-0 opacity-100 duration-200" : "translate-y-0.5 opacity-0 duration-150",
          )}
        >
          {l.node}
        </span>
      ))}
    </button>
  );
}

/** A small arc that turns while the agent works. Still under reduced motion. */
function Spinner() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 motion-safe:animate-spin" fill="none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
      <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
