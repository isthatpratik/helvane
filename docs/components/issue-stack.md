# Issue Stack: design and motion spec

Shows the issues your agents are working on, one card at a time, stacked like a deck that moves on by itself.

- **Code:** `packages/ui/src/ai/issue-stack/issue-stack.tsx` (one file, ~600 lines including comments)
- **Demo data:** `packages/ui/src/ai/issue-stack/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/issue-stack
- **Category:** AI patterns · **Tier:** Pro candidate · **Style:** Calm

---

## 1. Anatomy

```
                 ┌─────────────────────────────┐   ← depth 2: 16px higher, 92% size, 44% opacity
               ┌─┴─────────────────────────────┴─┐ ← depth 1:  8px higher, 96% size, 72% opacity
  ┌────────────┴─────────────────────────────────┴────────────┐
  │ [■] ⑂ #528                                    3 min ago   │ ← header      h 24
  │                                                           │   12px
  │ Checkout fails for saved cards in Safari                  │ ← title       Title 4, 1 line
  │ Saved cards stopped loading after Tuesday's release.      │   4px
  │ Patch is testing a fix.                                   │ ← summary     Body 6, 2 lines
  │                                                           │   (fills)
  │ ▂▄▆ Urgent   👥 1.3K                   Patch is on it  ◉  │ ← footer      h 20
  └───────────────────────────────────────────────────────────┘   card: 360 × 168, padding 16
     ‹  ━━━━━  ─────  ─────  ─────  ─────  ─────  ›              ← controls    mt 12
```

| Part | Spec |
|---|---|
| **Root** | Max width 360px (`max-w-90`). It's the only tab stop. Focus ring 2px `ring`, offset 4px, keyboard only. |
| **Stack area** | Fixed height 168px (`h-42`) plus 16px top margin, so the two peeking cards have room. |
| **Card** | `bg-surface`, a 1px `border` all round, radius 16px (`rounded-2xl`), `shadow-card`, padding 16px. Its height never changes, so short and long issues don't make the layout jump. |
| **Kind tile** | 24 × 24, radius 6px, a tone tint (`bg-tone-*-fill`) with a 14px icon in `text-tone-*-fg`. |
| **Source** | 14px Phosphor git icon + label in Geist Mono, Caption 5, `fg-muted`. A merged PR icon uses the accent tone. Truncates before the time does. |
| **Time** | Caption 5, `fg-subtle`, tabular numbers, pinned right. |
| **Title** | Title 4 (14/20, medium), `fg`, one line with an ellipsis. |
| **Summary** | Body 6 (14/20, regular), `fg-muted`, clamped to 2 lines, `text-pretty` to avoid orphaned words. |
| **Priority** | Three bars, 3px wide, 4/8/12px tall, 2px apart. Low lights 1 bar, medium 2, high 3. Urgent lights all 3 and turns the bars and label to the danger tone. Each has a text label and a `title` tooltip. |
| **Impact** | Either users (icon + compact count, e.g. 1.3K) or diff (`+318 −41` in mono, success/danger tones). The full numbers are in a tooltip. |
| **Agent** | Label (Caption 4, `fg-subtle`) + a 16px mark: an 18% tint of the agent's colour with a 6px solid dot. While `working`, the dot breathes and a 1px ring ripples outward. |
| **Controls** | Two 28px icon buttons with a segmented timeline between them. Segments are 2px tall with 4px gaps. Past segments are full, future ones empty, and the active one fills over `interval`. |

All colours are semantic tokens from `@helvane/core/styles.css`, so light and dark mode need no component code.

---

## 2. Motion

Everything uses Helvane's base curve **`cubic-bezier(0.22, 1, 0.36, 1)`**. It's fast out of the gate and settles softly, so movement feels weighted rather than springy. Only `transform` and `opacity` are animated. All the numbers live in the `STACK`, `EXIT` and `DURATION` constants at the top of the file.

### 2.1 The resting stack

Each card has a **depth**: 0 is the front, 1 and 2 peek out behind, and 3+ wait invisibly in one shared slot.

| Depth | y | scale | opacity | content |
|---|---|---|---|---|
| 0 | 0 | 1.00 | 1.00 | visible |
| 1 | −8px | 0.96 | 0.72 | hidden |
| 2 | −16px | 0.92 | 0.44 | hidden |
| 3+ | −24px | 0.88 | 0 | hidden |

Cards scale from their **top edge** (`origin-top`), so each one's top border peeks out exactly 8px above the card in front. **The cards behind show only their surface**, because their text fades out. That's the main difference from busier stacks: you see depth, not clutter.

### 2.2 Going forward (autoplay, →, swipe left)

```
time (ms)   0         260  265                         650
            │─────────│────│──────────────────────────│
