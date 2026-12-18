"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/logo-rail/examples/default".
import LogoRailDefault from "@helvane/ui/blocks/logo-rail/examples/default";

export default function LogoRailDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-32">
        <LogoRailDefault />
        <LogoRailDefault marquee label="As a marquee: it pauses on hover, on focus and with the control" />
      </div>
    </div>
  );
}

