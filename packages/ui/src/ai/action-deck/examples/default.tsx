"use client";

import { cn } from "@helvane/core";
import { type ReactNode, useState } from "react";
import { ArrowUpRight, FilePlus, MessageSquare, Search, Send, Wallet } from "runeicons-react";
import { ActionDeck, ActionDeckTrigger, type DeckAction } from "../action-deck";

type PromiseState = "kept" | "due" | "upcoming";

const PROMISES: PromiseState[] = [
  ...Array<PromiseState>(9).fill("kept"),
  ...Array<PromiseState>(2).fill("due"),
  ...Array<PromiseState>(3).fill("upcoming"),
];

const AGING = [
  { label: "1–30 days", amount: 7410, share: 0.57 },
  { label: "31–60 days", amount: 3880, share: 0.3 },
  { label: "61+ days", amount: 1650, share: 0.13 },
];

const RANGES = ["7D", "30D", "90D"] as const;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** An invoicing dashboard with an Action Deck scoped to it. */
export default function ActionDeckDefault() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("30D");
  const [last, setLast] = useState("");

  const actions: DeckAction[] = [
    {
      id: "chase",
      label: "Chase overdue",
      description: "7 invoices, $12,940",
      shortcut: "C",
      icon: <Send size={16} />,
      onSelect: () => setLast("Drafting reminders for 7 overdue invoices."),
    },
    {
      id: "plan",
      label: "Offer a plan",
      description: "Split a balance into payments",
      shortcut: "P",
      icon: <Wallet size={16} />,
      onSelect: () => setLast("Choose a customer to offer a payment plan."),
    },
    {
      id: "invoice",
      label: "New invoice",
      description: "Start from the last one",
      shortcut: "N",
      icon: <FilePlus size={16} />,
      onSelect: () => setLast("New invoice INV-2291 opened as a draft."),
    },
    {
      id: "ask",
      label: "Ask the agent",
      description: "About any account",
      shortcut: "A",
      icon: <MessageSquare size={16} />,
      onSelect: () => setLast("Tally is ready. Ask about any account."),
    },
  ];

  return (
    <ActionDeck
      actions={actions}
      label="Quick actions"
      className="w-full max-w-3xl rounded-overlay border border-border bg-bg"
    >
      <div data-slot="demo-dashboard" className="flex flex-col gap-4 p-3 @md/deck:p-4">
        {/* Top bar. No transform, opacity or z-index here, so the trigger can rise above the overlay. */}
        <header className="flex items-center gap-2">
          <ActionDeckTrigger />
          <button
            type="button"
            className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-3 text-fg-subtle transition-[border-color,color] duration-300 ease-standard hover:border-border-strong hover:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @md/deck:max-w-60 pointer-coarse:h-11"
          >
            <span aria-hidden className="inline-flex shrink-0">
              <Search size={14} />
            </span>
            <span className="caption-5 truncate">Search customers</span>
            <kbd className="label-mono ml-auto hidden text-fg-subtle @sm/deck:inline">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center -space-x-1.5" aria-label="3 people in this workspace" role="img">
            {[
              ["MO", "bg-tone-accent-fill text-tone-accent-fg"],
              ["AK", "bg-tone-info-fill text-tone-info-fg"],
              ["JS", "bg-tone-neutral-fill text-tone-neutral-fg"],
            ].map(([initials, tone]) => (
              <span
                key={initials}
                className={cn(
                  "grid size-7 place-items-center rounded-full label-mono ring-2 ring-bg",
                  tone,
                )}
              >
                {initials}
              </span>
            ))}
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="caption-5 min-h-4 min-w-0 flex-1 truncate text-fg-muted">
            {last || "Receivables, Nov 1 to Nov 30"}
          </p>
          <div className="flex rounded-full border border-border bg-surface p-0.5" role="group" aria-label="Range">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                className="caption-4 h-7 cursor-pointer rounded-full px-2.5 text-fg-subtle tabular-nums transition-[background-color,color] duration-300 ease-standard hover:text-fg aria-pressed:bg-surface-raised aria-pressed:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-10"
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 @md/deck:grid-cols-2">
          <Card title="Promised to pay">
            <p className="flex items-baseline gap-2">
              <span className="display-3 tabular-nums text-fg">$48.2k</span>
              <span className="caption-5 text-fg-subtle">14 customers</span>
            </p>
            <div className="flex flex-col gap-2">
              <ol className="flex flex-wrap gap-1" aria-label="14 promises: 9 kept, 2 due today, 3 upcoming">
                {PROMISES.map((p, i) => (
                  <li
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed list
                    key={i}
                    className={cn(
                      "size-3 rounded-full",
                      p === "kept" && "bg-fg",
                      p === "due" && "bg-accent",
                      p === "upcoming" && "border border-border-strong",
                    )}
                  />
                ))}
              </ol>
              <p className="caption-5 flex flex-wrap gap-x-3 text-fg-subtle tabular-nums" aria-hidden>
                <span>9 kept</span>
                <span className="text-accent-fg">2 due today</span>
                <span>3 upcoming</span>
              </p>
            </div>
          </Card>

          <Card title="Overdue">
            <p className="flex items-baseline gap-2">
              <span className="display-3 tabular-nums text-fg">$12.9k</span>
              <span className="caption-5 text-fg-subtle">7 invoices</span>
            </p>
            <dl className="flex flex-col gap-1.5">
              {AGING.map((a) => (
                <div key={a.label} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2">
                  <dt className="caption-5 text-fg-muted">{a.label}</dt>
                  <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-fg-faint">
                    <div className="h-full origin-left rounded-full bg-fg-muted" style={{ width: `${a.share * 100}%` }} />
                  </div>
                  <dd className="caption-5 text-right font-mono text-fg tabular-nums">{usd.format(a.amount)}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </ActionDeck>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
      <header className="flex items-center justify-between">
        <h3 className="title-4 text-fg-muted">{title}</h3>
        <span aria-hidden className="inline-flex shrink-0 text-fg-subtle">
          <ArrowUpRight size={14} />
        </span>
      </header>
      {children}
    </section>
  );
}
