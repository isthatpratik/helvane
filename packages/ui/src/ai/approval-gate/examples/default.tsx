"use client";

import { ApprovalGate, type ApprovalGateProps, type ApprovalPreview } from "../approval-gate";

export const migrationPreview: ApprovalPreview = {
  label: "db/migrations/0042_invoice_totals.sql",
  lines: [
    { kind: "context", text: "ALTER TABLE invoices" },
    { kind: "remove", text: "  DROP COLUMN line_rounding," },
    { kind: "add", text: "  ADD COLUMN total_minor bigint NOT NULL DEFAULT 0," },
    { kind: "add", text: "  ADD COLUMN currency_exponent smallint NOT NULL DEFAULT 2;" },
    { kind: "add", text: "CREATE INDEX invoices_currency_idx ON invoices (currency);" },
  ],
};

export const deployPreview: ApprovalPreview = {
  label: "Shell",
  lines: [{ kind: "command", text: "pnpm db:migrate --env staging && pnpm deploy api --env staging" }],
};

export default function ApprovalGateDefault(props: Partial<ApprovalGateProps>) {
  return (
    <div className="flex w-full max-w-120 flex-col gap-4">
      <ApprovalGate
        agentName="Tally"
        title="Run the invoice totals migration on staging"
        reason="Totals are rounded per line today. This stores one total per invoice, so yen and won invoices stop drifting by one unit."
        preview={migrationPreview}
        {...props}
      />
      <ApprovalGate
        agentName="Tally"
        title="Deploy the API to staging"
        reason="Runs after the migration. Staging has 14 open sessions, and they reconnect by themselves."
        preview={deployPreview}
        approveLabel="Deploy"
        {...props}
      />
    </div>
  );
}
