"use client";

import { cn } from "@helvane/core";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "runeicons-react";

interface CopyButtonProps {
  /** Copy the text of the element with this id. The source stays in the HTML once, not twice. */
  target?: string;
  /** Or copy this text. */
  value?: string;
  /** Visible label. Without it the button shows only the icon and uses `name` as its accessible name. */
  children?: string;
  /** What is copied, for the accessible name, for example "example code". */
  name: string;
  /** `ink` is the inverted primary fill; `quiet` is a bordered control. Default `quiet`. */
  tone?: "ink" | "quiet";
  className?: string;
}

const base =
  "relative inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-control caption-4 select-none " +
  "transition-[color,background-color,scale] duration-200 ease-standard active:scale-[0.96] motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
  // 40px hit area on desktop, 44px on touch, without a bigger box.
  "after:absolute after:-inset-1 pointer-coarse:after:-inset-1.5";

/** A button that copies text and shows a check for a moment. */
export function CopyButton({ target, value, children, name, tone = "quiet", className }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const text = value ?? (target ? (document.getElementById(target)?.textContent ?? "") : "");
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }

  return (
    <>
    <button
      type="button"
      onClick={copy}
      data-state={state}
      aria-label={children ? undefined : `Copy ${name}`}
      className={cn(
        base,
        children ? "px-3" : "size-8",
        tone === "ink"
          ? "bg-fg text-bg hover:bg-fg/90"
          : "border border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg",
        className,
      )}
    >
      <span aria-hidden className="relative inline-flex size-3.5 shrink-0">
        <span
          className={cn(
            "absolute inset-0 inline-flex transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none",
            state === "idle" ? "scale-100 opacity-100" : "scale-25 opacity-0",
          )}
        >
          <Copy size={14} />
        </span>
        <span
          className={cn(
            "absolute inset-0 inline-flex transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none",
            state === "idle" ? "scale-25 opacity-0" : "scale-100 opacity-100",
          )}
        >
          <Check size={14} />
        </span>
      </span>
      {children && <span>{children}</span>}
    </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed. Select the text and copy it." : ""}
      </span>
    </>
  );
}
