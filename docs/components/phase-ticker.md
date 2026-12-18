# Phase Ticker: design and motion spec

A one-line status for a long agent task. A segmented hairline rule has one segment per phase and fills as phases complete. The current phase name and an mm:ss timer sit above it.

- **Code:** `packages/ui/src/ai/phase-ticker/phase-ticker.tsx` (one file)
- **Demo data:** `packages/ui/src/ai/phase-ticker/examples/default.tsx` (a live task and a failed task)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/phase-ticker
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
●  Run billing tests                              3/5   01:42   ← label row   h 20
━━━━━━━━━━  ━━━━━━━━━━  ──▬▬──────  ──────────  ──────────      ← rule        4px, 4px gaps, mt 8
complete    complete    current     upcoming    upcoming
```

| Part (`data-slot`) | Spec |
|---|---|
| `phase-ticker` | `role="group"` named by `label`. Max width 480px. `data-state` = `running`, `done` or `failed`. |
| `phase-ticker-live` | Running: a breathing accent dot. Done: a check in the success tone. Failed: a cross in the danger tone. |
| `phase-ticker-label` | Body 6, truncated. The phase name while running (`fg`), "Done" when done (`fg-muted`), "Failed at {phase}" when failed (danger tone). |
| `phase-ticker-count` | `label-mono`, `fg-subtle`: the current phase out of the total. |
| `phase-ticker-time` | Caption 5 mono, tabular numbers, `fg-subtle`. `mm:ss`, then `h:mm:ss`. |
| `phase-ticker-rule` | `role="progressbar"`, 4px tall, segments share the width with 4px gaps. |
| `phase-ticker-segment` | Track `fg-faint`. Each segment has its phase name as `title`. `data-state`: `complete` (`fg-muted` fill), `current` (a half-width accent sweep), `failed` (danger fill), `upcoming` (empty). |

---

## 2. Motion

| Motion | Value |
|---|---|
| Phase complete | The segment fills from the left: `scaleX` 0 → 1 in 500 ms on `ease-standard`. |
| Current segment | A half-width accent bar moves through the segment with `translateX`, 1.6 s ease-in-out, then repeats after 0.2 s. Under reduced motion it is a still half fill. |
| Label swap | The new label fades in from 4px below in 200 ms. The old one leaves upward in 150 ms. |
| Live dot | `animate-breathe` and `animate-breathe-ring`. Stops under reduced motion. |
| Timer | Ticks on each whole second from `startedAt` by writing `textContent`, so a tick never re-renders React. It stops while the tab is hidden and freezes when the task ends. |

---

## 3. Accessibility

| Need | How |
|---|---|
| Progress | `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax` = phases, `aria-valuenow` = completed phases, and `aria-valuetext` such as "Phase 3 of 5: Run billing tests". |
| Timer | `role="timer"` with the name "Elapsed time". A timer region is not announced by default. |
| Announcements | A `role="status"` region announces only the end: "Done" or "Failed at …". Phase changes are not announced, because they happen by themselves. |
| Not colour alone | Done and failed each have an icon and a word. The failed segment is also named in the label. |

---

## 4. API

```tsx
<PhaseTicker
  phases={["Plan the change", "Edit 4 files", "Run billing tests", "Review the diff", "Open a pull request"]}
  current={2}             // index of the phase in progress
  status="running"        // "running" | "done" | "failed"
  startedAt={startedAt}   // ms since epoch: the timer counts up live
  elapsed={elapsedMs}     // or a fixed time in ms (wins over startedAt)
  label="Fix invoice rounding"   // name for screen readers, default "Agent task"
/>
```

Use 2–8 phases with short names. Pass `elapsed` when the task ends if you need an exact final time.

---

## 5. Not built yet

- **Per-phase durations** in a tooltip on each segment.
- **Automated tests** come with M0's test setup.
