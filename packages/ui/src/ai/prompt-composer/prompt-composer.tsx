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
  Hand,
  Image as ImageIcon,
  Mic,
  Plus,
  ShieldCheck,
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
  /** One line under the name in a menu, e.g. "Quick answers for everyday tasks". */
  description?: string;
  /**
   * A small mark, 14–16px, e.g. your own SVG. Its colour is yours to set.
   * Without it, a model has no mark, a folder gets a folder icon, and an app
   * gets a tile with its first letter.
   */
  icon?: ReactNode;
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
  /** Whether approval is on. */
  approved: boolean;
}

export interface PromptComposerProps
  extends Omit<ComponentProps<"form">, "onSubmit" | "children" | "defaultValue" | "onChange"> {
  /** The message text (controlled). */
  value?: string;
  /** The message text on first render (uncontrolled). Default "". */
  defaultValue?: string;
  /** Called on every edit. */
  onValueChange?: (value: string) => void;
  /** Placeholder of the message field. Default "Start by typing...". */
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
  /** Attached files. The tray above the message field opens when there is at least one. */
  attachments?: PromptAttachment[];
  /** Called when the user removes an attachment. Without it, chips have no remove button. */
  onRemoveAttachment?: (id: string) => void;
  /** Called when a request for approval completes. Without it, the approval control is not shown. */
  onRequestApproval?: (value: string, detail: PromptSubmitDetail) => void;
  /** How long the request shows its loading state, in ms. Press the button again in that time to cancel. Default 1300. */
  approvalDuration?: number;
  /** Whether approval is on (controlled). The request button is then a status chip; pressing the chip turns it off. */
  approved?: boolean;
  /** Whether approval is on at first render (uncontrolled). Default false. */
  defaultApproved?: boolean;
  /** Called when approval turns on (a request completed) or off (the user pressed the chip). */
  onApprovedChange?: (approved: boolean) => void;
  /** Label of the status chip. Default "Unrestricted access". */
  approvedLabel?: string;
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
  /** Character limit. A count appears in the last 10% before the limit. Over the limit, sending is blocked and the count says by how much. */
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
  { value: "auto", label: "Auto", description: "Picks the best model for each task" },
  { value: "vane-swift", label: "Vane Swift", description: "Quick answers for everyday tasks" },
  { value: "vane-deep", label: "Vane Deep", description: "Careful writing and code" },
];

const NO_OPTIONS: PromptOption[] = [];

/** One line of `body-5` (16px × 1.6), in px. The message field is two lines tall when empty. */
const LINE = 25.6;

const DICTATION = {
  /** Time between words, in ms. */
  word: 150,
  /** After the last word, the transcript is added to the message. */
  settle: 800,
} as const;

/** A chip scales in from 0.96. A removed chip fades faster; its neighbours slide over with a transform. */
const CHIP = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: DURATION.base, ease: EASE_STANDARD } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: DURATION.fast, ease: EASE_STANDARD } },
  layout: { duration: DURATION.base, ease: EASE_STANDARD },
} as const;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/**
 * Quiet control: icon, or icon and label.
 *
 * Radius: the tray is `rounded-overlay` (20), the card sits 4px inside it and
 * is `rounded-card` (16), and the controls sit 8px inside the card, so they
 * are `rounded-control` (8).
 * Hit area: the control is 36px tall; a pseudo-element adds 2px on each side
 * (40px). Controls are 4px apart, so two hit areas never overlap. 44px on touch.
 */
const TOOL = cn(
  "caption-4 group/tool relative inline-flex h-9 pointer-coarse:h-11 min-w-9 pointer-coarse:min-w-11 max-w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-control px-2.5 text-fg-muted",
  "before:absolute before:-inset-0.5 pointer-coarse:before:inset-0",
  "transition-[background-color,color,scale] duration-150 ease-standard",
  "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
  "aria-expanded:bg-tone-neutral-fill aria-expanded:text-fg aria-pressed:bg-tone-neutral-fill aria-pressed:text-fg",
  "disabled:pointer-events-none",
  FOCUS,
);

/** Two layers in one grid cell cross-fade with a small scale, so a swap can reverse at any moment. */
const LAYER = "col-start-1 row-start-1 transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none";
const LAYER_OFF = "pointer-events-none scale-95 opacity-0 duration-150";
const GLYPH = cn(LAYER, "inline-flex");
const GLYPH_OFF = "scale-50 opacity-0 duration-150";

