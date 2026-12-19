"use client";

import { ApprovalGate, type ApprovalGateProps } from "@helvane/ui/ai/approval-gate";
import ApprovalGateDefault, {
  migrationDetails,
  migrationPreview,
  migrationSteps,
} from "@helvane/ui/ai/approval-gate/examples/default";
import { useState } from "react";

const migration: ApprovalGateProps = {
  agentName: "Tally",
  title: "Run the invoice totals migration",
  reason: "Totals are rounded per line today. This stores one total per invoice.",
  details: migrationDetails,
  preview: migrationPreview,
  steps: migrationSteps,
  approveLabel: "Migrate",
};

const STATES: { label: string; props: Partial<ApprovalGateProps> }[] = [
  { label: "Pending", props: { status: "pending" } },
  { label: "Running", props: { status: "running", step: 1 } },
  {
    label: "Done",
    props: {
      status: "approved",
      result: { title: "Migration applied", description: "48,210 invoices now store one total.", duration: "6.2 s" },
      onUndo: () => {},
      undoLabel: "Roll back",
    },
  },
  { label: "Rejected", props: { status: "rejected" } },
  {
    label: "Error",
    props: {
      status: "error",
      step: 1,
      errorMessage: "Stopped at step 2. The table is locked by another job.",
    },
  },
];

export default function ApprovalGatePage() {
  const [run, setRun] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <button
          type="button"
          onClick={() => setRun(run + 1)}
          className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted outline-none transition-[color,scale] duration-200 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] pointer-coarse:min-h-11"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-4 py-12 sm:px-6">
        <ApprovalGateDefault key={run} />
      </div>

      <section aria-labelledby="approval-gate-states" className="px-4 pb-12 sm:px-6">
        <h2 id="approval-gate-states" className="title-4 mb-4 text-fg">
          States
        </h2>
        {/* Each card holds one state, so the controls do nothing here. */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2">
          {STATES.map((state) => (
            <figure key={state.label} className="flex flex-col gap-2">
              <figcaption className="label-mono text-fg-subtle">{state.label}</figcaption>
              <ApprovalGate {...migration} {...state.props} />
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
