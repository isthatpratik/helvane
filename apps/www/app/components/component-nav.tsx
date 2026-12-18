"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "runeicons-react";
import { CATALOG, CATEGORIES, findItem } from "../catalog";
import { CommandPalette, type CommandPaletteHandle } from "./command-palette";

const isTextField = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * Navigation for the component pages.
 * Wide screens: a quiet list of every component, grouped, sticky beside the page.
 * Every size: a search field that opens the palette. Keys: ⌘K, Ctrl+K or / to search, [ and ] for the previous and next component.
 */
export function ComponentNav() {
  const pathname = usePathname();
  const router = useRouter();
  const palette = useRef<CommandPaletteHandle>(null);
  const [mod, setMod] = useState("⌘");
  const slug = pathname.split("/")[2] ?? "";
  const { prev, next } = findItem(slug);

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setMod("Ctrl ");
  }, []);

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
      } else if (event.key === "[" && prev) router.push(`/components/${prev.slug}`);
      else if (event.key === "]" && next) router.push(`/components/${next.slug}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router]);

  return (
    <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pb-10 [scrollbar-width:thin]">
      <button
        type="button"
        onClick={() => palette.current?.open()}
        aria-keyshortcuts="Meta+K Control+K /"
        className="caption-5 flex h-9 w-full items-center gap-2 rounded-control border border-border bg-surface pr-1.5 pl-3 text-fg-subtle transition-[border-color,color] duration-200 ease-standard hover:border-border-strong hover:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11"
      >
        <span aria-hidden className="inline-flex shrink-0">
          <Search size={14} />
        </span>
        Search components
        <kbd className="caption-4 ml-auto rounded-inner bg-surface-raised px-1.5 py-0.5 font-sans text-fg-subtle pointer-coarse:hidden">{mod}K</kbd>
      </button>

      <nav aria-label="Components" className="mt-8 hidden gap-8 lg:grid">
        <Link
          href="/components"
          aria-current={pathname === "/components" ? "page" : undefined}
          className="body-6 -mb-4 rounded-inner text-fg-muted transition-[color] duration-200 ease-standard hover:text-fg aria-[current]:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Overview
        </Link>
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="grid gap-2">
            <h2 className="caption-4 text-fg">{cat.name}</h2>
            <ul className="grid">
              {CATALOG.filter((c) => c.category === cat.id).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/components/${c.slug}`}
                    aria-current={c.slug === slug ? "page" : undefined}
                    className="body-6 flex h-7 items-center gap-2 rounded-inner text-fg-muted transition-[color] duration-200 ease-standard hover:text-fg aria-[current]:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {/* The current page gets a dot as well as the colour change, so colour is not the only signal. */}
                    <span aria-hidden className={`size-1 shrink-0 rounded-full bg-accent ${c.slug === slug ? "" : "invisible"}`} />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <CommandPalette ref={palette} current={slug} />
    </aside>
  );
}
