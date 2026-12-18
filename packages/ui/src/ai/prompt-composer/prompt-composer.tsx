"use client";

import { cn, DURATION, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  FileText,
  Folder,
  Image as ImageIcon,
  Mic,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type PromptComposerStatus = "idle" | "streaming";

export interface PromptOption {
  /** The value passed to the change callbacks. */
  value: string;
  /** The name the user sees. */
  label: string;
}

export interface PromptAttachment {
  id: string;
  /** File name, e.g. "totals.test.ts". Long names truncate. */
  name: string;
  /** Picks the icon. Default `file`. */
  kind?: "file" | "image";
  /** Short detail next to the name, e.g. "4 KB". */
  meta?: string;
}

export interface PromptSubmitDetail {
  /** The selected model, when there is a model picker. */
  model?: string;
  /** The attachments shown when the message was sent. */
  attachments: PromptAttachment[];
  /** The chosen folder, or `null`. */
  folder: string | null;
  /** Values of the connected apps. */
  apps: string[];
}

export interface PromptComposerProps
  extends Omit<ComponentProps<"form">, "onSubmit" | "children" | "defaultValue" | "onChange"> {
  /** The message text (controlled). */
  value?: string;
  /** The message text on first render (uncontrolled). Default "". */
  defaultValue?: string;
  /** Called on every edit. */
  onValueChange?: (value: string) => void;
  /** Placeholder of the message field. Default "Ask anything". */
  placeholder?: string;
  /** Models to pick from. Default: Auto and two models. An empty list hides the picker. */
  models?: PromptOption[];
  /** Selected model (controlled). */
  model?: string;
  /** Selected model on first render (uncontrolled). Default: the first model. */
  defaultModel?: string;
  /** Called when the user picks a model. */
  onModelChange?: (model: string) => void;
  /** Called with the trimmed message when the user sends. An uncontrolled composer clears itself afterwards. */
  onSubmit?: (value: string, detail: PromptSubmitDetail) => void;
  /** Called when the user stops a reply. The send button is a stop button while `status` is `streaming`. */
  onStop?: () => void;
  /** `streaming` while a reply is being written. Default `idle`. */
  status?: PromptComposerStatus;
  /** Called when the user presses the plus button. Open your file picker here. Without it, the button is not shown. */
  onAttach?: () => void;
  /**
   * Attached files. Pass an array (even an empty one) to show the attachment
   * tray. The tray keeps its height when empty, so adding a file moves nothing.
   */
  attachments?: PromptAttachment[];
  /** Called when the user removes an attachment. Without it, chips have no remove button. */
  onRemoveAttachment?: (id: string) => void;
  /** Called when a request for approval completes. Without it, the button is not shown. */
  onRequestApproval?: (value: string, detail: PromptSubmitDetail) => void;
  /** How long the request shows its loading state, in ms. Press the button again in that time to cancel. Default 1300. */
  approvalDuration?: number;
  /**
   * Demo transcript for voice mode. The words appear one by one in the message
   * field. Without it, the voice button is not shown. Connect real speech
   * recognition in your app and feed the text through `value`.
   */
  dictation?: string;
  /** Folders the agent can work in. An empty list hides the picker. */
  folders?: PromptOption[];
  /** Chosen folder (controlled). `null` for none. */
  folder?: string | null;
  /** Chosen folder on first render (uncontrolled). Default `null`. */
  defaultFolder?: string | null;
  /** Called when the user picks a folder. Picking the chosen folder again clears it (`null`). */
  onFolderChange?: (folder: string | null) => void;
  /** Apps the agent can connect to. An empty list hides the menu. */
  apps?: PromptOption[];
  /** Connected apps (controlled). */
  connectedApps?: string[];
  /** Connected apps on first render (uncontrolled). Default none. */
  defaultConnectedApps?: string[];
  /** Called when the user connects or disconnects an app. */
  onAppsChange?: (apps: string[]) => void;
  /** Character limit. Shows a count; over the limit, sending is blocked and the count says by how much. */
  maxLength?: number;
  /** Text lines before the field scrolls. Default 8. */
  maxRows?: number;
  /** Name of the message field for screen readers. Default "Message". */
  label?: string;
  /** Blocks typing and sending. */
  disabled?: boolean;
  /** Ref to the message field, e.g. to focus it. */
  textareaRef?: Ref<HTMLTextAreaElement>;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const DEFAULT_MODELS: PromptOption[] = [
  { value: "auto", label: "Auto" },
  { value: "vane-swift", label: "Vane Swift" },
  { value: "vane-deep", label: "Vane Deep" },
];

const NO_OPTIONS: PromptOption[] = [];

/** One line of `body-6`, in px. The message field is two lines tall when empty. */
const LINE = 20;

const DICTATION = {
  /** Time between words, in ms. */
  word: 150,
  /** After the last word, the transcript is added to the message. */
  settle: 800,
} as const;

/** How long the approval button shows its check mark after a request, in ms. */
const APPROVAL_DONE = 1600;

/** A chip scales in from 0.96. A removed chip fades faster; its neighbours slide over with a transform. */
const CHIP = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: DURATION.base, ease: EASE_STANDARD } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: DURATION.fast, ease: EASE_STANDARD } },
  layout: { duration: DURATION.base, ease: EASE_STANDARD },
} as const;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/**
 * Quiet toolbar control: icon, or icon and label.
 *
 * Radius: the card is `rounded-overlay` (20) and the controls sit 8px inside
 * it, so they are `rounded-container` (12).
 * Hit area: the control is 36px tall; a pseudo-element adds 2px on each side
 * (40px). Controls are 4px apart, so two hit areas never overlap. 44px on touch.
 */
