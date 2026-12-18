"use client";

import { type Source, SourceChips, type SourceChipsProps } from "../source-chips";

/** Sources behind an answer about rounding invoice totals in currencies with no minor unit. */
export const sources: Source[] = [
  {
    id: "iso-4217",
    title: "ISO 4217 currency codes and minor units",
    url: "https://www.iso.org/iso-4217-currency-codes.html",
    domain: "iso.org",
    snippet: "The minor unit is the number of digits after the decimal separator. JPY and KRW have a minor unit of 0, so amounts are whole numbers.",
  },
  {
    id: "zero-decimal",
    title: "Zero-decimal currencies",
    url: "https://docs.stripe.com/currencies#zero-decimal",
    domain: "docs.stripe.com",
    snippet: "For zero-decimal currencies, send the amount without multiplying by 100. To charge ¥500, pass an amount of 500.",
  },
  {
    id: "totals",
    title: "src/billing/totals.ts",
    url: "https://github.com/helvane-demo/ledger/blob/main/src/billing/totals.ts",
    domain: "github.com",
    snippet: "invoiceTotal() rounds each line and then adds the lines. Three lines that each round down lose one yen against the order page.",
  },
  {
    id: "rfc-rounding",
    title: "RFC 0042: Round once per invoice",
    url: "https://handbook.helvane.example/rfc/0042-round-once",
    domain: "handbook.helvane.example",
    snippet: "Sum in minor units and round once, at the invoice level. Per-line rounding stays in the PDF preview only.",
  },
];

export default function SourceChipsDefault(props: Partial<SourceChipsProps>) {
  return (
    <div className="flex w-full max-w-140 flex-col gap-3">
      <p className="body-6 text-pretty text-fg-muted">
        Yen and won have no minor unit, so the totals must be whole numbers. The code rounds every line before it adds
        them, which loses one unit on some invoices. Round once per invoice instead.
      </p>
      <SourceChips sources={sources} {...props} />
    </div>
  );
}
