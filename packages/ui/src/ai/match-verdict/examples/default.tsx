"use client";

import { MatchVerdict, type MatchVerdictProps } from "../match-verdict";

/** A bookkeeping agent matched a bank line to the first part of an invoice paid in two parts. */
export default function MatchVerdictDefault(props: Partial<MatchVerdictProps>) {
  return (
    <MatchVerdict
      agentName="Tally"
      title="Match"
      description="$4,200.00 from Northwind Labs Ltd"
      left={{ label: "Bank line", value: "$4,200.00", detail: "Ref INV-2041 PART1 · Today, 09:14" }}
      right={{ label: "Invoice 2041", value: "$8,400.00", detail: "Plan payment 1 of 2 · Northwind Labs" }}
      confidence={98}
      reasons={[
        { id: "amount", text: "Amount fits the agreed payment plan" },
        { id: "reference", text: "Reference names the invoice" },
        { id: "payer", text: "Payer matches the customer" },
      ]}
      {...props}
    />
  );
}
