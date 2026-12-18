"use client";

import { cn } from "@helvane/core";
import { SegmentedControl } from "@helvane/ui/components/segmented-control";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";

/*
 * Preview and Code for a component page.
 * Both panels stay mounted (the demo keeps its state while you read the code); the hidden one gets `hidden`.
 * Selection follows focus, arrow keys move, Home and End jump. The tab is kept in the URL hash.
 */

const TABS = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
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
  /** The example and component source. */
  code: ReactNode;
}

const siteTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function SpecimenTabs({ children, code }: SpecimenTabsProps) {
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

  const shown = stage ?? site;
  

  return (
    <section aria-label="Example" className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="View" onKeyDown={onKeyDown} className="flex items-center gap-1">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-controls={`panel-${t.id}`}
              aria-selected={t.id === tab}
              tabIndex={t.id === tab ? 0 : -1}
              onClick={() => select(t.id)}
              className="caption-4 h-8 rounded-full px-3 text-fg-muted transition-[color,background-color] duration-200 ease-standard hover:text-fg aria-selected:bg-tone-neutral-fill aria-selected:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11"
            >
              {t.label}
            </button>
          ))}
        </div>
        {/* Kept in the layout on both tabs (invisible on Code) so the row never jumps. */}
        <div className={cn(tab !== "preview" && "invisible")} inert={tab !== "preview"}>
          <SegmentedControl
            aria-label="Preview theme"
            size="sm"
            options={THEMES}
            value={(shown ?? "") as Theme}
            onValueChange={(v) => setStage(v)}
          />
        </div>
      </div>

      <div className="mt-3">
        <div role="tabpanel" id="panel-preview" aria-labelledby="tab-preview" hidden={tab !== "preview"} className="hv-panel">
          <Stage theme={stage}>{children}</Stage>
        </div>
        <div role="tabpanel" id="panel-code" aria-labelledby="tab-code" hidden={tab !== "code"} className="hv-panel">
          {code}
        </div>
      </div>
    </section>
  );
}

/** A plain stage. It takes the chosen theme, so you can see the component in light and dark on either site theme. */
function Stage({ theme, children }: { theme: Theme | null; children: ReactNode }) {
  return (
    <div
      data-slot="specimen-stage"
      data-theme={theme ?? undefined}
      className="grid min-h-120 grid-cols-[minmax(0,1fr)] content-center rounded-card border border-border bg-bg text-fg"
    >
      {children}
    </div>
  );
}
