"use client";

// Relative imports until the package exports exist.
import SegmentedControlDefault from "@helvane/ui/components/segmented-control/examples/default";
import { SegmentedControl } from "@helvane/ui/components/segmented-control";
import { useState } from "react";

export default function SegmentedControlQA() {
  const [view, setView] = useState("board");
  const [env, setEnv] = useState("preview");

  return (
    <div data-slot="demo" className="pt-8">
      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <SegmentedControlDefault />
      </div>
      <section className="mx-auto grid max-w-3xl gap-6 px-6 pb-16">
        <div className="grid gap-2">
          <p className="label-mono text-fg-subtle">Five options, one disabled, sm</p>
          <SegmentedControl
            aria-label="View"
            size="sm"
            value={view}
            onValueChange={setView}
            options={[
              { value: "list", label: "List" },
              { value: "board", label: "Board" },
              { value: "timeline", label: "Timeline" },
              { value: "calendar", label: "Calendar", disabled: true },
              { value: "table", label: "Table" },
            ]}
          />
        </div>
        <div className="grid gap-2">
          <p className="label-mono text-fg-subtle">Long labels in a narrow box (truncates)</p>
          <div className="max-w-64">
            <SegmentedControl
              aria-label="Environment"
              fullWidth
              value={env}
              onValueChange={setEnv}
              options={[
                { value: "production", label: "Production" },
                { value: "preview", label: "Preview deployments" },
                { value: "development", label: "Development" },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-2">
          <p className="label-mono text-fg-subtle">Uncontrolled, in a form, disabled</p>
          <form className="flex flex-wrap items-center gap-4">
            <SegmentedControl
              aria-label="Density"
              name="density"
              defaultValue="comfortable"
              options={[
                { value: "compact", label: "Compact" },
                { value: "comfortable", label: "Comfortable" },
              ]}
            />
            <SegmentedControl
              aria-label="Region (locked)"
              disabled
              defaultValue="eu"
              options={[
                { value: "us", label: "US" },
                { value: "eu", label: "EU" },
              ]}
            />
          </form>
        </div>
      </section>
    </div>
  );
}

