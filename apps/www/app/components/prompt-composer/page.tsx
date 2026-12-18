"use client";

// Relative import until the lead adds the package export: "@helvane/ui/ai/prompt-composer/examples/default".
import PromptComposerDefault from "@helvane/ui/ai/prompt-composer/examples/default";
import { useState } from "react";

export default function PromptComposerQA() {
  const [run, setRun] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex gap-2">
          <Toggle onClick={() => setRun(run + 1)}>Reset</Toggle>
        </div>
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-12">
        <PromptComposerDefault key={run} />
      </div>
    </div>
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
