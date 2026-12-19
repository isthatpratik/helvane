"use client";

import {
  ApprovalGate,
  type ApprovalDetail,
  type ApprovalGateProps,
  type ApprovalPreview,
  type ApprovalRunContext,
} from "../approval-gate";

/* The story: a support agent found a double charge and asks before it refunds. */

export const refundDetails: ApprovalDetail[] = [
  { label: "Customer", value: "Ana Ruiz" },
  { label: "Order", value: "#4821", mono: true },
  { label: "Original charge", value: "Visa ending 4417" },
  { label: "Reason", value: "Charged twice on Dec 17" },
];

export const refundSteps = ["Checking the original charge", "Issuing the refund", "Emailing the receipt"];

/** Waits like a real call would. Stops early if the card goes away. */
function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => clearTimeout(id), { once: true });
  });
}

/** A demo run: three steps, about 3.5 seconds in total. */
export async function simulateRun({ step, signal }: ApprovalRunContext) {
  await wait(1100, signal);
  step(1);
  await wait(1400, signal);
  step(2);
  await wait(1000, signal);
}

/* A second story for the states: a database migration with a diff and a rollback. */

export const migrationPreview: ApprovalPreview = {
  label: "db/migrations/0042_invoice_totals.sql",
  lines: [
    { kind: "context", text: "ALTER TABLE invoices" },
    { kind: "remove", text: "  DROP COLUMN line_rounding," },
    { kind: "add", text: "  ADD COLUMN total_minor bigint NOT NULL DEFAULT 0;" },
  ],
};

export const migrationDetails: ApprovalDetail[] = [
  { label: "Database", value: "billing-staging", mono: true },
  { label: "Rows affected", value: "48,210" },
];

export const migrationSteps = ["Taking a snapshot", "Applying the migration", "Checking row counts"];

export const deployPreview: ApprovalPreview = {
  label: "Shell",
  lines: [{ kind: "command", text: "pnpm db:migrate --env staging && pnpm deploy api --env staging" }],
};

export default function ApprovalGateDefault(props: Partial<ApprovalGateProps>) {
  return (
    <ApprovalGate
      agentName="Ledger"
      title="Refund order #4821"
      reason="Ana was charged twice for the same order. This refunds the second charge to her card."
      highlight={{ label: "Refund amount", value: "$1,240.00" }}
      details={refundDetails}
      steps={refundSteps}
      run={simulateRun}
      approveLabel="Refund"
      result={{
        title: "Refund sent",
        description: "Ana gets an email with the receipt. Banks take 5 to 10 days to show it.",
        highlightLabel: "Refunded",
      }}
      {...props}
    />
  );
}
