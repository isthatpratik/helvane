"use client";

import ActionDeckDefault from "@helvane/ui/ai/action-deck/examples/default";

export default function ActionDeckQA() {
  return (
    <div data-slot="demo">
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-4 py-12 sm:px-6">
        <ActionDeckDefault />
      </div>
    </div>
  );
}
