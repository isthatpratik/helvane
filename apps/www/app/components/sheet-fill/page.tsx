"use client";

import SheetFillDefault from "@helvane/ui/ai/sheet-fill/examples/default";
import { useState } from "react";

export default function SheetFillPage() {
  const [run, setRun] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <button
          type="button"
          onClick={() => setRun(run + 1)}
          className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
        >
          Reset
        </button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-3xl">
          <SheetFillDefault key={run} />
        </div>
      </div>
    </div>
  );
}
