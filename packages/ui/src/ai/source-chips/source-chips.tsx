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
  /** The site shown on the chip and in the preview, e.g. "docs.stripe.com". Default: the host of `url`. */
  domain?: string;
  /** The passage the answer used. One to three sentences. */
  snippet?: string;
  /** The exact words inside `snippet` that the answer relies on. They are highlighted in the preview. */
  cite?: string;
  /** When the source was published or last changed, as display text, e.g. "Mar 4, 2026". */
  date?: string;
  /** Machine-readable form of `date` for the `<time>` element, e.g. "2026-03-04". */
  dateTime?: string;
}

export interface SourceChipsProps extends Omit<ComponentProps<"section">, "children"> {
  /** In citation order. Chip numbers start at 1. */
  sources: Source[];
  /** The source whose preview is pinned (controlled). `null` for none. */
  activeId?: string | null;
  /** The pinned source on first render (uncontrolled). Default `null`. */
  defaultActiveId?: string | null;
  /** Called when the user pins or unpins a source. */
  onActiveChange?: (id: string | null) => void;
  /** Heading of the card and name of the group for screen readers. Default "Sources". */
  label?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * SourceChips
 *
 * A card with a row of numbered chips and one preview area under it. Hover
 * or focus a chip to read its source; click to pin it. The preview is an
 * inline disclosure, not a floating popover: it cannot be clipped on a
 * narrow screen, and touch users reach it with a tap.
 *
 * Every preview is mounted in the same grid cell, so the area is always as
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
  // Roving tab stop: the pinned chip, else the last chip the user reached, else the first.
  const [stop, setStop] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const panelId = `${id}-panel`;