old front   drops 16px, shrinks to 98%, fades out      ← stays on top (z = count+1)
                       │jump to the back while invisible│
                            fades in at its new depth (or stays hidden)
others      every card steps one depth closer over 500ms
new front   reaches depth 0 → its content fades in (400ms, after a 120ms delay, rising 4px)
```

1. **The old front card leaves** (650ms keyframe animation). For the first 40% it drops 16px, scales to 0.98 and fades to 0, *while staying on top of everything*. In the next instant, while it's invisible, it jumps to the back slot and its z-index drops. For the rest of the time it fades in at the back.
2. **Every other card steps one depth forward** (500ms): it moves down 8px, grows 4% and gets 28% more opaque. Its z-index switches instantly, so the new front card is already on top as it grows.
3. **The new front card's content reveals itself:** a 120ms delay (so the card has mostly arrived), then a 400ms fade with a 4px rise. Text never moves while it's still blurred by motion.

### 2.3 Going back (←, swipe right, Home)
The same idea in reverse. The arriving card **rises into the front from the exit position** (16px below, 98%, transparent), the old front steps back one depth, and the deepest visible card fades into the hidden slot.

### 2.4 Micro-motion
- **Agent mark (working):** the dot scales 1 → 0.6 → 1, and a ring scales 0.9 → 1.75 while fading out, every 1.6s on the base curve.
- **Step buttons:** background and colour change over 300ms on hover, and the button presses to 96% scale when clicked.
- **Drag:** the front card follows a horizontal drag with elastic resistance (0.18) and snaps back. Past 48px, or with a flick over 400px/s, it moves on.

### 2.5 The timer is the progress bar
The active segment's fill is a CSS animation (`scaleX 0 → 1`, linear, for `interval` ms). **When it finishes, the stack moves on.** So:
- Pausing autoplay just sets `animation-play-state: paused`. The bar freezes where it is and resumes from that point, with no separate timers to keep in sync.
- It's the only linear motion in the system, on purpose: a timer has to show time honestly.

### 2.6 When it pauses
Autoplay runs only while **all** of these are true: `autoPlay` is on, there's more than one issue, the user doesn't prefer reduced motion, the stack is on screen, the browser tab is visible, and nobody is hovering, focusing or dragging it.

### 2.7 Reduced motion
`MotionConfig reducedMotion="user"` turns movement into instant changes (opacity still fades), autoplay is off, and the agent mark stops breathing (`motion-reduce:animate-none`).

---

## 3. Accessibility

| Need | How |
|---|---|
| What is it | `role="region"`, `aria-roledescription="carousel"` and a `label` (default "Issues") |
| Each card | `role="group"`, `aria-roledescription="slide"`, labelled "2 of 6: Add team invites to onboarding" |
| Hidden cards | `aria-hidden` + `inert`, so they can't be read or focused |
| Keyboard | One tab stop. ←/↑ previous, →/↓ next, Home first, End last |
| Announcements | A polite live region reads the new issue **only while paused**, never while it moves by itself |
| Buttons | Labelled "Previous issue" and "Next issue" |
| Not colour alone | Priority, users and diff always have text next to the icon, plus a tooltip with full wording |

---

## 4. API

```tsx
<IssueStack
  issues={issues}             // Issue[]: newest or most urgent first
  autoPlay                    // default true
  interval={4000}             // ms per issue, minimum 1500
  label="Agent issues"        // carousel name for screen readers
  defaultIndex={0}            // uncontrolled start
  index={i}                   // or controlled…
  onIndexChange={(i, issue) => setI(i)}
  className="…"
/>
```

```ts
interface Issue {
  id: string;
  title: string;
  summary?: string;
  icon?: ReactNode;                     // Phosphor icon, weight="bold" recommended
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
  source?: { type: "pr" | "merged" | "branch"; label: string };
  time?: string;                        // already formatted, e.g. "3 min ago"
  priority?: "urgent" | "high" | "medium" | "low";   // default "medium"
  users?: number;                       // for issues that hit people…
  diff?: { added: number; removed: number };        // …or the size of a code change
  agent?: { name: string; color?: string; working?: boolean };
}
```

**Content guidelines:** keep titles to one line (~40 characters) and summaries to two short sentences (~80 characters): what happened, then what the agent is doing about it.

---

## 5. Not built yet
- **Cycle variant:** a vertical strip where the next issue grows out of a slim row above. A good second variant once the stack has been reviewed.
- **Figma component:** to be designed in the M1 pass, once the real tokens replace the placeholder values.
- **Automated tests** (behaviour, axe, visual baselines): these come with M0's test setup.
