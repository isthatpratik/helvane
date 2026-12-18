"use client";

// Relative import until the lead adds the package export: "@helvane/ui/ai/prompt-composer/examples/default".
import PromptComposerDefault from "@helvane/ui/ai/prompt-composer/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function PromptComposerQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [run, setRun] = useState(0);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 pt-8">
        <h1 className="title-4">Prompt Composer</h1>
        <div className="flex gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setRun(run + 1)}>Reset</Toggle>
        </div>
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-12">
        <PromptComposerDefault key={run} />
      </div>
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
