"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type KeyboardEvent, useId, useRef, useState } from "react";
import { ArrowUpRight } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface Source {
  id: string;
  /** Title of the page or document, e.g. "Rounding rules for zero-decimal currencies". */
  title: string;
  /** Where the link goes. */
  url: string;
  /** The site shown next to the title, e.g. "docs.stripe.com". Default: the host of `url`. */
  domain?: string;
  /** The passage the answer used. One to three sentences. */
  snippet?: string;
}

export interface SourceChipsProps extends Omit<ComponentProps<"div">, "children"> {
  /** In citation order. Chip numbers start at 1. */
  sources: Source[];
  /** The source whose preview is pinned (controlled). `null` for none. */
  activeId?: string | null;
  /** The pinned source on first render (uncontrolled). Default `null`. */
  defaultActiveId?: string | null;
  /** Called when the user pins or unpins a source. */
  onActiveChange?: (id: string | null) => void;
  /** Name of the group for screen readers, and the eyebrow text. Default "Sources". */
  label?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * SourceChips
 *
 * A row of numbered chips and one preview panel under it. Hover or focus a
 * chip to preview its source; click to pin it. The panel is an inline
 * disclosure, not a floating popover: it cannot be clipped on a narrow
 * screen, and touch users reach it with a tap.
 *
 * Every preview is mounted in the same grid cell, so the panel is always as
 * tall as the tallest preview. Changing the source only cross-fades
 * (opacity and translate), and nothing below the component moves.
 * ───────────────────────────────────────────────────────────────────────── */

export function SourceChips({
  sources,
  activeId,
  defaultActiveId = null,
  onActiveChange,
  label = "Sources",
  className,
  ...props
}: SourceChipsProps) {
  const [inner, setInner] = useState<string | null>(defaultActiveId);
  const pinned = activeId !== undefined ? activeId : inner;
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? pinned;
  const list = useRef<HTMLUListElement>(null);
  const panelId = useId();

  function pin(id: string) {
    const next = pinned === id ? null : id;
    if (activeId === undefined) setInner(next);
    onActiveChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0 && event.key !== "Home" && event.key !== "End") return;
    const buttons = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at === -1) return;
    event.preventDefault();
    const to = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (at + step + buttons.length) % buttons.length;
    buttons[to]?.focus();
  }

  if (sources.length === 0) return null;

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="source-chips"
      className={cn("w-full max-w-140", className)}
      // Leaving the whole component ends the hover preview, so moving from a chip to the panel keeps it open.
      onPointerLeave={() => setPreview(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
      }}
      {...props}
    >
      <div className="flex items-start gap-3">
        <span data-slot="source-chips-label" aria-hidden className="label-mono flex h-7 pointer-coarse:h-11 shrink-0 items-center text-fg-subtle">
          {label}
        </span>
        <ul ref={list} onKeyDown={onKeyDown} className="flex min-w-0 flex-wrap gap-1.5">
          {sources.map((source, i) => {
            const active = shown === source.id;
            return (
              <li key={source.id} className="min-w-0">
                <button
                  type="button"
                  data-slot="source-chips-chip"
                  data-state={active ? "active" : "idle"}
                  aria-pressed={pinned === source.id}
                  aria-controls={panelId}
                  // Mouse only: on touch, a tap pins the source instead.
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(source.id)}
                  onFocus={() => setPreview(source.id)}
                  onClick={() => pin(source.id)}
                  className={cn(
                    "flex h-7 pointer-coarse:h-11 max-w-full items-center gap-1.5 rounded-control border pr-2.5 pl-1 outline-none",
                    "transition-[background-color,border-color,color,scale] duration-150 ease-standard active:scale-[0.96]",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                    active ? "border-border-strong bg-surface-raised text-fg" : "border-border bg-surface text-fg-muted",
                    // A pinned chip is marked by the ink number tile, not by colour alone.
                    "aria-pressed:border-fg",
                  )}
                >
                  <span
                    data-slot="source-chips-number"
                    className={cn(
                      "caption-4 grid size-5 shrink-0 place-items-center rounded-inner font-mono tabular-nums transition-[background-color,color] duration-150 ease-standard",
                      pinned === source.id ? "bg-fg text-bg" : "bg-tone-neutral-fill text-tone-neutral-fg",
                    )}
                  >
                    <span className="sr-only">Source </span>
                    {i + 1}
                  </span>
                  <span className="caption-4 max-w-40 min-w-0 truncate">{source.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        id={panelId}
        data-slot="source-chips-panel"
        data-state={shown ? "open" : "empty"}
        className="mt-2 grid overflow-hidden rounded-container border border-border bg-surface"
      >
        <p
          aria-hidden={shown !== null}
          data-slot="source-chips-hint"
          className={cn(LAYER, "caption-5 flex items-center px-3 py-2.5 text-fg-subtle", shown !== null && LAYER_OUT)}
        >
          {sources.length} {sources.length === 1 ? "source" : "sources"}. Hover or focus a chip to preview it, click to pin it.
        </p>
        {sources.map((source, i) => {
          const visible = shown === source.id;
          const domain = source.domain ?? host(source.url);
          return (
            <article
              key={source.id}
              data-slot="source-chips-preview"
              inert={!visible}
              aria-hidden={!visible}
              aria-label={`Source ${i + 1}: ${source.title}`}
              className={cn(LAYER, "flex gap-3 px-3 py-2.5", !visible && LAYER_OUT)}
            >
              <span aria-hidden data-slot="source-chips-tile" className="title-4 grid size-8 shrink-0 place-items-center rounded-inner bg-tone-neutral-fill text-tone-neutral-fg uppercase">
                {domain.replace(/^www\./, "").charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="title-4 group/link flex items-center gap-1 rounded-inner text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-2"
                >
                  <span className="min-w-0 truncate underline decoration-border-strong underline-offset-4 transition-[text-decoration-color] duration-150 ease-standard group-hover/link:decoration-fg">
                    {source.title}
                  </span>
                  <span aria-hidden className="inline-flex shrink-0 text-fg-subtle transition-[translate,color] duration-150 ease-standard group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-fg">
                    <ArrowUpRight size={14} />
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <p className="caption-5 truncate font-mono text-fg-subtle">{domain}</p>
                {source.snippet && <p className="caption-5 mt-1.5 line-clamp-3 text-pretty text-fg-muted">{source.snippet}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Previews share one grid cell. The one that leaves fades faster than the one that arrives. */
const LAYER =
  "col-start-1 row-start-1 min-w-0 transition-[opacity,translate] duration-200 ease-standard motion-reduce:transition-none";
const LAYER_OUT = "translate-y-1 opacity-0 duration-150";

function host(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
