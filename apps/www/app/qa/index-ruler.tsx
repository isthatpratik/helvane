"use client";

import { cn } from "@helvane/core";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "runeicons-react";
import { CATALOG, CATEGORIES, findItem } from "../catalog";
import { Mark } from "../site-nav";
import { ThemeToggle } from "../theme-toggle";
import { CommandPalette, type CommandPaletteHandle } from "./command-palette";

/*
 * Index ruler: the bar above every specimen sheet.
 * One tick per component on a ruler, grouped by category. The current tick is tall and in the accent.
 * It is a real list of links, so it works with Tab, screen readers and middle-click.
 */

const TOTAL = CATALOG.length;
const pad = (n: number) => String(n).padStart(2, "0");

const iconButton =
  "relative grid size-8 shrink-0 place-items-center rounded-full text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard " +
  "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96] motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:-inset-1 pointer-coarse:size-11 pointer-coarse:after:hidden " +
  "aria-disabled:pointer-events-none aria-disabled:text-fg-faint";

function isTextField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function IndexRuler() {
  const slug = usePathname().split("/").filter(Boolean).at(-1) ?? "";
  const { item, prev, next } = findItem(slug);
  const router = useRouter();
  const palette = useRef<CommandPaletteHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [mod, setMod] = useState("⌘");
  const position = item ? CATALOG.indexOf(item) + 1 : 0;

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setMod("Ctrl");
  }, []);

  // Keyboard: ⌘K, Ctrl+K and / open the palette. [ and ] go to the previous and next page.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector("dialog[open]")) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        palette.current?.open();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTextField(event.target)) return;
      if (event.key === "/") {
        event.preventDefault();
        palette.current?.open();
      } else if (event.key === "[" && prev) router.push(`/qa/${prev.slug}`);
      else if (event.key === "]" && next) router.push(`/qa/${next.slug}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router]);

  // Keep the current tick in view when the ruler scrolls (narrow screens). Only the ruler scrolls, never the page.
  useLayoutEffect(() => {
    const box = scroller.current;
    const tick = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !tick) return;
    // Rects, not offsetLeft: each category item is positioned, so offsetLeft would be relative to it.
    const b = box.getBoundingClientRect();
    const t = tick.getBoundingClientRect();
    if (t.left >= b.left && t.right <= b.right) return;
    box.scrollTo({ left: box.scrollLeft + t.left - b.left - b.width / 2 + t.width / 2, behavior: "instant" });
  }, [slug]);

  return (
    <header className="sticky top-0 z-40 border-border border-b bg-bg/85 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-x-1 px-2 sm:px-4 md:flex-nowrap md:gap-x-3">
        <Link
          href="/#components"
          aria-label="Helvane, all components"
          className="relative grid size-10 shrink-0 place-items-center rounded-full transition-[scale] duration-200 ease-standard active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
        >
          <Mark className="size-4" />
        </Link>
        <p className="label-mono shrink-0 text-fg-muted tabular-nums" aria-label={`Component ${position} of ${TOTAL}`}>
          <span className="text-fg">{pad(position)}</span>
          <span className="text-fg-subtle"> / {TOTAL}</span>
        </p>

        {/* The ruler. Full width on its own row on narrow screens, in line from md up. */}
        <nav aria-label="All components" className="order-last -mx-2 w-[calc(100%+1rem)] min-w-0 sm:-mx-4 sm:w-[calc(100%+2rem)] md:order-none md:mx-0 md:w-auto md:flex-1">
          <div
            ref={scroller}
            data-lenis-prevent
            className="hv-index-scroller snap-x snap-proximity overflow-x-auto overscroll-x-contain border-border border-t px-4 md:border-t-0 md:px-0"
          >
            <ol className="flex w-max gap-3">
              {CATEGORIES.map((cat) => {
                const items = CATALOG.filter((c) => c.category === cat.id);
                return (
                  <li key={cat.id} className="relative">
                    <span aria-hidden className="label-mono pointer-events-none absolute top-1 left-1 text-fg-subtle">
                      {cat.id}
                    </span>
                    <ol aria-label={cat.name} className="flex">
                      {items.map((c, i) => {
                        const n = CATALOG.indexOf(c) + 1;
                        const current = c.slug === slug;
                        // Labels near the ends open inward, so the scroller never clips them.
                        const align = n <= 3 ? "left-0" : n > TOTAL - 4 ? "right-0" : "left-1/2 -translate-x-1/2";
                        return (
                          <li key={c.slug} className="snap-center">
                            <Link
                              href={`/qa/${c.slug}`}
                              aria-current={current ? "page" : undefined}
                              className="group/tick relative block h-12 w-6 outline-none pointer-coarse:w-11"
                            >
                              <span
                                className={cn(
                                  "caption-4 pointer-events-none absolute top-0.5 z-10 whitespace-nowrap rounded-inner border border-border bg-bg px-1.5 text-fg opacity-0",
                                  "transition-opacity duration-150 ease-standard group-hover/tick:opacity-100 group-focus-visible/tick:opacity-100 motion-reduce:transition-none",
                                  align,
                                )}
                              >
                                {c.name}
                              </span>
                              {current && (
                                <span aria-hidden className="label-mono absolute top-5 left-1/2 ml-1 bg-bg/85 px-0.5 text-accent-fg tabular-nums">
                                  {pad(n)}
                                </span>
                              )}
                              <span
                                aria-hidden
                                className={cn(
                                  "absolute bottom-0 left-1/2 h-6 origin-bottom transition-[scale,background-color] duration-200 ease-standard motion-reduce:transition-none",
                                  current
                                    ? "w-0.5 -translate-x-px bg-accent"
                                    : cn(
                                        "w-px bg-fg-subtle group-hover/tick:scale-y-80 group-hover/tick:bg-fg group-focus-visible/tick:scale-y-80 group-focus-visible/tick:bg-fg",
                                        i === 0 ? "scale-y-66 bg-fg-muted" : "scale-y-33",
                                      ),
                                )}
                              />
                              {/* Focus ring: a slim box around the tick, inside the scroller so it is never clipped. */}
                              <span
                                aria-hidden
                                className="pointer-events-none absolute inset-x-0.5 top-5 bottom-0.5 rounded-inner ring-ring group-focus-visible/tick:ring-2"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 md:ml-0">
          <PrevNext dir="prev" target={prev} />
          <PrevNext dir="next" target={next} />
          <button
            type="button"
            onClick={() => palette.current?.open()}
            aria-keyshortcuts="Meta+K Control+K /"
            className="relative mx-1 inline-flex h-8 items-center gap-2 rounded-control border border-border bg-surface pr-1.5 pl-2.5 caption-4 text-fg-muted transition-[color,border-color,scale] duration-200 ease-standard hover:border-border-strong hover:text-fg active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none after:absolute after:-inset-1 pointer-coarse:h-11 pointer-coarse:after:hidden"
          >
            <span aria-hidden className="inline-flex shrink-0">
              <Search size={14} />
            </span>
            <span>Jump to</span>
            <kbd aria-hidden className="label-mono hidden h-5 place-items-center rounded-inner border border-border px-1 text-fg-subtle sm:inline-grid">
              {mod === "⌘" ? "⌘K" : "Ctrl K"}
            </kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
      <CommandPalette ref={palette} current={slug} />
    </header>
  );
}

function PrevNext({ dir, target }: { dir: "prev" | "next"; target?: { slug: string; name: string } }) {
  const label = dir === "prev" ? "Previous" : "Next";
  const icon = (
    <span aria-hidden className="inline-flex shrink-0">
      {dir === "prev" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </span>
  );
  if (!target) {
    return (
      <span role="link" aria-disabled="true" aria-label={`${label}: none`} className={iconButton}>
        {icon}
      </span>
    );
  }
  return (
    <Link
      href={`/qa/${target.slug}`}
      aria-label={`${label}: ${target.name}`}
      title={`${label}: ${target.name} (${dir === "prev" ? "[" : "]"})`}
      aria-keyshortcuts={dir === "prev" ? "[" : "]"}
      className={iconButton}
    >
      {icon}
    </Link>
  );
}
