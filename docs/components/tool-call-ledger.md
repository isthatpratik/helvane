# Tool Call Ledger: design and motion spec

A collapsible log of the tools an agent has run. Each row shows the tool, a short summary of its arguments, its status and how long it took. Rows with output expand to show it.

- **Code:** `packages/ui/src/ai/tool-call-ledger/tool-call-ledger.tsx` (one file)
- **Demo data:** `packages/ui/src/ai/tool-call-ledger/examples/default.tsx` (a self-running script)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/tool-call-ledger
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
┌───────────────────────────────────────────────────────────────┐
│ ⌄ Tool calls  6 calls · 4.9 s                ● 1 running  ✕ 1 failed │ ← header  h 44
├───────────────────────────────────────────────────────────────┤
│ › read_file   src/billing/totals.ts            ✓ Done      0.3 s │ ← row     h 40
│ ⌄ run_tests   pnpm test billing                ✕ Failed    2.6 s │
│   ┌───────────────────────────────────────────────────────────┐ │
│   │ FAIL  totals.test.ts › rounds yen per invoice             │ │ ← output  Caption 5 mono
│   └───────────────────────────────────────────────────────────┘ │
│   run_tests   pnpm test billing                ● Running   0.7 s │ ← live row
│   edit_file   src/billing/totals.test.ts       ◌ Queued      –   │
└───────────────────────────────────────────────────────────────┘   max 560
```

| Part (`data-slot`) | Spec |
|---|---|
| `tool-call-ledger` | `<section>` named by `label`. `bg-surface`, 1px `border`, `rounded-card`. `data-state` = `open` or `closed`. |
| `tool-call-ledger-header` | The `<summary>` of a `<details>`. 14px chevron (turns 90° when open), Title 4 label, then totals in Caption 5 mono. Running and failed counts sit on the right, each with an icon and a word. |
| `tool-call-ledger-totals` | "N calls · X s". X adds the durations of finished calls only. |
| `tool-call-ledger-item` | `<li>`, hairline between rows. `data-state` = `queued`, `running`, `done` or `failed`. |
| `tool-call-ledger-trigger` | The row's `<summary>`, only when the call has `output`. |
| `tool-call-ledger-tool` | Caption 4 mono, `fg`. |
| `tool-call-ledger-args` | Caption 5 mono, `fg-subtle`, one line, truncated, full value in `title`. |
| `tool-call-ledger-status` | 72px column. In a container narrower than 24rem, only the icon shows and the word stays for screen readers. Icon + word in the tone colour: Queued (clock, `fg-subtle`), Running (live dot, accent), Done (check, success), Failed (cross, danger). |
| `tool-call-ledger-duration` | 48px column, Caption 5 mono, tabular numbers, right-aligned. `0.3 s`, `12.0 s`, then `1:05`. |
| `tool-call-ledger-output` | A string renders in a `<pre>`: `bg-surface-raised`, `rounded-control`, max height 192px with scroll. Any other node renders as is. |
| `tool-call-ledger-live` | 12px live indicator: a 6px dot that breathes and a 1px ring that ripples out. |

---

## 2. Motion

| Motion | Value |
|---|---|
| New row | Fades in and rises 4px, 200 ms, `EASE_STANDARD`. The first render does not animate (`AnimatePresence initial={false}`). |
| Removed row | Fades out in 150 ms. |
| Output open and close | The row's `::details-content` animates `block-size` 0 ↔ auto (300 ms open, 200 ms close) with `interpolate-size: allow-keywords`. Height animates on purpose: you opened the row, and the rows below must move with it instead of jumping. The whole ledger collapses the same way. The output also fades in from 4px above. Browsers without `interpolate-size` open and close in one step. |
| Status change | The status mark is keyed by status, so a new mark fades and scales in from 0.5 over 200 ms. |
| Chevrons | Rotate 90° in 150 ms. |
| Live dot | `animate-breathe` and `animate-breathe-ring` (1.6 s loop). |
| Live duration | Redrawn every 100 ms by writing `textContent`, so a tick never re-renders React. It stops while the tab is hidden. |

Reduced motion: rows fade with no movement, the output only fades, and the live dot stops.

---

## 3. Accessibility

| Need | How |
|---|---|
| Disclosure | Native `<details>` and `<summary>` for the whole log and for each row. Enter and Space toggle them with no script. Collapsed output stays reachable by find-in-page. |
| Focus | `ring-2 ring-ring`, inset, on each summary. |
| Status | Every status has an icon and a word. Colour is extra. |
| Empty | With no calls, the log shows "No tool calls yet." |
| Announcements | None. Calls arrive by themselves, so the log does not interrupt a screen reader. |

---

## 4. API

```tsx
<ToolCallLedger
  calls={[
    { id: "1", tool: "read_file", args: "src/billing/totals.ts", status: "done", durationMs: 320, output: "…" },
    { id: "2", tool: "run_tests", args: "pnpm test billing", status: "running", startedAt: Date.now() },
  ]}
  label="Tool calls"     // default
  defaultOpen            // default true, uncontrolled…
  open={open}            // …or controlled
  onOpenChange={setOpen}
/>
```

`ToolCall`: `id`, `tool`, `args?`, `status`, `durationMs?` (finished calls), `startedAt?` (running calls, counts up live), `output?` (string or node; a call with output can expand).

---

## 5. Not built yet

- **Height animation** on open and close. `::details-content` with `interpolate-size` would do it, but it animates height, so it needs a written reason first.
- **Copy output** button inside the output panel.
- **Automated tests** come with M0's test setup.
