"use client";

import MetricDeltaDefault, { MetricDeltaStates } from "@helvane/ui/charts/metric-delta/examples/default";
import { useState } from "react";

export default function MetricDeltaQA() {
  const [loading, setLoading] = useState(false);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex gap-2">
          <Toggle onClick={() => setLoading(!loading)}>{loading ? "Loading" : "Loaded"}</Toggle>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 pb-24">
        <MetricDeltaDefault state={loading ? "loading" : undefined} />
        <MetricDeltaStates />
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
