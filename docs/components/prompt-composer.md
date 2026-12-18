# Prompt Composer: design spec

The message box for an AI product: a growing message field, attachment chips, a request for approval that becomes a status chip, a model picker, voice input, a send button that becomes stop, a folder picker and an apps menu.

- **Code:** `packages/ui/src/ai/prompt-composer/prompt-composer.tsx` (client component; React, `@helvane/core`, `motion`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/prompt-composer/examples/default.tsx`, mock marks in `examples/marks.tsx`
- **Live QA page:** http://localhost:3100/components/prompt-composer
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
╭ tray: surface-raised, radius 20, 4px padding ──────────────╮
│ ╭ card: surface, hairline, radius 16 ────────────────────╮ │
│ │ [▤ brief.pdf 212 KB ×]      tray, only with attachments │ │
│ │ Start by typing...                        message field │ │
│ │ [+] [✋ Request approval]          Auto ⌄  [mic]  [↑]    │ │
│ ╰────────────────────────────────────────────────────────╯ │
│  ▰ Work in a folder                    Connect apps ◆ ◇ ○  │
╰────────────────────────────────────────────────────────────╯
```

| Part (`data-slot`) | Spec |
|---|---|
| `prompt-composer` | `<form>`, the tray: `bg-surface-raised`, 1px `border`, `rounded-overlay` (20px), 4px padding, max width 680px, a size container. `data-state` = `idle`, `listening` or `streaming`. A click outside a control focuses the message field. No `overflow-hidden`, so menus can open over it. |
| `prompt-composer-card` | `bg-surface`, 1px `border`, `rounded-card` (16 = 20 − 4). The border goes to `border-strong` while the field has keyboard focus. |
| `prompt-composer-tray` | Opens only when there is an attachment. One 40px line that scrolls sideways. |
| `prompt-composer-chip` | 32px, `rounded-control`, icon, name (truncates, full name in `title`), mono meta, remove button (`rounded-inner`). |
| `prompt-composer-input` | `<textarea>`, `body-5` (16px). Two lines when empty; grows to `maxRows`, then scrolls. |
| `prompt-composer-attach` | Plus button. 36px, `rounded-control` (16 − 8), 40px hit area, 44px on touch. |
| `prompt-composer-approval` | "Request approval" ghost button with a hand icon. After the request it is replaced in place by a status chip: `tone-warning` fill and text, shield icon, `approvedLabel`. Pressing the chip turns it off. `data-state` = `idle`, `busy` or `approved`. Below a 24rem container both show only their icon. |
| `prompt-composer-model` | A plain text trigger with a chevron that flips when open. |
| `prompt-composer-count` | Hidden until the text is within 10% of `maxLength`. It then fades in to the left of the model picker, outside the flow, so nothing moves. Over the limit it shows "−12". |
| `prompt-composer-voice` | Mic button; an accent dot breathes while listening. |
| `prompt-composer-send` | 36px square, `rounded-control`. Empty: `bg-fg-faint` and `aria-disabled`. With text: inverted ink. Streaming: ink with a stop square. |
| `prompt-composer-footer` | 40px row on the tray (not in the card), no divider. Left: solid folder glyph in `accent-fg` and "Work in a folder" or the folder name (truncates first, full name in `title`). Right: "Connect apps" and the marks of the first three apps (40% opacity when not connected). |

### Menus

All three open above their trigger: `rounded-card` popup, 8px padding, `shadow-float`, items `rounded-control` (16 − 8).

| Menu | Spec |
|---|---|
| Model | Listbox, right edge on the trigger, 288px. Each item: 16px icon, name (`title-4`), one-line description (`caption-5`), check mark when selected. |
| Folder | Listbox, left edge on the trigger, 280px, heading "Work in a folder". Items: folder icon and name. Picking the chosen folder again clears it. |
| Apps | Menu of `menuitemcheckbox` items, right edge on the trigger, 256px. It stays open while you check items. |

In a narrow container a popup is moved sideways on open so that it stays inside the composer.

### Icons and mock marks

`models`, `folders` and `apps` items take an optional `icon` (a node, 14–16px) and `description`. An app with no icon gets a letter tile; a folder gets a folder icon. The demo's marks are original glyphs for invented products, drawn in `examples/marks.tsx` and coloured with chart tokens passed in as props. The component itself uses tokens only.

## 2. Behaviour

| Action | Result |
|---|---|
| Enter | Sends. Shift+Enter adds a line. An Enter that confirms an IME composition does not send. |
| Send | Calls `onSubmit(text, { model, attachments, folder, apps, approved })`. An uncontrolled composer clears itself. |
| Voice | The `dictation` transcript appears word by word (150 ms each) in the field in `fg-muted`; the field is read-only meanwhile. Escape discards it. Enter, the voice button, or the end of the transcript adds it to the message. This is a demo: connect real speech recognition through `value`. |
| Request approval | `aria-busy` and a spinner for `approvalDuration` (default 1300 ms). A second press in that time cancels. Then `onRequestApproval` runs, approval turns on (`onApprovedChange(true)`) and the chip appears. The rest of the composer stays usable throughout. |
| Menus | Keyboard model: `aria-activedescendant`. Focus moves to the popup; Up/Down (wrap), Home and End move the active item; Enter or Space selects; Escape or Tab closes and returns focus to the trigger. A click outside closes. |

## 3. Motion and layout stability

| Motion | Value |
|---|---|
| Menu open | Opacity and scale 0.95 → 1 from the corner next to the trigger, 200 ms `ease-standard`. Close: 100 ms. CSS transitions on a mounted, inert popup, so a fast open and close reverses. |
| Request ↔ chip | Both sit in one grid cell and cross-fade with opacity and scale, 200 ms in, 150 ms out. The cell is as wide as the wider one, so its width never changes. |
| Attachment tray | `grid-template-rows` 0fr ↔ 1fr, 200 ms. Height animates here on purpose: you added the first file or removed the last, and the field would otherwise jump 40px in one step. |
| Chip in / out | Opacity and scale 0.96, 200 ms in, 150 ms out. Neighbours slide with a transform. |
| Send | Fill and text colour change over 200 ms; arrow and stop square cross-fade. |
| Press | Every button scales to 0.96. |

Nothing moves unless you caused it: the count is out of flow, the approval cell has a fixed width, menus float, and the folder name only takes free space. The field grows with the text you type or dictate; that growth is not animated, because it must keep up with typing.

Reduced motion: transitions are removed, the transcript appears at once, and the dot is still.

## 4. Accessibility

| Need | How |
|---|---|
| Names | The field has `aria-label` (`label`). Icon buttons have an `aria-label`. Triggers name their current choice ("Model: Auto"). The chip is a pressed toggle named by `approvedLabel`. |
| Announcements | One polite live region: model, folder and app changes, removed files, dictation, approval states, sent. The count is linked with `aria-describedby`. |
| Not colour alone | Selected items have a check mark. The chip has a shield and a label. Over the limit shows a minus sign and a spoken sentence. |
| Focus | Removing a chip moves focus to the field. Closing a menu returns focus to its trigger. When the request button and the chip swap, focus follows. |
| Touch | Every control is 44px on coarse pointers. |

## 5. API

```tsx
<PromptComposer
  value / defaultValue / onValueChange
  placeholder="Start by typing..."
  models={[{ value, label, description?, icon? }]} model / defaultModel / onModelChange
  onSubmit={(text, { model, attachments, folder, apps, approved }) => …}
  status="idle" onStop={…}
  onAttach={…} attachments={[…]} onRemoveAttachment={(id) => …}
  onRequestApproval={(text, detail) => …} approvalDuration={1300}
  approved / defaultApproved / onApprovedChange approvedLabel="Unrestricted access"
  dictation="Demo transcript"
  folders={[{ value, label, icon? }]} folder / defaultFolder / onFolderChange
  apps={[{ value, label, description?, icon? }]} connectedApps / defaultConnectedApps / onAppsChange
  maxLength={2000} maxRows={8} label="Message" disabled textareaRef
/>
```

## 6. Open items

- Menus are positioned with CSS inside the composer. An ancestor with `overflow: hidden` close above it can clip them. The Popover API with anchor positioning would fix that, but needs a fallback first.
- No type-ahead in the menus.
- The bundle size against the 5 KB budget has not been measured.
