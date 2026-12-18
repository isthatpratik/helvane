"use client";

import { ScrambleLabel, type ScrambleTrigger } from "@helvane/ui/motion/scramble-label";
import ScrambleLabelDefault from "@helvane/ui/motion/scramble-label/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

const TRIGGERS: ScrambleTrigger[] = ["change", "mount", "hover", "inView"];

export default function ScrambleLabelQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [step, setStep] = useState(0);
  const [trigger, setTrigger] = useState<ScrambleTrigger>("change");
  const [replayKey, setReplayKey] = useState(0);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Scramble Label</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setStep(step + 1)}>Change value</Toggle>
          <Toggle onClick={() => setReplayKey(replayKey + 1)}>Remount</Toggle>
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-3xl flex-wrap gap-2 px-6" role="tablist" aria-label="Trigger">
        {TRIGGERS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={t === trigger}
            onClick={() => {
              setTrigger(t);
              setReplayKey(replayKey + 1);
            }}
            className="caption-4 rounded-control border border-border px-3 py-2 font-mono text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] aria-selected:bg-surface aria-selected:text-fg"
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <ScrambleLabelDefault key={replayKey} step={step} trigger={trigger} />
      </div>
      <section className="mx-auto flex max-w-3xl flex-wrap items-center gap-4 px-6 pb-16">
        <p className="label-mono text-fg-subtle">Hover in a link: the whole link starts it</p>
        <a
          href="#logs"
          className="rounded-control border border-border bg-surface px-4 py-2.5 text-fg-muted outline-none transition-[color,scale] duration-200 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          <ScrambleLabel value="View deploy logs" trigger="hover" duration={500} className="caption-4" />
        </a>
      </section>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
