"use client";

import { cn } from "@helvane/core";
import { SegmentedControl } from "@helvane/ui/components/segmented-control";
import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";

/*
 * The tabs of a specimen sheet: Preview, Code, Install, Anatomy.
 * Every panel stays mounted (the demo keeps its state while you read the code); hidden ones get `hidden`.
 * Selection follows focus, arrow keys move, Home and End jump. The tab is kept in the URL hash.
 */

const TABS = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
  { id: "install", label: "Install" },
  { id: "anatomy", label: "Anatomy" },
] as const;

type TabId = (typeof TABS)[number]["id"];
type Theme = "light" | "dark";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

interface SpecimenTabsProps {
  /** The demo. */
  children: ReactNode;
  code: ReactNode;
  install: ReactNode;
  anatomy: ReactNode;
}

const siteTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function SpecimenTabs({ children, code, install, anatomy }: SpecimenTabsProps) {
  const [tab, setTab] = useState<TabId>("preview");
  // `null` until the page has mounted and until you pick: the stage follows the site theme.
  const [site, setSite] = useState<Theme | null>(null);
  const [stage, setStage] = useState<Theme | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const fromHash = location.hash.slice(1);
    if (TABS.some((t) => t.id === fromHash)) setTab(fromHash as TabId);
    setSite(siteTheme());
    const observer = new MutationObserver(() => setSite(siteTheme()));
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  function select(next: TabId, focus = false) {
    setTab(next);
    history.replaceState(null, "", next === "preview" ? location.pathname : `#${next}`);
    if (focus) tabRefs.current[TABS.findIndex((t) => t.id === next)]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === tab);
    const to =
      event.key === "ArrowRight" ? (i + 1) % TABS.length
      : event.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length
      : event.key === "Home" ? 0
      : event.key === "End" ? TABS.length - 1
      : -1;
    if (to < 0) return;
    event.preventDefault();
    select(TABS[to]?.id ?? "preview", true);
  }

  const index = TABS.findIndex((t) => t.id === tab);
  const shown = stage ?? site;
  const panels: Record<TabId, ReactNode> = { preview: null, code, install, anatomy };

  return (
    <section aria-label="Specimen" className="pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-border border-b">
        <div
          role="tablist"
          aria-label="View"
          onKeyDown={onKeyDown}
          className="relative -mb-px grid w-fit auto-cols-fr grid-flow-col"
          style={{ "--hv-tabs": TABS.length } as CSSProperties}
        >
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={t.id === tab}
              tabIndex={t.id === tab ? 0 : -1}
              onClick={() => select(t.id)}
              className="title-4 relative h-11 px-3 text-fg-muted outline-none transition-[color] duration-200 ease-standard hover:text-fg aria-selected:text-fg focus-visible:after:absolute focus-visible:after:inset-x-1 focus-visible:after:inset-y-1.5 focus-visible:after:rounded-control focus-visible:after:ring-2 focus-visible:after:ring-ring sm:px-4 pointer-coarse:h-12"
            >
              {t.label}
            </button>
          ))}
          {/* One underline, one tab wide, moved by whole tab widths. A border, so forced colours keep it. */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 w-[calc(100%/var(--hv-tabs))] border-fg border-b-2 transition-[translate] duration-300 ease-standard motion-reduce:transition-none"
            style={{ translate: `${index * 100}% 0` }}
          />
        </div>
        {/* Kept in the layout on every tab (invisible off Preview) so the row never jumps. */}
        <div className={cn("flex items-center gap-2 pb-1.5", tab !== "preview" && "invisible")} inert={tab !== "preview"}>
          <span className="label-mono hidden text-fg-subtle sm:inline">Stage</span>
          <SegmentedControl
            aria-label="Stage theme"
            size="sm"
            options={THEMES}
            value={(shown ?? "") as Theme}
            onValueChange={(v) => setStage(v)}
          />
        </div>
      </div>

      <div className="pt-6">
        <div role="tabpanel" id="panel-preview" aria-labelledby="tab-preview" hidden={tab !== "preview"} className="hv-panel">
          <Stage theme={stage}>{children}</Stage>
        </div>
        {TABS.slice(1).map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`panel-${t.id}`}
            aria-labelledby={`tab-${t.id}`}
            hidden={tab !== t.id}
            className="hv-panel"
          >
            {panels[t.id]}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The cutting mat: a hairline grid with rulers on the top and left edge. */
function Stage({ theme, children }: { theme: Theme | null; children: ReactNode }) {
  return (
    <div
      data-slot="specimen-stage"
      data-theme={theme ?? undefined}
      className="grid grid-cols-[minmax(0,1fr)] grid-rows-[1.25rem_auto] rounded-card border border-border bg-bg text-fg sm:grid-cols-[1.25rem_minmax(0,1fr)]"
    >
      <div aria-hidden className="hidden rounded-tl-card border-border border-r border-b sm:block" />
      <div aria-hidden className="hv-ruler-x rounded-tr-card border-border border-b max-sm:rounded-tl-card" />
      <div aria-hidden className="hv-ruler-y hidden rounded-bl-card border-border border-r sm:block" />
      {/* The grid lines meet every other ruler tick. The min height holds the space while a demo loads. */}
      <div className="min-h-120 min-w-0 rounded-b-card bg-grid sm:rounded-bl-none">{children}</div>
    </div>
  );
}