const TOOL = cn(
  "caption-4 group/tool relative inline-flex h-9 pointer-coarse:h-11 min-w-9 pointer-coarse:min-w-11 max-w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-container px-2.5 text-fg-muted",
  "before:absolute before:-inset-0.5 pointer-coarse:before:inset-0",
  "transition-[background-color,color,scale] duration-150 ease-standard",
  "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
  "aria-expanded:bg-tone-neutral-fill aria-expanded:text-fg aria-pressed:bg-tone-neutral-fill aria-pressed:text-fg",
  "disabled:pointer-events-none",
  FOCUS,
);

/** Two glyphs in one grid cell cross-fade with a small scale, so a swap can reverse at any moment. */
const GLYPH = "col-start-1 row-start-1 inline-flex transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none";
const GLYPH_OFF = "scale-50 opacity-0 duration-150";

/* ─────────────────────────────────────────────────────────────────────────
 * PromptComposer
 *
 *   ┌──────────────────────────────────────────────┐
 *   │ [chip] [chip]                 attachment tray │
 *   │ Message field (grows with the text)           │
 *   │ [+] [Model ▾] [mic] [Request approval]  [↑]   │  toolbar
 *   ├──────────────────────────────────────────────┤
 *   │ [▢ Work in a folder]         [A B C Connect]  │  footer
 *   └──────────────────────────────────────────────┘
 * ───────────────────────────────────────────────────────────────────────── */

