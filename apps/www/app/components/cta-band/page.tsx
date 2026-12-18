"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/cta-band/examples/default".
import CtaBandDefault from "@helvane/ui/blocks/cta-band/examples/default";
import { useState } from "react";

export default function CtaBandDefaultQA() {
  const [pattern, setPattern] = useState<"grid" | "dots">("grid");
  const [align, setAlign] = useState<"center" | "start">("center");

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setPattern(pattern === "grid" ? "dots" : "grid")}>{pattern === "grid" ? "Grid" : "Dots"}</Toggle>
          <Toggle onClick={() => setAlign(align === "center" ? "start" : "center")}>{align === "center" ? "Centred" : "Start"}</Toggle>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <CtaBandDefault pattern={pattern} align={align} />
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