  function pin(next: string | null) {
    if (activeId === undefined) setInner(next);
    onActiveChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "Escape") {
      if (pinned === null && preview === null) return;
      event.preventDefault();
      setPreview(null);
      if (pinned !== null) pin(null);
      return;
    }
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0 && event.key !== "Home" && event.key !== "End") return;
    const buttons = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at === -1) return;
    event.preventDefault();
    const to =
      event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (at + step + buttons.length) % buttons.length;
    buttons[to]?.focus();
  }

  if (sources.length === 0) return null;

  const tabStop = sources.some((s) => s.id === pinned) ? pinned : sources.some((s) => s.id === stop) ? stop : sources[0]?.id;

  return (
    <section
      aria-labelledby={`${id}-label`}
      data-slot="source-chips"
      data-state={pinned ? "pinned" : shown ? "previewing" : "idle"}
      className={cn("w-full max-w-140 overflow-hidden rounded-card border border-border bg-surface", className)}
      // Leaving the whole card ends the hover preview, so moving from a chip to the preview keeps it open.
      onPointerLeave={() => setPreview(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
      }}
      {...props}
    >
      <header data-slot="source-chips-header" className="flex h-11 items-center gap-2 px-4">
        <h3 id={`${id}-label`} className="title-4 min-w-0 truncate text-fg">
          {label}
        </h3>
        <span data-slot="source-chips-count" className="label-mono ml-auto shrink-0 text-fg-subtle tabular-nums">
          {sources.length} cited
        </span>
      </header>

      <ul
        ref={list}
        onKeyDown={onKeyDown}
        aria-label={`${label}, in citation order`}
        className="flex flex-wrap gap-1.5 px-4 pb-3"
      >
        {sources.map((source, i) => {
          const showing = shown === source.id;
          const isPinned = pinned === source.id;
          const domain = domainOf(source);
          return (
            <li key={source.id} className="min-w-0 max-w-full">
              <button
                type="button"
                data-slot="source-chips-chip"
                data-state={isPinned ? "pinned" : showing ? "active" : "idle"}
                tabIndex={tabStop === source.id ? 0 : -1}
                aria-pressed={isPinned}
                aria-controls={panelId}
                aria-label={`Source ${i + 1}: ${source.title}, ${domain}`}
                title={source.title}
                // Mouse only: on touch, a tap pins the source instead.
                onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(source.id)}
                onFocus={() => {
                  setPreview(source.id);
                  setStop(source.id);
                }}
                onClick={() => pin(isPinned ? null : source.id)}
                className={cn(
                  "group/chip flex h-7 max-w-full items-center gap-1.5 rounded-control border pr-2 pl-1 outline-none pointer-coarse:h-11",
                  "transition-[background-color,border-color,color,scale] duration-150 ease-standard active:scale-[0.97]",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                  // Pinned shows as the ink number tile and `aria-pressed`, not by colour alone.
                  isPinned || showing ? "border-border-strong bg-surface-raised text-fg" : "border-border bg-surface text-fg-muted",
                  !isPinned && !showing && "hover:text-fg",
                )}
              >
                <Mark index={i} state={isPinned ? "pinned" : showing ? "active" : "idle"} />
                <span className="caption-4 min-w-0 max-w-36 truncate">{domain}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div
        id={panelId}
        data-slot="source-chips-panel"
        data-state={shown ? "open" : "empty"}
        className="grid border-border border-t bg-surface-raised"
      >
        <p
          aria-hidden={shown !== null}
          data-slot="source-chips-hint"
          className={cn(LAYER, "caption-5 flex items-center px-4 py-3 text-pretty text-fg-subtle", shown !== null && LAYER_OUT)}
        >
          Hover or focus a source to read the passage the answer used. Click to pin it.
        </p>
        {sources.map((source, i) => {
          const visible = shown === source.id;
          const isPinned = pinned === source.id;
          const domain = domainOf(source);
          return (
            <article
              key={source.id}
              data-slot="source-chips-preview"
              data-state={visible ? (isPinned ? "pinned" : "open") : "closed"}
              inert={!visible}
              aria-hidden={!visible}
              aria-label={`Source ${i + 1}: ${source.title}`}
              className={cn(LAYER, "flex min-w-0 flex-col gap-2 px-4 py-3.5", !visible && LAYER_OUT)}
            >
              <p data-slot="source-chips-meta" className="flex min-w-0 items-center gap-2">
                <Mark index={i} state={isPinned ? "pinned" : "active"} />
                <span className="caption-5 min-w-0 truncate text-fg-muted">{domain}</span>
                {source.date && (
                  <time dateTime={source.dateTime} className="caption-5 shrink-0 font-mono text-fg-subtle tabular-nums">
                    {source.date}
                  </time>
                )}
                {/* Always rendered so the row never reflows when a preview is pinned. */}
                <span
                  data-slot="source-chips-pinned"
                  className={cn(
                    "label-mono ml-auto shrink-0 text-fg-subtle transition-opacity duration-150 ease-standard motion-reduce:transition-none",
                    !isPinned && "opacity-0",
                  )}
                >
                  Pinned
                </span>
              </p>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                data-slot="source-chips-link"
                className="title-4 group/link -my-0.5 flex min-w-0 items-center gap-1 self-start rounded-inner py-0.5 text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-2.5"
              >
                <span className="min-w-0 truncate" title={source.title}>
                  {source.title}
                </span>
                <span
                  aria-hidden
                  className="inline-flex shrink-0 text-fg-subtle transition-[translate,color] duration-150 ease-standard group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-fg motion-reduce:transition-none"
                >
                  <ArrowUpRight size={14} />
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {source.snippet && (
                <blockquote
                  data-slot="source-chips-quote"
                  cite={source.url}
                  className="body-6 border-border-strong border-l pl-3 text-pretty text-fg-muted"
                >
                  <Passage text={source.snippet} cite={source.cite} />
                </blockquote>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * The source mark: the citation number on a small tile. Ink when pinned,
 * full text colour while previewed, quiet otherwise. The number, not the
 * colour, carries the meaning.
 */
function Mark({ index, state }: { index: number; state: "idle" | "active" | "pinned" }) {
  return (
    <span
      aria-hidden
      data-slot="source-chips-mark"
      data-state={state}
      className={cn(
        "caption-4 grid size-5 shrink-0 place-items-center rounded-inner font-mono tabular-nums",
        "transition-[background-color,color] duration-150 ease-standard motion-reduce:transition-none",
        state === "pinned" ? "bg-fg text-bg" : state === "active" ? "bg-tone-neutral-fill text-fg" : "bg-tone-neutral-fill text-fg-muted",
      )}
    >
      {index + 1}
    </span>
  );
}

/** The snippet, with the cited words marked. If `cite` is not found in the text, nothing is marked. */
function Passage({ text, cite }: { text: string; cite?: string }) {
  const at = cite ? text.indexOf(cite) : -1;
  if (!cite || at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark
        data-slot="source-chips-cite"
        className="rounded-inner bg-tone-accent-fill px-0.5 text-fg [box-decoration-break:clone]"
      >
        {cite}
      </mark>
      {text.slice(at + cite.length)}
    </>
  );
}

/** Previews share one grid cell. The one that leaves fades faster than the one that arrives. */
const LAYER =
  "col-start-1 row-start-1 min-w-0 transition-[opacity,translate] duration-200 ease-standard motion-reduce:transition-none";
const LAYER_OUT = "translate-y-1 opacity-0 duration-150";

function domainOf(source: Source) {
  return (source.domain ?? host(source.url)).replace(/^www\./, "");
}

function host(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