export function PromptComposer({
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Ask anything",
  models = DEFAULT_MODELS,
  model,
  defaultModel,
  onModelChange,
  onSubmit,
  onStop,
  status = "idle",
  onAttach,
  attachments,
  onRemoveAttachment,
  onRequestApproval,
  approvalDuration = 1300,
  dictation,
  folders = NO_OPTIONS,
  folder,
  defaultFolder = null,
  onFolderChange,
  apps = NO_OPTIONS,
  connectedApps,
  defaultConnectedApps,
  onAppsChange,
  maxLength,
  maxRows = 8,
  label = "Message",
  disabled = false,
  textareaRef,
  className,
  onClick,
  onKeyDown,
  ...props
}: PromptComposerProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const text = value ?? innerValue;
  const [innerModel, setInnerModel] = useState(defaultModel ?? models[0]?.value);
  const currentModel = model ?? innerModel;
  const [innerFolder, setInnerFolder] = useState<string | null>(defaultFolder);
  const currentFolder = folder !== undefined ? folder : innerFolder;
  const [innerApps, setInnerApps] = useState<string[]>(defaultConnectedApps ?? []);
  const currentApps = connectedApps ?? innerApps;

  /** Words of the transcript heard so far. `null` when voice mode is off. */
  const [heard, setHeard] = useState<number | null>(null);
  const [approval, setApproval] = useState<"idle" | "busy" | "done">("idle");
  const [announcement, setAnnouncement] = useState("");

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const approvalTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const countId = useId();

  const words = useMemo(() => (dictation ?? "").split(/\s+/).filter(Boolean), [dictation]);
  const listening = heard !== null;
  // While listening, the field shows the message plus the words heard so far.
  const shown = listening ? [text.trimEnd(), words.slice(0, heard).join(" ")].filter(Boolean).join(" ") : text;

  const streaming = status === "streaming";
  const over = maxLength !== undefined ? shown.length - maxLength : 0;
  const canSend = !disabled && !streaming && !listening && text.trim().length > 0 && over <= 0;

  const detail: PromptSubmitDetail = {
    model: currentModel,
    attachments: attachments ?? [],
    folder: currentFolder,
    apps: currentApps,
  };
  // The approval timer and the dictation timer read the newest values when they fire.
  const latest = useRef({ text, detail, onRequestApproval, endDictation });
  latest.current = { text, detail, onRequestApproval, endDictation };

  useEffect(() => () => clearTimeout(approvalTimer.current), []);

  // Browsers with `field-sizing: content` grow the field in CSS. The others get the height from script.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, maxRows * LINE)}px`;
  }, [shown, maxRows]);

  // Voice mode: one word at a time, then the transcript is added to the message.
  // Reduced motion is read here, after mount, and shows the whole transcript at once.
  useEffect(() => {
    if (heard === null) return;
    if (heard >= words.length) {
      const id = setTimeout(() => latest.current.endDictation(true), DICTATION.settle);
      return () => clearTimeout(id);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setHeard(reduce ? words.length : heard + 1), DICTATION.word);
    return () => clearTimeout(id);
  }, [heard, words.length]);

  function setText(next: string) {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  }

  function endDictation(keep: boolean) {
    if (heard === null) return;
    if (keep) setText(shown);
    setHeard(null);
    setAnnouncement(keep ? "Dictation added to the message" : "Dictation discarded");
  }

  function toggleDictation() {
    if (listening) return endDictation(true);
    setHeard(0);
    setAnnouncement("Listening. Press Escape to discard.");
  }

  function send() {
    if (!canSend) return;
    onSubmit?.(text.trim(), detail);
    if (value === undefined) setInnerValue("");
    setAnnouncement("Message sent");
  }

  function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  function onFieldKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    // An Enter that confirms an IME composition must not send. Safari reports it as keyCode 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (listening) endDictation(true);
    else send();
  }

  function removeAttachment(item: PromptAttachment) {
    onRemoveAttachment?.(item.id);
    setAnnouncement(`Removed ${item.name}`);
    // The chip's button unmounts: keep focus inside the composer.
    inputRef.current?.focus({ preventScroll: true });
  }

  function pickModel(next: string) {
    if (model === undefined) setInnerModel(next);
    onModelChange?.(next);
    setAnnouncement(`Model: ${models.find((option) => option.value === next)?.label ?? next}`);
  }

  function pickFolder(picked: string) {
    // Picking the chosen folder again clears it.
    const next = picked === currentFolder ? null : picked;
    if (folder === undefined) setInnerFolder(next);
    onFolderChange?.(next);
    setAnnouncement(next ? `Working in ${folders.find((option) => option.value === next)?.label ?? next}` : "No folder");
  }

  function toggleApp(picked: string) {
    const on = !currentApps.includes(picked);
    const next = on ? [...currentApps, picked] : currentApps.filter((app) => app !== picked);
    if (connectedApps === undefined) setInnerApps(next);
    onAppsChange?.(next);
    const name = apps.find((option) => option.value === picked)?.label ?? picked;
    setAnnouncement(on ? `${name} connected` : `${name} disconnected`);
  }

  // The request never blocks the composer: you can keep typing, and a second press cancels it.
  function requestApproval() {
    clearTimeout(approvalTimer.current);
    if (approval === "busy") {
      setApproval("idle");
      setAnnouncement("Approval request cancelled");
      return;
    }
    setApproval("busy");
    setAnnouncement("Requesting approval");
    approvalTimer.current = setTimeout(() => {
      setApproval("done");
      setAnnouncement("Approval requested");
      latest.current.onRequestApproval?.(latest.current.text.trim(), latest.current.detail);
      approvalTimer.current = setTimeout(() => setApproval("idle"), APPROVAL_DONE);
    }, approvalDuration);
  }

  const showTray = attachments !== undefined;
  const folderLabel = folders.find((option) => option.value === currentFolder)?.label;
  const modelLabel = models.find((option) => option.value === currentModel)?.label ?? "Model";

  return (
    <MotionConfig reducedMotion="user">
      <form
        data-slot="prompt-composer"
        data-state={streaming ? "streaming" : listening ? "listening" : "idle"}
        data-disabled={disabled || undefined}
        onSubmit={onFormSubmit}
        // A click on the card itself, not on a control, focuses the message field.
        onClick={(event) => {
          onClick?.(event);
          if ((event.target as HTMLElement).closest("button,a,input,select,textarea,[role=listbox],[role=menu]")) return;
          inputRef.current?.focus();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && listening) endDictation(false);
        }}
        className={cn(
          "@container w-full max-w-170 cursor-text rounded-overlay border border-border bg-surface",
          "transition-[border-color] duration-150 ease-standard focus-within:border-border-strong",
          "data-disabled:opacity-60",
          className,
        )}
        {...props}
      >
        {showTray && <AttachmentTray attachments={attachments} onRemove={onRemoveAttachment ? removeAttachment : undefined} />}

        <div data-slot="prompt-composer-field" className={cn("px-4 pb-2", showTray ? "pt-2" : "pt-4")}>
          <textarea
            ref={(node) => {
              inputRef.current = node;
              if (typeof textareaRef === "function") return textareaRef(node);
              if (textareaRef) textareaRef.current = node;
            }}
            data-slot="prompt-composer-input"
            name="message"
            aria-label={label}
            rows={2}
            value={shown}
            placeholder={listening ? "Listening" : placeholder}
            disabled={disabled}
            // The transcript is not editable until it is added to the message.
            readOnly={listening}
            enterKeyHint="send"
            aria-describedby={maxLength !== undefined ? countId : undefined}
            aria-invalid={over > 0 || undefined}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onFieldKeyDown}
            // The field grows with the text the user types or dictates, up to `maxRows`, then scrolls.
            // The growth is not animated: it must keep up with typing.
            style={{ maxHeight: maxRows * LINE, minHeight: 2 * LINE }}
            className={cn(
              "body-6 pointer-coarse:text-base block w-full resize-none bg-transparent outline-none [field-sizing:content] placeholder:text-fg-subtle",
              "transition-[color] duration-150 ease-standard",
              listening ? "text-fg-muted" : "text-fg",
            )}
          />
        </div>

        <div data-slot="prompt-composer-toolbar" className="flex items-center gap-1 px-2 pb-2">
          {onAttach && (
            <button type="button" data-slot="prompt-composer-attach" aria-label="Attach a file" disabled={disabled} onClick={onAttach} className={TOOL}>
              <Icon>
                <Plus size={16} />
              </Icon>
            </button>
          )}

          {models.length > 0 && (
            <Menu
              kind="listbox"
              slot="prompt-composer-model"
              label="Model"
              triggerLabel={`Model: ${modelLabel}`}
              items={models}
              selected={currentModel ? [currentModel] : []}
              onSelect={pickModel}
              disabled={disabled}
              className="min-w-0 shrink"
            >
              <Icon className="@xs:hidden">
                <Sparkles size={16} />
              </Icon>
              <span className="hidden min-w-0 truncate @xs:block">{modelLabel}</span>
              <Chevron />
            </Menu>
          )}

          {words.length > 0 && (
            <button
              type="button"
              data-slot="prompt-composer-voice"
              aria-label={listening ? "Stop dictation and keep the text" : "Dictate"}
              aria-pressed={listening}
              disabled={disabled}
              onClick={toggleDictation}
              className={TOOL}
            >
              <Icon>
                <Mic size={16} />
              </Icon>
              {/* The live dot: the same breathing dot as other live states. Still under reduced motion. */}
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent transition-[opacity,scale] duration-200 ease-standard motion-reduce:animate-none",
                  listening ? "animate-breathe" : "scale-50 opacity-0 duration-150",
                )}
              />
            </button>
          )}

          {onRequestApproval && (
            <button
              type="button"
              data-slot="prompt-composer-approval"
              data-state={approval}
              aria-busy={approval === "busy"}
              aria-label={approval === "busy" ? "Requesting approval. Press to cancel." : "Request approval"}
              disabled={disabled}
              onClick={requestApproval}
              className={TOOL}
            >
              <span aria-hidden className="grid shrink-0 place-items-center">
                <span className={cn(GLYPH, approval !== "idle" && GLYPH_OFF)}>
                  <ShieldCheck size={16} />
                </span>
                {/* Rune Icons has no spinner, so the ring is drawn here. It turns only while the request runs. */}
                <span
                  className={cn(
                    GLYPH,
                    "size-3.5 place-self-center rounded-full border-2 border-fg-faint border-t-fg",
                    approval === "busy" ? "animate-spin" : GLYPH_OFF,
                  )}
                />
                <span className={cn(GLYPH, "text-tone-success-fg", approval !== "done" && GLYPH_OFF)}>
                  <Check size={16} />
                </span>
              </span>
              {/* The label keeps its text, so the button keeps its width while it loads. */}
              <span className="hidden @lg:block">Request approval</span>
            </button>
          )}

          <span className="ml-auto flex shrink-0 items-center gap-2 pl-1">
            {maxLength !== undefined && (
              <span
                id={countId}
                data-slot="prompt-composer-count"
                data-state={over > 0 ? "over" : "ok"}
                className={cn(
                  "caption-5 hidden shrink-0 font-mono tabular-nums transition-[color] duration-150 ease-standard @md:block data-[state=over]:block",
                  over > 0 ? "text-tone-danger-fg" : "text-fg-subtle",
                )}
              >
                {/* The sign and the words carry the state, not only the colour. */}
                {over > 0 ? (
                  <>
                    <span aria-hidden>−{over.toLocaleString("en-US")}</span>
                    <span className="sr-only">{over.toLocaleString("en-US")} characters over the limit</span>
                  </>
                ) : (
                  <>
                    {shown.length.toLocaleString("en-US")}
                    <span aria-hidden> / </span>
                    <span className="sr-only"> of </span>
                    {maxLength.toLocaleString("en-US")}
                    <span className="sr-only"> characters</span>
                  </>
                )}
              </span>
            )}
            <SendButton streaming={streaming} canSend={canSend} onStop={onStop} />
          </span>
        </div>

        {(folders.length > 0 || apps.length > 0) && (
          <div data-slot="prompt-composer-footer" className="flex items-center gap-1 border-border border-t p-2">
            {/* The folder name shrinks first, so "Connect apps" stays in place. */}
            {folders.length > 0 && (
              <Menu
                kind="listbox"
                slot="prompt-composer-folder"
                label="Work in a folder"
                triggerLabel={folderLabel ? `Folder: ${folderLabel}` : "Work in a folder"}
                title={folderLabel}
                items={folders}
                selected={currentFolder ? [currentFolder] : []}
                onSelect={pickFolder}
                disabled={disabled}
                className="min-w-0 shrink"
              >
                <Icon>
                  <Folder size={14} />
                </Icon>
                <span className={cn("min-w-0 truncate transition-[color] duration-150 ease-standard", folderLabel && "text-fg")}>
                  {folderLabel ?? "Work in a folder"}
                </span>
              </Menu>
            )}
            {apps.length > 0 && (
              <Menu
                kind="menu"
                slot="prompt-composer-apps"
                label="Connect apps"
                triggerLabel={`Connect apps, ${currentApps.length} connected`}
                items={apps}
                selected={currentApps}
                onSelect={toggleApp}
                disabled={disabled}
                align="end"
                className="ml-auto shrink-0"
              >
                <span aria-hidden className="flex shrink-0 gap-0.5">
                  {apps.slice(0, 3).map((app) => (
                    <LetterTile key={app.value} label={app.label} on={currentApps.includes(app.value)} />
                  ))}
                </span>
                <span>Connect apps</span>
              </Menu>
            )}
          </div>
        )}

        {/* Polite: what the user changed (model, folder, apps, files, dictation, approval, sent). */}
        <div role="status" className="sr-only">
          {announcement}
        </div>
      </form>
    </MotionConfig>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Menu: the model picker, the folder picker and the apps menu.
 *
 * Keyboard model: `aria-activedescendant`. When the popup opens, focus moves
 * to the popup itself and stays there; the arrow keys move the active item
 * and the popup points at it. Up and Down (they wrap), Home and End move;
 * Enter or Space selects; Escape or Tab closes and returns focus to the
 * trigger. A listbox closes when you select; the apps menu stays open,
 * because its items are checkable.
 *
 * The popup stays mounted and is inert while closed. It opens above its
 * trigger, scaling from the corner next to the trigger (200ms), and closes
 * faster (100ms). Both are CSS transitions, so a quick open and close
 * reverses from where it is. Only opacity and scale move.
 * ───────────────────────────────────────────────────────────────────────── */

