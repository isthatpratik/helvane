# Prompt Composer: design spec

The message box for an AI product: a growing message field, attachment chips, a model picker, voice input, a request for approval, a send button that becomes stop, a folder picker and an apps menu.

- **Code:** `packages/ui/src/ai/prompt-composer/prompt-composer.tsx` (client component; React, `@helvane/core`, `motion`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/prompt-composer/examples/default.tsx`
- **Live QA page:** http://localhost:3100/qa/prompt-composer
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────────────────────────────┐
│ [▤ totals.ts 2 KB ×] [▣ yen-invoice-drift.png ×]     │ ← tray, one fixed line
│ Why are yen invoice totals one unit lower…           │ ← message field, 2–8 lines
│ [+] [Vane Deep ⌄] [mic] [⛨ Request approval]  62/2,000 [↑] │ ← toolbar
├──────────────────────────────────────────────────────┤
│ [▢ ledger/src/billing]            [I C T Connect apps] │ ← footer
└──────────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `prompt-composer` | `<form>`. `bg-surface`, 1px `border`, `rounded-overlay` (20px), max width 680px, a size container. `data-state` = `idle`, `listening` or `streaming`. A click on the card, outside a control, focuses the message field. The border goes to `border-strong` while focus is inside. |
| `prompt-composer-tray` | Shown when `attachments` is an array. One 32px line that scrolls sideways and never wraps. Empty: "No files attached" in the same space. |
| `prompt-composer-chip` | 32px, `rounded-container` (12 = 20 − 8), icon, name (truncates, full name in `title`), mono meta, remove button (`rounded-control`, 8 = 12 − 4). |
| `prompt-composer-input` | `<textarea>`, `body-6`, 16px on touch (no zoom on iOS). Two lines when empty; grows to `maxRows`, then scrolls. |
| `prompt-composer-attach`, `-voice`, `-approval` | Quiet 36px controls, `rounded-container`, 40px hit area, 44px on touch. The approval label shows from a 32rem container; below that it is the icon. |
| `prompt-composer-model` | Listbox trigger with the model name and a chevron. Below a 20rem container it is an icon and the chevron. |
| `prompt-composer-count` | Shown with `maxLength`, from a 28rem container, and always when over the limit ("−12"). Mono, tabular. |
| `prompt-composer-send` | 36px inverted ink button. Arrow, or a stop square while `status="streaming"`. `aria-disabled` when there is nothing to send. |
| `prompt-composer-folder` | Listbox trigger. Shows "Work in a folder" or the folder name. The name truncates first and has the full value in `title`. Picking the chosen folder again clears it. Hidden when `folders` is empty. |
| `prompt-composer-apps` | Menu trigger with letter tiles for the first three apps (ink when connected) and "Connect apps". It does not shrink. Hidden when `apps` is empty. |

Radius is concentric: card 20, controls 8px inside it 12, menu popup 12, items 4px inside it 8.

## 2. Behaviour

| Action | Result |
|---|---|
| Enter | Sends. Shift+Enter adds a line. An Enter that confirms an IME composition does not send. |
| Send | Calls `onSubmit(text, { model, attachments, folder, apps })`. An uncontrolled composer clears itself. |
| Voice | The `dictation` transcript appears word by word (150 ms each) in the message field in `fg-muted`; the field is read-only meanwhile. Escape discards it. Enter, the voice button, or the end of the transcript adds it to the message. This is a demo: connect real speech recognition through `value`. |
| Request approval | `aria-busy` and a spinner for `approvalDuration` (default 1300 ms), then `onRequestApproval` runs and a check mark shows for 1.6 s. A second press during the loading state cancels. The rest of the composer stays usable. |
| Menus | Keyboard model: `aria-activedescendant`. Focus moves to the popup; Up/Down (wrap), Home and End move the active item; Enter or Space selects; Escape or Tab closes and returns focus to the trigger. Listboxes close on select; the apps menu stays open (`menuitemcheckbox`). A click outside closes. |

## 3. Motion and layout stability

| Motion | Value |
|---|---|
| Menu open | Opacity and scale 0.95 → 1 from the corner next to the trigger, 200 ms `ease-standard`. Close: 100 ms. CSS transitions on a mounted, inert popup, so a fast open and close reverses. |
| Chip in / out | Opacity and scale 0.96, 200 ms in, 150 ms out. Neighbours slide with a transform (`layout="position"`). |
| Send ↔ stop, approval icon | Glyphs share one grid cell and cross-fade with scale, 200 ms in, 150 ms out. |
| Press | Every button scales to 0.96. |
| Live dot | The accent dot on the voice button breathes while listening. |

Nothing below the composer moves unless you type: the tray has a fixed height, the approval button keeps its label and width, menus float, and the folder name only takes free space. The message field grows with the text you type or dictate; this growth is not animated, because it must keep up with typing.

Reduced motion: transitions are removed, the transcript appears at once, and the dot is still.

## 4. Accessibility

| Need | How |
|---|---|
| Names | The field has `aria-label` (`label`). Icon buttons have an `aria-label`. Triggers name their current choice ("Model: Vane Deep"). |
| Announcements | One polite live region: model, folder and app changes, removed files, dictation, approval states, sent. |
| Not colour alone | Selected items have a check mark. Over the limit shows a minus sign and a spoken sentence. |
| Focus | Removing a chip moves focus to the field. Closing a menu returns focus to its trigger. |

## 5. API

```tsx
<PromptComposer
  value / defaultValue / onValueChange
  placeholder="Ask anything"
  models={[{ value: "auto", label: "Auto" }, …]} model / defaultModel / onModelChange
  onSubmit={(text, { model, attachments, folder, apps }) => …}
  status="idle" onStop={…}
  onAttach={…} attachments={[…]} onRemoveAttachment={(id) => …}
  onRequestApproval={(text, detail) => …} approvalDuration={1300}
  dictation="Demo transcript"
  folders={[…]} folder / defaultFolder / onFolderChange
  apps={[…]} connectedApps / defaultConnectedApps / onAppsChange
  maxLength={2000} maxRows={8} label="Message" disabled textareaRef
/>
```

## 6. Open items

- Menus open upward and are positioned with CSS inside the card. A parent with `overflow: hidden` close above the card can clip them. Moving them to the Popover API with anchor positioning needs a fallback first.
- No type-ahead in the menus.
- The bundle size against the 5 KB budget has not been measured.
