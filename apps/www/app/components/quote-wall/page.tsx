"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/quote-wall/examples/default".
import QuoteWallDefault from "@helvane/ui/blocks/quote-wall/examples/default";

export default function QuoteWallDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <QuoteWallDefault />
      </div>
    </div>
  );
}