/* ─────────────────────────────────────────────────────────────────────────
 * PromptComposer
 *
 *   ╭ tray (surface-raised, radius 20, 4px padding) ───────────╮
 *   │ ╭ card (surface, hairline, radius 16) ─────────────────╮ │
 *   │ │ [chip] [chip]          attachments, only when present │ │
 *   │ │ Start by typing...                      message field │ │
 *   │ │ [+] [✋ Request approval]        Auto ⌄  [mic]  [↑]    │ │
 *   │ ╰──────────────────────────────────────────────────────╯ │
 *   │  ▰ Work in a folder                  Connect apps ◆ ◇ ○  │  footer, on the tray
 *   ╰──────────────────────────────────────────────────────────╯
 * ───────────────────────────────────────────────────────────────────────── */

export function PromptComposer({
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Start by typing...",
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
  approved,
  defaultApproved = false,
  onApprovedChange,
  approvedLabel = "Unrestricted access",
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
  const [innerApproved, setInnerApproved] = useState(defaultApproved);
  const isApproved = approved ?? innerApproved;

  /** Words of the transcript heard so far. `null` when voice mode is off. */
  const [heard, setHeard] = useState<number | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const requestRef = useRef<HTMLButtonElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const approvalTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const approvalFocus = useRef(false);
  const countId = useId();

  const words = useMemo(() => (dictation ?? "").split(/\s+/).filter(Boolean), [dictation]);
  const listening = heard !== null;
  // While listening, the field shows the message plus the words heard so far.
  const shown = listening ? [text.trimEnd(), words.slice(0, heard).join(" ")].filter(Boolean).join(" ") : text;

  const streaming = status === "streaming";
  const over = maxLength !== undefined ? shown.length - maxLength : 0;
  const nearLimit = maxLength !== undefined && shown.length >= maxLength * 0.9;
  const canSend = !disabled && !streaming && !listening && text.trim().length > 0 && over <= 0;

  const detail: PromptSubmitDetail = {
    model: currentModel,
    attachments: attachments ?? [],
    folder: currentFolder,
    apps: currentApps,
    approved: isApproved,
  };
  // The approval timer and the dictation timer read the newest values when they fire.
  const latest = useRef({ text, detail, onRequestApproval, endDictation, setApproved });
  latest.current = { text, detail, onRequestApproval, endDictation, setApproved };

  useEffect(() => () => clearTimeout(approvalTimer.current), []);

  // The request button and the status chip replace each other. If focus was on
  // the one that goes inert, move it to the one that takes its place.
  useEffect(() => {
    if (!approvalFocus.current) return;
    approvalFocus.current = false;
    (isApproved ? chipRef : requestRef).current?.focus({ preventScroll: true });
  }, [isApproved]);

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

  function setApproved(next: boolean) {
    approvalFocus.current = !!rootRef.current?.querySelector("[data-slot=prompt-composer-approval]")?.contains(document.activeElement);
    if (approved === undefined) setInnerApproved(next);
    onApprovedChange?.(next);
    setAnnouncement(next ? `${approvedLabel} is on` : `${approvedLabel} is off`);
  }

  // The request never blocks the composer: you can keep typing, and a second press cancels it.
  function requestApproval() {
    clearTimeout(approvalTimer.current);
    if (requesting) {
      setRequesting(false);
      setAnnouncement("Approval request cancelled");
      return;
    }
    setRequesting(true);
    setAnnouncement("Requesting approval");
    approvalTimer.current = setTimeout(() => {
      setRequesting(false);
      latest.current.onRequestApproval?.(latest.current.text.trim(), latest.current.detail);
      latest.current.setApproved(true);
    }, approvalDuration);
  }

  const files = attachments ?? [];
  const folderLabel = folders.find((option) => option.value === currentFolder)?.label;
  const modelLabel = models.find((option) => option.value === currentModel)?.label ?? "Model";

  return (
    <MotionConfig reducedMotion="user">
      <form
        ref={rootRef}
        data-slot="prompt-composer"
        data-state={streaming ? "streaming" : listening ? "listening" : "idle"}
        data-disabled={disabled || undefined}
        onSubmit={onFormSubmit}
        // A click on the composer itself, not on a control, focuses the message field.
        onClick={(event) => {
          onClick?.(event);
          if ((event.target as HTMLElement).closest("button,a,input,select,textarea,[role=listbox],[role=menu]")) return;
          inputRef.current?.focus();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && listening) endDictation(false);
        }}
        // No `overflow-hidden` here or on the card: the menus open over them.
        className={cn(
          "@container w-full max-w-170 cursor-text rounded-overlay border border-border bg-surface-raised p-1",
          "data-disabled:opacity-60",
          className,
        )}
        {...props}
      >
        <div
          data-slot="prompt-composer-card"
          className="rounded-card border border-border bg-surface transition-[border-color] duration-150 ease-standard has-[textarea:focus-visible]:border-border-strong"
        >
          <AttachmentTray attachments={files} onRemove={onRemoveAttachment ? removeAttachment : undefined} />

          <div data-slot="prompt-composer-field" className="px-4 pt-3.5 pb-1">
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
                "body-5 block w-full resize-none bg-transparent outline-none [field-sizing:content] placeholder:text-fg-subtle",
                "transition-[color] duration-150 ease-standard",
                listening ? "text-fg-muted" : "text-fg",
              )}
            />
          </div>

          <div data-slot="prompt-composer-toolbar" className="flex items-center gap-1 p-2">
            {onAttach && (
              <button type="button" data-slot="prompt-composer-attach" aria-label="Attach a file" disabled={disabled} onClick={onAttach} className={TOOL}>
                <Icon>
                  <Plus size={16} />
                </Icon>
              </button>
            )}

            {onRequestApproval && (
              /*
               * The request button and the status chip share one grid cell and
               * cross-fade (opacity and scale). The cell is as wide as the wider
               * of the two, so its width never changes; the right group is
               * right-aligned and does not depend on it anyway.
               */
              <span data-slot="prompt-composer-approval" data-state={isApproved ? "approved" : requesting ? "busy" : "idle"} className="grid min-w-0 justify-items-start">
                <button
                  ref={requestRef}
                  type="button"
                  aria-busy={requesting}
                  aria-label={requesting ? "Requesting approval. Press to cancel." : "Request approval"}
                  disabled={disabled}
                  inert={isApproved}
                  onClick={requestApproval}
                  className={cn(TOOL, LAYER, isApproved && LAYER_OFF)}
                >
                  <span aria-hidden className="grid shrink-0 place-items-center">
                    <span className={cn(GLYPH, requesting && GLYPH_OFF)}>
                      <Hand size={16} />
                    </span>
                    {/* Rune Icons has no spinner, so the ring is drawn here. It turns only while the request runs. */}
                    <span
                      className={cn(
                        GLYPH,
                        "size-3.5 place-self-center rounded-full border-2 border-fg-faint border-t-fg",
                        requesting ? "animate-spin" : GLYPH_OFF,
                      )}
                    />
                  </span>
                  {/* The label keeps its text while it loads, so the button keeps its width. */}
                  <span className="hidden @sm:block">Request approval</span>
                </button>
                <button
                  ref={chipRef}
                  type="button"
                  aria-pressed={isApproved}
                  aria-label={`${approvedLabel}. Press to turn off.`}
                  disabled={disabled}
                  inert={!isApproved}
                  onClick={() => setApproved(false)}
                  className={cn(
                    TOOL,
                    LAYER,
                    // A status, so it is a tinted chip. The shield and the label carry the meaning, not the tint.
                    "bg-tone-warning-fill text-tone-warning-fg hover:bg-tone-warning-fill hover:text-tone-warning-fg aria-pressed:bg-tone-warning-fill aria-pressed:text-tone-warning-fg",
                    !isApproved && LAYER_OFF,
                  )}
                >
                  <Icon>
                    <ShieldCheck size={16} />
                  </Icon>
                  <span className="hidden min-w-0 truncate @sm:block">{approvedLabel}</span>
                </button>
              </span>
            )}

            <span className="relative ml-auto flex min-w-0 shrink-0 items-center gap-1 pl-1">
              {maxLength !== undefined && (
                /*
                 * The count shows only in the last 10% before the limit. It is
                 * positioned outside the flow, to the left of the model picker,
                 * so it takes no space and nothing moves when it fades in.
                 * Screen readers reach it through `aria-describedby`.
                 */
                <span
                  id={countId}
                  data-slot="prompt-composer-count"
                  data-state={over > 0 ? "over" : nearLimit ? "near" : "ok"}
                  className={cn(
                    "caption-5 pointer-events-none absolute right-full mr-1 font-mono whitespace-nowrap tabular-nums",
                    "transition-[opacity,color] duration-200 ease-standard motion-reduce:transition-none",
                    over > 0 ? "text-tone-danger-fg" : "text-fg-subtle",
                    !nearLimit && "opacity-0 duration-150",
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
                  align="end"
                  popupClassName="w-72"
                  className="min-w-0 shrink"
                >
                  <span className="min-w-0 truncate">{modelLabel}</span>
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

              <SendButton streaming={streaming} canSend={canSend} onStop={onStop} />
            </span>
          </div>
        </div>

        {(folders.length > 0 || apps.length > 0) && (
          // The footer sits on the tray, not in the card. Its 8px side padding lines its controls up with the card's toolbar.
          <div data-slot="prompt-composer-footer" className="flex h-10 pointer-coarse:h-12 items-center gap-1 px-2">
            {/* The folder name shrinks first, so "Connect apps" stays in place. */}
            {folders.length > 0 && (
              <Menu
                kind="listbox"
                slot="prompt-composer-folder"
                label="Work in a folder"
                heading="Work in a folder"
                triggerLabel={folderLabel ? `Folder: ${folderLabel}` : "Work in a folder"}
                title={folderLabel}
                items={folders}
                selected={currentFolder ? [currentFolder] : []}
                onSelect={pickFolder}
                fallbackIcon={<Folder size={16} />}
                disabled={disabled}
                popupClassName="w-70"
                triggerClassName="h-8"
                className="min-w-0 shrink"
              >
                <Icon className="text-accent-fg">
                  <FolderGlyph />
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
                heading="Connect apps"
                triggerLabel={`Connect apps, ${currentApps.length} connected`}
                items={apps}
                selected={currentApps}
                onSelect={toggleApp}
                letterTiles
                disabled={disabled}
                align="end"
                popupClassName="w-64"
                triggerClassName="h-8"
                className="ml-auto shrink-0"
              >
                <span>Connect apps</span>
                <span aria-hidden className="flex shrink-0 items-center gap-1">
                  {apps.slice(0, 3).map((app) => (
                    // A mark is at full strength when its app is connected.
                    <span
                      key={app.value}
                      data-state={currentApps.includes(app.value) ? "on" : "off"}
                      className="inline-flex transition-[opacity] duration-150 ease-standard data-[state=off]:opacity-40"
                    >
                      {app.icon ?? <LetterTile label={app.label} />}
                    </span>
                  ))}
                </span>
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
 *
 * Radius: the popup is `rounded-card` (16) with 8px padding, so the items
 * are `rounded-control` (8).
 * ───────────────────────────────────────────────────────────────────────── */

function Menu({
  kind,
  slot,
  label,
  heading,
  triggerLabel,
  title,
  items,
  selected,
  onSelect,
  fallbackIcon,
  letterTiles,
  align = "start",
  disabled,
  className,
  triggerClassName,
  popupClassName,
  children,
}: {
  kind: "listbox" | "menu";
  slot: string;
  /** Name of the popup. */
  label: string;
  /** A small visible heading at the top of the popup. */
  heading?: string;
  /** Name of the trigger, including the current choice. */
  triggerLabel: string;
  title?: string;
  items: PromptOption[];
  selected: string[];
  onSelect: (value: string) => void;
  /** Icon for items that have none. */
  fallbackIcon?: ReactNode;
  /** Items with no icon get a tile with their first letter. */
  letterTiles?: boolean;
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  popupClassName?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [shift, setShift] = useState(0);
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
    // Keep the popup inside the composer: in a narrow container, a popup that
    // lines up with its trigger would leave the screen. Measured once, on open.
    const bounds = root.current?.closest("[data-slot=prompt-composer]")?.getBoundingClientRect();
    const anchor = root.current?.getBoundingClientRect();
    const width = popup.current?.offsetWidth ?? 0;
    if (bounds && anchor) {
      const left = align === "end" ? anchor.right - width : anchor.left;
      setShift(Math.round(Math.max(bounds.left + 4 - left, 0) + Math.min(bounds.right - 4 - (left + width), 0)));
    }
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
        className={cn(TOOL, "shrink", triggerClassName)}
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
        style={shift ? { translate: `${shift}px 0` } : undefined}
        className={cn(
          // A real floating layer: this is where the float shadow belongs. Never wider than the composer.
          "absolute bottom-full z-10 mb-2 max-w-[calc(100cqw-1rem)] cursor-default rounded-card border border-border bg-surface p-2 shadow-float outline-none",
          "transition-[opacity,scale] duration-200 ease-standard motion-reduce:scale-100 motion-reduce:transition-none",
          align === "end" ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left",
          !open && "pointer-events-none scale-95 opacity-0 duration-100",
          popupClassName,
        )}
      >
        {heading && (
          <p aria-hidden data-slot="prompt-composer-menu-heading" className="caption-5 px-2 pt-1 pb-2 text-fg-subtle">
            {heading}
          </p>
        )}
        {items.map((item, i) => {
          const on = selected.includes(item.value);
          const icon = item.icon ?? fallbackIcon ?? (letterTiles ? <LetterTile label={item.label} /> : null);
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
                // Moving between items is high-frequency, so the highlight does not animate.
                "flex min-h-9 pointer-coarse:min-h-11 cursor-pointer items-center gap-2.5 rounded-control px-2 py-1.5 text-fg-muted",
                "data-active:bg-tone-neutral-fill data-active:text-fg",
              )}
            >
              {/* With a description, the 16px mark lines up with the name's first line. */}
              {icon && <Icon className={cn(item.description && "self-start pt-0.5")}>{icon}</Icon>}
              <span className="min-w-0 flex-1">
                <span className="title-4 block truncate text-fg" title={item.label}>
                  {item.label}
                </span>
                {item.description && <span className="caption-5 block truncate text-fg-muted">{item.description}</span>}
              </span>
              {/* The check mark says "selected"; it does not depend on colour. */}
              <Icon className={cn("text-fg transition-[opacity,scale] duration-150 ease-standard", !on && "scale-50 opacity-0")}>
                <Check size={16} />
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
 * The tray exists only while there are attachments. Its row opens and
 * closes with `grid-template-rows` (a height change, 200ms). Height animates
 * here on purpose: the user pressed attach or removed the last file, and
 * without the tween the message field would jump by 40px in one step. It is
 * a CSS transition, so it reverses mid-way. Inside the tray, chips sit on
 * one line that scrolls sideways, so a second chip never changes the height.
 * ───────────────────────────────────────────────────────────────────────── */

function AttachmentTray({
  attachments,
  onRemove,
}: {
  attachments: PromptAttachment[];
  onRemove?: (item: PromptAttachment) => void;
}) {
  const open = attachments.length > 0;
  return (
    <div
      data-slot="prompt-composer-tray"
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid transition-[grid-template-rows] duration-200 ease-standard motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <ul aria-label="Attachments" className="flex h-10 pointer-coarse:h-12 items-end gap-1.5 overflow-x-auto overscroll-x-contain px-2 [scrollbar-width:none]">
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
                // Card radius 16 − 8px inset = 8. The remove button sits 4px inside the chip: 8 − 4 = 4.
                className="flex h-8 pointer-coarse:h-10 max-w-56 shrink-0 cursor-default items-center gap-1.5 rounded-control border border-border bg-surface-raised pr-1 pl-2.5"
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
                      "relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-inner text-fg-subtle outline-none",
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
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Send / stop
 *
 * One square button that stays in place. Empty: a muted fill. With text: the
 * inverted ink fill. While a reply streams: ink with a stop square. The
 * arrow and the square are both mounted and cross-fade. An empty composer
 * uses `aria-disabled`: the button stays focusable, and a blocked press does
 * nothing.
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
        "relative ml-1 grid size-9 pointer-coarse:size-11 shrink-0 cursor-pointer place-items-center rounded-control bg-fg text-bg",
        "before:absolute before:-inset-0.5 pointer-coarse:before:inset-0",
        "transition-[background-color,color,scale] duration-200 ease-standard active:scale-[0.96]",
        "aria-disabled:cursor-not-allowed aria-disabled:bg-fg-faint aria-disabled:text-fg-subtle aria-disabled:active:scale-100",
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

/**
 * A solid folder. Rune's normal style is an outline and its Fill style has
 * fixed colours, so this one glyph is drawn here in `currentColor`.
 */
function FolderGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" role="presentation">
      <path d="M1.5 4.25A1.75 1.75 0 0 1 3.25 2.5h2.6c.5 0 .97.2 1.3.57l.86.93h4.74a1.75 1.75 0 0 1 1.75 1.75v5.5a1.75 1.75 0 0 1-1.75 1.75h-9.5A1.75 1.75 0 0 1 1.5 11.25v-7Z" />
    </svg>
  );
}

/** The fallback mark of an app with no `icon`: its first letter in a small tile. */
function LetterTile({ label }: { label: string }) {
  return (
    <span aria-hidden className="label-mono grid size-4 shrink-0 place-items-center rounded-inner bg-tone-neutral-fill tracking-normal text-tone-neutral-fg">
      {label.charAt(0)}
    </span>
  );
}
