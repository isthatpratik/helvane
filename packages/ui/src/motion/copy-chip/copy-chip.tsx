"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Check, Copy } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type CopyChipState = "idle" | "copied" | "failed";

export interface CopyChipProps extends Omit<ComponentProps<"span">, "children" | "onCopy"> {
  /** The full text. It is what gets copied, even when the chip shows a shortened form. */
  value: string;
  /** What the value is, e.g. "API key". The button is named "Copy API key". Default "value". */
  label?: string;
  /**
   * Shorten long values in the middle: keep `start` characters, an ellipsis, then `end` characters.
   * The full value stays in the tooltip, in the accessible name and on the clipboard.
   */
  truncate?: { start: number; end: number };
  /** Height and text size: sm 28px, md 32px. Default "md". */
  size?: "sm" | "md";
  /** Called after the value reaches the clipboard. */
  onCopy?: (value: string) => void;
  /** Called when the browser refuses the copy. The chip has already selected the text and shown a hint. */
  onCopyError?: (error: unknown) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** How long the check (or the fallback hint) stays before the chip goes back to idle, in ms. */
const HOLD = { copied: 1600, failed: 4000 } as const;

const SIZE = {
  // `after` is the hit area: 40px tall on desktop and 44px on touch. On the left it stops at the gap, so it
  // never covers the value text.
  sm: {
    root: "h-7 gap-1.5 pl-2.5 text-xs",
    button: "size-5 after:-inset-y-2.5 after:-right-2.5 after:-left-1.5 pointer-coarse:after:-inset-y-3 pointer-coarse:after:-right-3",
    icon: 14,
  },
  md: {
    root: "h-8 gap-2 pl-3 text-sm",
    button: "size-6 after:-inset-2 pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-right-2.5",
    icon: 16,
  },
} as const;

/** Shared by every chip on the page, so VoiceOver never skips a repeat of the same words. */
let lastMessage = "";

/* ─────────────────────────────────────────────────────────────────────────
 * CopyChip
 * ───────────────────────────────────────────────────────────────────────── */

export function CopyChip({
  value,
  label = "value",
  truncate,
  size = "md",
  onCopy,
  onCopyError,
  className,
  ...props
}: CopyChipProps) {
  const [state, setState] = useState<CopyChipState>("idle");
  const [message, setMessage] = useState("");
  const [shortcut, setShortcut] = useState("Ctrl+C");
  const valueRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // After a failed copy the chip shows the whole value. Select it, so a manual ⌘C copies all of it.
  useEffect(() => {
    if (state === "failed") selectText(valueRef.current);
  }, [state]);

  const shortened = truncate && value.length > truncate.start + truncate.end + 1;
  // When the copy fails, show the whole value so that a manual ⌘C copies all of it.
  const shown =
    shortened && state !== "failed" ? `${value.slice(0, truncate.start)}…${value.slice(-truncate.end)}` : value;

  function announce(text: string) {
    const next = text === lastMessage ? `${text}\u00a0` : text;
    lastMessage = next;
    setMessage(next);
  }

  function settle(next: CopyChipState) {
    clearTimeout(timerRef.current);
    setState(next);
    if (next === "idle") return setMessage("");
    timerRef.current = setTimeout(() => {
      setState("idle");
      setMessage("");
    }, HOLD[next]);
  }

  async function copy() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard is not available here.");
      await navigator.clipboard.writeText(value);
      settle("copied");
      announce("Copied");
      onCopy?.(value);
    } catch (error) {
      const keys = isApple() ? "⌘C" : "Ctrl+C";
      setShortcut(keys);
      settle("failed");
      announce(`Copy failed. Press ${keys} to copy.`);
      onCopyError?.(error);
    }
  }

  const s = SIZE[size];

  return (
    <span
      data-slot="copy-chip"
      data-state={state}
      data-size={size}
      className={cn(
        "group/copy-chip inline-flex max-w-full min-w-0 items-center rounded-control border border-border bg-surface pr-1 font-mono text-fg",
        s.root,
        className,
      )}
      {...props}
    >
      <span
        ref={valueRef}
        data-slot="copy-chip-value"
        title={value}
        className="min-w-0 truncate tabular-nums"
      >
        {shortened && state !== "failed" ? (
          <>
            <span aria-hidden>{shown}</span>
            <span className="sr-only">{value}</span>
          </>
        ) : (
          value
        )}
      </span>

      {state === "failed" && (
        <span data-slot="copy-chip-hint" aria-hidden className="caption-5 shrink-0 font-sans text-fg-subtle">
          Press {shortcut}
        </span>
      )}

      <button
        type="button"
        data-slot="copy-chip-button"
        aria-label={`Copy ${label}`}
        onClick={copy}
        className={cn(
          "relative grid shrink-0 place-items-center rounded-inner text-fg-subtle outline-none",
          "transition-[background-color,color,scale] duration-150 ease-standard",
          "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "after:absolute after:content-['']",
          s.button,
        )}
      >
        <span aria-hidden data-slot="copy-chip-icon" className={cn(ICON, ICON_COPY)}>
          <Copy size={s.icon} />
        </span>
        <span aria-hidden data-slot="copy-chip-icon" className={cn(ICON, ICON_CHECK)}>
          <Check size={s.icon} />
        </span>
      </button>

      {/* Outside the button: a button's children are presentational, so a live region in it may go unread. */}
      <span role="status" data-slot="copy-chip-status" className="sr-only">
        {message}
      </span>
    </span>
  );
}

/*
 * The icon swap. Both icons stay mounted in one grid cell. The one leaving
 * shrinks to 25%, blurs 4px and fades; the one arriving does the reverse.
 * Entrances take 200ms and exits 150ms. With reduced motion, only opacity changes.
 */
const ICON =
  "col-start-1 row-start-1 inline-flex shrink-0 transition-[opacity,scale,filter] ease-standard motion-reduce:transition-opacity";
const ICON_COPY = cn(
  "duration-200",
  "group-data-[state=copied]/copy-chip:opacity-0 group-data-[state=copied]/copy-chip:duration-150",
  "motion-safe:group-data-[state=copied]/copy-chip:scale-25 motion-safe:group-data-[state=copied]/copy-chip:blur-xs",
);
const ICON_CHECK = cn(
  "text-accent-fg opacity-0 duration-150 motion-safe:scale-25 motion-safe:blur-xs",
  "group-data-[state=copied]/copy-chip:opacity-100 group-data-[state=copied]/copy-chip:duration-200",
  "motion-safe:group-data-[state=copied]/copy-chip:scale-100 motion-safe:group-data-[state=copied]/copy-chip:blur-none",
);

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

function selectText(element: HTMLElement | null) {
  const selection = window.getSelection();
  if (!element || !selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
}

function isApple() {
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform;
  return /mac|iphone|ipad/i.test(platform);
}
