# Dot Sculpture: design spec

A 3D shape drawn as a grid of halftone dots. Each dot's size and ink follow the shape's shading, so a flat grid reads as a lit, curved form. Under the pointer, dots light up in colour and a short band of light runs along the shape, then everything fades back to ink. Keyboard focus plays one slow sweep from end to end.

- **Code:** `packages/ui/src/motion/dot-sculpture/dot-sculpture.tsx` (client component, Canvas 2D, no dependencies beyond React and `@helvane/core`)
- **Demo:** `packages/ui/src/motion/dot-sculpture/examples/default.tsx` (four feature cards for an invented CI product)
- **Live page:** http://localhost:3100/components/dot-sculpture
- **Category:** Effects · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────┐
│ Remote cache            001  │  ← your content (children), on top
│ Skip the work your team…     │
│                              │
│    · · ∙ ∙ ● ● ● ∙ ∙ · ·     │  ← canvas: the shape as dots, inside `area`
│  · ∙ ● ● ● ● ● ● ● ∙ ·       │
│                              │
│ ⁘ Relay CI                   │
└──────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `dot-sculpture` | The root `div`: `relative isolate overflow-hidden`. It receives pointer and focus events for the whole element, including events from its children. `data-state="active"` while the loop runs, `"idle"` at rest. |
| `dot-sculpture-canvas` | Fills the root, behind the children. `aria-hidden`, `pointer-events: none`. |

### Shapes

All four are parametric surfaces, made in code: u runs along the shape and v across it. They are rotated, projected with a small perspective, and drawn into the dot grid through a z-buffer, so the nearest surface wins each cell.

| `shape` | Form |
|---|---|
| `ribbon` | A twisted band on a check-mark path, thin at both ends. |
| `wave` | A rippled sheet seen from above, wide in the middle. |
| `arc` | A section of a thick ring: an arch. |
| `knot` | A trefoil knot drawn as a tube. |

`seed` changes the pose, the phase and the sparkle pattern. The same seed always gives the same frame.

### Shading and colour

- Shading = ambient + two-sided Lambert + a small highlight, then scaled by depth (nearer is brighter). A dot's radius is 22% to 86% of half the pitch, and its alpha is 12% to 90% of `fg`. Resting dots are always `fg`, so the shape reads on paper and on ink.
- Lit dots use the `tone`: `spectrum` (accent on about 40% of dots, the rest from `chart-2` to `chart-6`), `accent` (`accent` and `chart-1`), or `ink` (`fg`, the dot only grows). The colour grows from the centre of the ink dot instead of fading over it, so it never mixes into a muddy grey.
- Colours are read from the tokens and read again when a theme class, `data-theme` or the OS scheme changes.

## 2. Motion

| Cause | What moves |
|---|---|
| Pointer over the shape | Dots within `radius` (default 72px) light up. The strength falls off with distance, and a drifting threshold picks which dots pass, so the lit patch shimmers instead of forming a solid disc. |
| Pointer moves at least 0.6 × `radius` (at most every 160ms) | A short band starts at the nearest dot and runs both ways along the shape (u), within 3 × `radius` of where it started, and fades as it goes. |
| Keyboard focus on any child (`:focus-visible`), or a new `sweepKey` | One band runs from one end of the shape to the other in 1.5s. |
| Pointer leaves, or a band ends | Lit dots fade back to ink. `decay` (default 900ms) is the time to fade out. |

- The loop runs only while something is lit. At rest it stops and the canvas keeps the ink frame (one React state change when it wakes and one when it sleeps, never per frame).
- `useEffectCanvas` pauses the loop off-screen and in hidden tabs.
- Reduced motion: the ink frame is drawn once and nothing lights up. Pointer, focus and `sweepKey` do nothing.
- In the demo, the card border changes colour on hover (300ms, `ease-standard`, `transition-[border-color]`, removed under `motion-reduce`).

## 3. Accessibility

| Need | How |
|---|---|
| Meaning | The canvas is decorative (`aria-hidden`). The children carry the meaning. |
| Not pointer-only | Keyboard focus on a child plays a sweep. A replay button can pass a new `sweepKey`. |
| Demo cards | Each card is a list item. The title is a link whose `::after` covers the card, so the whole card is one target with one accessible name. The focus ring shows on the card with `has-[a:focus-visible]`. |
| Colour | Colour is decoration only. No state is shown by colour. |

## 4. Performance

Measured on 2026-12-19 in Chrome on the dev server, at 1440px wide, DPR 2, default quality (`medium`, 8px pitch), one card under a moving pointer for 3s. Time per animation-frame callback:

| Card | Mean | p95 | Max |
|---|---|---|---|
| Ribbon | 0.24 ms | 0.4 ms | 0.8 ms |
| Knot | 0.29 ms | 0.5 ms | 0.6 ms |

How it stays cheap:

- The projection runs once per size, shape, seed, quality or area change, not per frame. The ink layer is drawn once into an offscreen canvas at device resolution.
- A frame copies that layer with one `drawImage`, updates a typed array of lit strengths, and draws lit dots with one path and one fill per colour (at most six fills).
- `quality` sets the dot pitch: `low` 11px (DPR capped at 1), `medium` 8px, `high` 6px.

Bundle: about 4.8 KB gzipped (esbuild, minified, React and `@helvane/core` external). Budget: 15 KB.

Not measured: the one-off projection cost on resize.

## 5. API

```tsx
<DotSculpture
  shape="ribbon"            // "ribbon" | "wave" | "arc" | "knot"
  seed={3}
  tone="spectrum"           // "spectrum" | "accent" | "ink"
  radius={72}               // px
  decay={900}               // ms
  quality="medium"          // "low" | "medium" | "high"
  area={[0.3, 0, 0.12, 0]}  // [top, right, bottom, left] insets, fractions of the size
  paused={false}
  sweepKey={replayCount}    // change it to play one sweep
  className="aspect-4/5 rounded-card border border-border bg-surface"
>
  {/* your card content */}
</DotSculpture>
```

The root extends `div` props. Your `onPointerEnter`, `onPointerMove`, `onPointerLeave` and `onFocus` handlers still run.
