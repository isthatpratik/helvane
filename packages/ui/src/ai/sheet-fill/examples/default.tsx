"use client";

import { SheetFill, type SheetFillColumn, type SheetFillProps, type SheetFillTone } from "../sheet-fill";

type Stage = "Discovery" | "Proposal" | "Negotiation" | "Commit";

interface Deal {
  id: string;
  account: string;
  region: string;
  owner: string;
  amount: number;
  stage: Stage;
  close: string;
  [key: string]: unknown;
}

/** An invented Q4 pipeline, largest open deals first. */
export const q4Deals: Deal[] = [
  { id: "d-4471", account: "Halden Freight", region: "EMEA", owner: "Priya Raman", amount: 148_320, stage: "Negotiation", close: "Nov 14" },
  { id: "d-4502", account: "Corvane Health", region: "NA East", owner: "Marcus Ode", amount: 131_750, stage: "Proposal", close: "Dec 2" },
  { id: "d-4388", account: "Brightwater Labs", region: "NA West", owner: "Lena Fischer", amount: 117_480, stage: "Commit", close: "Nov 21" },
  { id: "d-4519", account: "Ostrava Glassworks", region: "EMEA", owner: "Tomás Reyes", amount: 102_900, stage: "Discovery", close: "Dec 19" },
  { id: "d-4460", account: "Juniper Ledger", region: "APAC", owner: "Aiko Sato", amount: 96_215, stage: "Negotiation", close: "Dec 5" },
  { id: "d-4433", account: "Quillon Payroll", region: "NA East", owner: "Marcus Ode", amount: 88_640, stage: "Proposal", close: "Dec 12" },
  { id: "d-4547", account: "Sable & Rowe", region: "EMEA", owner: "Priya Raman", amount: 81_075, stage: "Commit", close: "Nov 28" },
  { id: "d-4412", account: "Northpine Credit Union", region: "NA West", owner: "Dev Malhotra", amount: 74_310, stage: "Discovery", close: "Dec 23" },
  { id: "d-4528", account: "Kalvik Marine", region: "EMEA", owner: "Tomás Reyes", amount: 69_880, stage: "Proposal", close: "Dec 16" },
  { id: "d-4495", account: "Tern Analytics", region: "APAC", owner: "Aiko Sato", amount: 63_425, stage: "Negotiation", close: "Dec 9" },
  { id: "d-4556", account: "Larchmont Schools", region: "NA East", owner: "Dev Malhotra", amount: 57_190, stage: "Discovery", close: "Dec 30" },
  { id: "d-4481", account: "Pellow Foods", region: "NA West", owner: "Lena Fischer", amount: 51_960, stage: "Proposal", close: "Dec 18" },
];

const STAGE_TONE: Record<Stage, SheetFillTone> = {
  Discovery: "neutral",
  Proposal: "warning",
  Negotiation: "info",
  Commit: "success",
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const dealColumns: SheetFillColumn<Deal>[] = [
  { key: "account", label: "Account" },
  { key: "region", label: "Region" },
  { key: "owner", label: "Owner" },
  { key: "amount", label: "Deal size", align: "end", format: (v) => money.format(v as number) },
  { key: "stage", label: "Stage", tone: (v) => STAGE_TONE[v as Stage] },
  { key: "close", label: "Expected close", mono: true },
];

export default function SheetFillDefault(props: Partial<SheetFillProps<Deal>>) {
  return (
    <SheetFill
      label="Q4 open deals"
      columns={dealColumns}
      rows={q4Deals}
      prompt="Fill this sheet with our 12 largest open deals for Q4: account, region, owner, deal size, stage and expected close date."
      {...props}
    />
  );
}