function Menu({
  kind,
  slot,
  label,
  triggerLabel,
  title,
  items,
  selected,
  onSelect,
  align = "start",
  disabled,
  className,
  children,
}: {
  kind: "listbox" | "menu";
  slot: string;
  /** Name of the popup. */
  label: string;
  /** Name of the trigger, including the current choice. */
  triggerLabel: string;
  title?: string;
  items: PromptOption[];
  selected: string[];
  onSelect: (value: string) => void;
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    popup.current?.focus({ preventScroll: true });
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function show() {
    setActive(Math.max(items.findIndex((item) => selected.includes(item.value)), 0));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(item: PromptOption | undefined) {
    if (!item) return;
    onSelect(item.value);
    if (kind === "listbox") close();
  }

  function onPopupKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = items.length - 1;
    switch (event.key) {
      case "ArrowDown":
        setActive(active === last ? 0 : active + 1);
        break;
      case "ArrowUp":
        setActive(active === 0 ? last : active - 1);
        break;
      case "Home":
        setActive(0);
        break;
      case "End":
        setActive(last);
        break;
      case "Enter":
      case " ":
        choose(items[active]);
        break;
      case "Escape":
        // Keep Escape from also discarding a dictation.
        event.stopPropagation();
        close();
        break;
      case "Tab":
        // Focus returns to the trigger, then Tab moves on from there.
        close();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <span ref={root} data-slot={slot} data-state={open ? "open" : "closed"} className={cn("relative inline-flex", className)}>
      <button
        ref={trigger}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup={kind}
        aria-expanded={open}
        aria-controls={`${id}-popup`}
        title={title}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          show();
        }}
        className={cn(TOOL, "shrink")}
      >
        {children}
      </button>

      <div
        ref={popup}
        id={`${id}-popup`}
        role={kind}
        aria-label={label}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        tabIndex={-1}
        inert={!open}
        onKeyDown={onPopupKeyDown}
        onBlur={(event) => {
          if (!root.current?.contains(event.relatedTarget)) setOpen(false);
        }}
        className={cn(
          // A real floating layer: this is where the float shadow belongs.
          "absolute bottom-full z-10 mb-2 w-max max-w-64 min-w-44 cursor-default rounded-container border border-border bg-surface p-1 shadow-float outline-none",
          "transition-[opacity,scale] duration-200 ease-standard motion-reduce:scale-100 motion-reduce:transition-none",
          align === "end" ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left",
          !open && "pointer-events-none scale-95 opacity-0 duration-100",
        )}
      >
        {items.map((item, i) => {
          const on = selected.includes(item.value);
          return (
            <div
              key={item.value}
              id={`${id}-${i}`}
              role={kind === "menu" ? "menuitemcheckbox" : "option"}
              aria-selected={kind === "listbox" ? on : undefined}
              aria-checked={kind === "menu" ? on : undefined}
              data-active={i === active || undefined}
              onPointerMove={() => i !== active && setActive(i)}
              onClick={() => choose(item)}
              className={cn(
                // Popup radius 12 − padding 4 = 8. Moving between items is high-frequency, so the highlight does not animate.
                "caption-4 flex h-8 pointer-coarse:h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-fg-muted",
                "data-active:bg-tone-neutral-fill data-active:text-fg",
              )}
            >
              {kind === "menu" && <LetterTile label={item.label} on={on} />}
              <span className="min-w-0 flex-1 truncate" title={item.label}>
                {item.label}
              </span>
              {/* The check mark says "selected"; it does not depend on colour. */}
              <Icon className={cn("text-fg transition-[opacity,scale] duration-150 ease-standard", !on && "scale-50 opacity-0")}>
                <Check size={14} />
              </Icon>
            </div>
          );
        })}
      </div>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Attachment tray
 *
 * One line with a fixed height. It scrolls sideways and never wraps, so the
 * message field below it stays where it is when a chip arrives or leaves. An
 * empty tray shows a short hint in the same space.
 * ───────────────────────────────────────────────────────────────────────── */

function AttachmentTray({
  attachments,
  onRemove,
}: {
  attachments: PromptAttachment[];
  onRemove?: (item: PromptAttachment) => void;
}) {
  const empty = attachments.length === 0;
  return (
    <div data-slot="prompt-composer-tray" className="relative mx-2 mt-2 h-8 pointer-coarse:h-11">
      <p
        aria-hidden={!empty}
        data-slot="prompt-composer-tray-empty"
        className={cn(
          "caption-5 pointer-events-none absolute inset-0 flex items-center px-2 text-fg-subtle",
          "transition-[opacity] duration-200 ease-standard motion-reduce:transition-none",
          !empty && "opacity-0 duration-150",
        )}
      >
        No files attached
      </p>
      <ul aria-label="Attachments" className="flex h-full items-center gap-1.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
        <AnimatePresence initial={false} mode="popLayout">
          {attachments.map((item) => (
            <motion.li
              key={item.id}
              layout="position"
              initial={CHIP.initial}
              animate={CHIP.animate}
              exit={CHIP.exit}
              transition={{ layout: CHIP.layout }}
              data-slot="prompt-composer-chip"
              // Card radius 20 − 8px inset = 12. The remove button sits 4px inside the chip: 12 − 4 = 8.
              className="flex h-8 pointer-coarse:h-10 max-w-56 shrink-0 cursor-default items-center gap-1.5 rounded-container border border-border bg-surface-raised pr-1 pl-2.5"
            >
              <Icon className="text-fg-subtle">{item.kind === "image" ? <ImageIcon size={14} /> : <FileText size={14} />}</Icon>
              <span className="caption-4 min-w-0 truncate text-fg" title={item.name}>
                {item.name}
              </span>
              {item.meta && <span className="caption-5 shrink-0 font-mono text-fg-subtle tabular-nums">{item.meta}</span>}
              {onRemove ? (
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => onRemove(item)}
                  className={cn(
                    // The hit area fills the chip's height and reaches its right edge (32px, 40px on touch). Chips are 6px apart, so hit areas do not overlap.
                    "relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-control text-fg-subtle outline-none",
                    "before:absolute before:-inset-1 pointer-coarse:before:-inset-2",
                    "transition-[background-color,color,scale] duration-150 ease-standard",
                    "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
                    "focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <Icon>
                    <X size={12} />
                  </Icon>
                </button>
              ) : (
                <span className="w-1.5" />
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Send / stop
 *
 * One button that stays in place. The arrow and the stop square are both
 * mounted and cross-fade. An empty composer uses `aria-disabled`: the button
 * stays focusable, and a blocked press does nothing.
 * ───────────────────────────────────────────────────────────────────────── */

function SendButton({ streaming, canSend, onStop }: { streaming: boolean; canSend: boolean; onStop?: () => void }) {
  const blocked = !streaming && !canSend;
  return (
    <button
      type={streaming ? "button" : "submit"}
      data-slot="prompt-composer-send"
      data-state={streaming ? "stop" : blocked ? "blocked" : "send"}
      aria-label={streaming ? "Stop the reply" : "Send message"}
      aria-disabled={blocked || undefined}
      onClick={(event) => {
        if (streaming) return onStop?.();
        if (blocked) event.preventDefault();
      }}
      className={cn(
        "relative grid size-9 pointer-coarse:size-11 shrink-0 cursor-pointer place-items-center rounded-container bg-fg text-bg",
        "before:absolute before:-inset-0.5 pointer-coarse:before:inset-0",
        "transition-[opacity,scale] duration-150 ease-standard active:scale-[0.96]",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:active:scale-100",
        FOCUS,
      )}
    >
      <span aria-hidden className={cn(GLYPH, streaming && GLYPH_OFF)}>
        <ArrowUp size={16} />
      </span>
      {/* Rune Icons has no plain stop glyph, so the square is drawn here. */}
      <span aria-hidden className={cn(GLYPH, "size-2.5 rounded-xs bg-current", !streaming && GLYPH_OFF)} />
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Small parts
 * ───────────────────────────────────────────────────────────────────────── */

function Icon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span aria-hidden className={cn("inline-flex shrink-0", className)}>
      {children}
    </span>
  );
}

function Chevron() {
  return (
    <Icon className="text-fg-subtle transition-[rotate] duration-200 ease-standard group-aria-expanded/tool:rotate-180 motion-reduce:transition-none">
      <ChevronDown size={14} />
    </Icon>
  );
}

/** An app's mark: its first letter in a small tile. Ink when connected. No brand logos. */
function LetterTile({ label, on, className }: { label: string; on: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      data-state={on ? "on" : "off"}
      className={cn(
        "label-mono grid size-5 shrink-0 place-items-center rounded-inner tracking-normal transition-[background-color,color] duration-150 ease-standard",
        on ? "bg-fg text-bg" : "bg-tone-neutral-fill text-tone-neutral-fg",
        className,
      )}
    >
      {label.charAt(0)}
    </span>
  );
}
