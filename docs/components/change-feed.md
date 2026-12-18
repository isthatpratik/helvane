# Change Feed: design spec

A compact "what changed since …" list. New rows arrive at the top without moving the reader.

- **Code:** `packages/ui/src/ai/change-feed/change-feed.tsx` (client component; React, `@helvane/core`, `motion`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/change-feed/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/change-feed
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
What changed since Monday                    7 CHANGES
──────────────────────────────────────────────────────
Orbit Retail promised $12,900 for Friday           Tue
● PROMISED · Tally, moved into the forecast
──────────────────────────────────────────────────────
Northwind Labs paid plan part 1, $4,200      Yesterday
● MATCHED · Tally, matched and posted
```

| Part (`data-slot`) | Spec |
|---|---|
| `change-feed` | `<section>` named by the title. `bg-surface`, 1px `border`, `rounded-card`. |
| `change-feed-header` | 44px. Title in `title-4` ("since …" in `fg-muted`) and the count in `label-mono`. |
| `change-feed-list` | Fixed height: `rows` × 56px (default 4 rows). Scrolls inside. Focusable, so the keyboard can scroll it. |
| `change-feed-item` | 56px, two lines: the change (`body-6`, truncates, full text in `title`) with the time (mono) on the right; then a 6px status dot, the status in `label-mono` and the actor. The dot's colour supports the label; the label carries the meaning. |
| `change-feed-new` | A floating "N new" pill over the list. It appears when rows arrive while you are scrolled down, and returns you to the top. |

## 2. How space is handled

The list has a fixed height, so a new row never changes the height of the card. Nothing outside the card moves.

Inside the list:

- **At the top:** the new row fades in and settles 8px down (300 ms). The older rows slide down one row with a transform (`layout="position"`).
- **Scrolled down:** your place holds. Before paint, the scroll position moves by 56px for each new row, and the "N new" pill appears. Nothing animates under you. `overflow-anchor` is off, so the browser does not adjust a second time.

Pass the time as a string (`time`); the component does not read the clock, so server and client render the same.

## 3. Motion

| Motion | Value |
|---|---|
| New row | Opacity and 8px translate, 300 ms `EASE_STANDARD`. Removed rows fade in 150 ms. First render does not animate. |
| "N new" pill | Opacity and 4px translate: 200 ms in, 150 ms out. Scales to 0.96 while pressed. Scroll to top is smooth, or instant under reduced motion. |

## 4. Accessibility

New rows arrive by themselves, so they are not announced. The pill is a real button and is `inert` while hidden. Each time is a `<time>` element; pass `dateTime` for the machine value.

## 5. API

```tsx
<ChangeFeed
  items={[{ id, tone: "success", status: "Matched", text: "…", actor: "Tally", time: "2h", dateTime }]}
  title="What changed" since="Monday" rows={4} emptyLabel="Nothing changed yet."
/>
```

`tone`: `neutral` | `accent` | `success` | `warning` | `danger` | `info`.

## 6. Open items

- Rows have one fixed height. A change that needs two lines of text is truncated.
