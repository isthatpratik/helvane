"use client";

import { useState } from "react";
import { type Source, SourceChips, type SourceChipsProps } from "../source-chips";

/** Sources behind an answer about rounding invoice totals in currencies with no minor unit. */
export const sources: Source[] = [
  {
    id: "iso-4217",
    title: "ISO 4217 currency codes and minor units",
    url: "https://www.iso.org/iso-4217-currency-codes.html",
    domain: "iso.org",
    date: "Jan 1, 2026",
    dateTime: "2026-01-01",
    snippet:
      "The minor unit is the number of digits after the decimal separator. JPY and KRW have a minor unit of 0, so amounts are whole numbers.",
    cite: "JPY and KRW have a minor unit of 0",
  },
  {
    id: "zero-decimal",
    title: "Zero-decimal currencies",
    url: "https://docs.stripe.com/currencies#zero-decimal",
    domain: "docs.stripe.com",
    date: "Nov 18, 2026",
    dateTime: "2026-11-18",
    snippet:
      "For zero-decimal currencies, send the amount without multiplying by 100. To charge ¥500, pass an amount of 500.",
    cite: "send the amount without multiplying by 100",
  },
  {
    id: "totals",
    title: "src/billing/totals.ts",
    url: "https://github.com/helvane-demo/ledger/blob/main/src/billing/totals.ts",
    domain: "github.com",
    date: "Dec 16, 2026",
    dateTime: "2026-12-16",
    snippet:
      "invoiceTotal() rounds each line and then adds the lines. Three lines that each round down lose one yen against the order page.",
    cite: "rounds each line and then adds the lines",
  },
  {
    id: "rfc-rounding",
    title: "RFC 0042: Round once per invoice",
    url: "https://handbook.helvane.example/rfc/0042-round-once",
    domain: "handbook.helvane.example",
    date: "Dec 2, 2026",
    dateTime: "2026-12-02",
    snippet: "Sum in minor units and round once, at the invoice level. Per-line rounding stays in the PDF preview only.",
    cite: "round once, at the invoice level",
  },
];

/**
 * An answer with inline citation markers. A marker in the text and its chip
 * share one pinned state, so the example uses the controlled API.
 */
export default function SourceChipsDefault(props: Partial<SourceChipsProps>) {
  const [pinned, setPinned] = useState<string | null>(props.defaultActiveId !== undefined ? props.defaultActiveId : "totals");
  const active = props.activeId !== undefined ? props.activeId : pinned;

  function onActiveChange(id: string | null) {
    setPinned(id);
    props.onActiveChange?.(id);
  }

  return (
    <div className="flex w-full max-w-140 flex-col gap-4">
      <p className="body-5 text-pretty text-fg">
        Yen and won have no minor unit, so invoice totals must be whole{" "}
        <span className="whitespace-nowrap">numbers.<Ref n={1} active={active} onPin={onActiveChange} /></span> Send them as is, without the usual multiply by{" "}
        <span className="whitespace-nowrap">100.<Ref n={2} active={active} onPin={onActiveChange} /></span> <span className="text-fg-muted">The bug:</span> the code
        rounds every line before it adds them, which loses one unit on some{" "}
        <span className="whitespace-nowrap">invoices.<Ref n={3} active={active} onPin={onActiveChange} /></span> Round once per invoice{" "}
        <span className="whitespace-nowrap">instead.<Ref n={4} active={active} onPin={onActiveChange} /></span>
      </p>
      <SourceChips {...props} sources={sources} activeId={active} onActiveChange={onActiveChange} />
    </div>
  );
}

/** An inline citation marker. It pins the same source as its chip. */
function Ref({ n, active, onPin }: { n: number; active: string | null; onPin: (id: string | null) => void }) {
  const source = sources[n - 1];
  if (!source) return null;
  const on = active === source.id;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Pin source ${n}: ${source.title}`}
      onClick={() => onPin(on ? null : source.id)}
      className={
        "caption-4 relative mx-0.5 inline-grid h-4 min-w-4 place-items-center rounded-inner px-1 align-text-top font-mono tabular-nums outline-none " +
        "transition-[background-color,color] duration-150 ease-standard focus-visible:ring-2 focus-visible:ring-ring " +
        "after:absolute after:-inset-1 pointer-coarse:after:-inset-3 " +
        (on ? "bg-fg text-bg" : "bg-tone-neutral-fill text-fg-muted hover:text-fg")
      }
    >
      {n}
    </button>
  );
}
