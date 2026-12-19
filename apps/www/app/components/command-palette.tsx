"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, type Ref, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Search } from "runeicons-react";
import { CATALOG, CATEGORIES } from "../catalog";

export interface CommandPaletteHandle {
  open: () => void;
}

const categoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? id;

/** Rank: name match first, then category, then summary. Catalog order breaks ties. */
function search(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return CATALOG;
  return CATALOG.map((item, order) => {
    const rank = item.name.toLowerCase().includes(q)
      ? item.name.toLowerCase().startsWith(q) ? 0 : 1
      : categoryName(item.category).toLowerCase().includes(q) || item.category.includes(q) ? 2
      : item.summary.toLowerCase().includes(q) ? 3
      : -1;
    return { item, order, rank };
  })
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map((r) => r.item);
}

/**
 * Jump to any component. A native modal dialog: the browser makes the page inert, keeps focus inside,
 * closes on Escape and returns focus to whatever opened it.
 */
export function CommandPalette({ ref, current }: { ref: Ref<CommandPaletteHandle>; current: string }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(query), [query]);
  const id = useId();

  useImperativeHandle(ref, () => ({
    open() {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      setQuery("");
      const start = Math.max(0, CATALOG.findIndex((c) => c.slug === current));
      setActive(start);
      dialog.showModal();
      inputRef.current?.focus();
      requestAnimationFrame(() => listRef.current?.children[start]?.scrollIntoView({ block: "nearest" }));
    },
  }));

  function go(slug: string | undefined) {
    if (!slug) return;
    dialogRef.current?.close();
    if (slug !== current) router.push(`/components/${slug}`);
  }

  function move(to: number) {
    const next = (to + results.length) % Math.max(1, results.length);
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") move(active + 1);
    else if (event.key === "ArrowUp") move(active - 1);
    else if (event.key === "Home" && event.ctrlKey) move(0);
    else if (event.key === "End" && event.ctrlKey) move(results.length - 1);
    else if (event.key === "Enter") go(results[active]?.slug);
    else return;
    event.preventDefault();
  }

  const activeItem = results[active];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      // closedby="any": a click on the backdrop closes it too, where the browser supports it.
      {...{ closedby: "any" }}
      onClick={(event) => {
        // Fallback light dismiss: a click on the dialog box itself (outside the panel) closes it.
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      className="hv-palette fixed inset-x-0 top-[12dvh] m-0 mx-auto w-[calc(100%-2rem)] max-w-xl rounded-overlay border border-border bg-surface p-0 text-fg shadow-float"
    >
      <div className="grid max-h-[min(36rem,76dvh)] grid-rows-[auto_minmax(0,1fr)_auto]">
        <h2 id={`${id}-title`} className="sr-only">
          Jump to a component
        </h2>
        <div className="flex items-center gap-3 border-border border-b px-4">
          <span aria-hidden className="inline-flex shrink-0 text-fg-subtle">
            <Search size={16} />
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={activeItem ? `${id}-${activeItem.slug}` : undefined}
            aria-autocomplete="list"
            name="component-search"
            aria-label="Search components"
            placeholder={`Search ${CATALOG.length} components`}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
              listRef.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={onKeyDown}
            className="body-5 h-14 min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-subtle"
          />
          <kbd className="label-mono rounded-inner border border-border px-1.5 text-fg-subtle">Esc</kbd>
        </div>

        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label="Components"
          data-lenis-prevent
          className="overflow-y-auto overscroll-contain p-2"
        >
          {results.map((item, i) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the combobox input owns the keyboard (arrows and Enter)
            <li
              key={item.slug}
              id={`${id}-${item.slug}`}
              role="option"
              aria-selected={i === active}
              onClick={() => go(item.slug)}
              onPointerMove={() => i !== active && setActive(i)}
              className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-container px-3 py-2.5 aria-selected:bg-surface-raised pointer-coarse:py-3"
            >
              <span className="grid min-w-0">
                <span className="title-4 truncate">
                  {item.name}
                  {item.slug === current && <span className="caption-5 ml-2 text-fg-subtle">This page</span>}
                </span>
                <span className="caption-5 truncate text-fg-muted">{item.summary}</span>
              </span>
              <span className="label-mono text-fg-subtle tabular-nums">
                {item.category} · {String(CATALOG.indexOf(item) + 1).padStart(2, "0")}
              </span>
            </li>
          ))}
          {results.length === 0 && (
            <li className="body-6 px-3 py-8 text-center text-fg-muted">
              No component matches “{query.trim()}”.
            </li>
          )}
        </ul>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-border border-t px-4 py-2.5 caption-5 text-fg-subtle">
          <Hint keys={["↑", "↓"]}>move</Hint>
          <Hint keys={["↵"]}>open</Hint>
          <Hint keys={["[", "]"]}>previous, next page</Hint>
          <span className="ml-auto tabular-nums" aria-live="polite">
            {results.length} of {CATALOG.length}
          </span>
        </div>
      </div>
    </dialog>
  );
}

export function Hint({ keys, children }: { keys: string[]; children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {keys.map((k) => (
        <kbd key={k} className="label-mono inline-grid h-5 min-w-5 place-items-center rounded-inner border border-border px-1 text-fg-muted">
          {k}
        </kbd>
      ))}
      <span>{children}</span>
    </span>
  );
}
