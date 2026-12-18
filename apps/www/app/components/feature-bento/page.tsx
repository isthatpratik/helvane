"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/feature-bento/examples/default".
import FeatureBentoDefault from "@helvane/ui/blocks/feature-bento/examples/default";
import { useState } from "react";

export default function FeatureBentoDefaultQA() {
  const [numbered, setNumbered] = useState(true);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setNumbered(!numbered)}>{numbered ? "Numbers on" : "Numbers off"}</Toggle>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <FeatureBentoDefault numbered={numbered} />
      </div>
    </div>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
