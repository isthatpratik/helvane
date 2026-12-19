"use client";

import { cn } from "@helvane/core";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Plus } from "runeicons-react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface DeckAction {
  /** Stable key. */
  id: string;
  /** Tile label. Two short lines read best, for example "Chase overdue". */
  label: string;
  /** One line under the label, for example "7 invoices past 30 days". Optional. */
  description?: string;
  /** Icon node, shown in the top-left corner. Pass a Rune icon element, for example `<Send size={16} />`. */
  icon?: ReactNode;
  /** One key that picks this tile while the deck is open, for example "1" or "N". Shown on the tile. */
  shortcut?: string;
  /** Called when the user picks the tile. */
  onSelect?: () => void;
  /** Shows the tile but does not let the user pick it. */
  disabled?: boolean;
}

export interface ActionDeckProps extends Omit<ComponentProps<"div">, "children"> {
  /** The tiles, in reading order. Four fit on one row at the `md` container width. */
  actions: DeckAction[];
  /** The region the deck covers. Put an `<ActionDeckTrigger />` somewhere inside it. */
  children: ReactNode;
  /** Whether the deck is open (controlled). */
  open?: boolean;
  /** Whether the deck is open on first render (uncontrolled). Default `false`. */
  defaultOpen?: boolean;
  /** Called when the deck opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Name of the deck for screen readers, and the trigger's label. Default "Quick actions". */
  label?: string;
  /** Close the deck after a tile is picked. Default `true`. */
  closeOnSelect?: boolean;
  /** Gap in px between the bottom of the trigger and the top of the tiles. Default 12. */
  offset?: number;
}

export interface ActionDeckTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /** Icon size in px. Default 16. */
  iconSize?: number;
}

interface DeckContext {
  open: boolean;
  toggle: () => void;
  label: string;
  dialogId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const Ctx = createContext<DeckContext | null>(null);

function useDeck() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("ActionDeckTrigger must be used inside <ActionDeck>.");
  return ctx;
}

/** Stagger between tiles on the way in, in ms. Exits have no stagger. */
const STAGGER = 50;
/** How long the exit runs before the dialog closes, in ms. Matches the 150ms exit plus a margin. */
const EXIT_MS = 180;

/* ─────────────────────────────────────────────────────────────────────────
 * ActionDeck
 *
 * A region with a plus button in it. Pressing the button turns it into a
 * close button, blurs and dims the region, and lays a row of large action
 * tiles under the button.
 *
 * The overlay is a non-modal <dialog> opened with show(), not showModal()
 * or a popover. Both of those use the top layer, which would cover the
 * whole viewport and sit above the trigger. This deck is scoped to its
 * region, and the trigger must stay on top so the same button can close
 * it. Because a non-modal dialog does not trap focus or handle Escape,
 * the component does both: Tab moves between the trigger and the tiles,
 * Escape closes, and focus returns to the trigger.
 *
 * Two pieces of state: `open` (what the user asked for, drives the
 * trigger) and `shown` (what is on screen, drives the overlay). Opening
 * calls show(), flushes styles, then sets `shown`, so CSS transitions run
 * from the closed values. Closing clears `shown` first and calls close()
 * after the exit. Reopening during the exit cancels the close, so every
 * transition can be interrupted.
 * ───────────────────────────────────────────────────────────────────────── */

export function ActionDeck({
  actions,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = "Quick actions",
  closeOnSelect = true,
  offset = 12,
  className,
  onKeyDown,
  ...props
}: ActionDeckProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tilesRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Where focus goes after the deck closes. "trigger" for closes the user made inside the deck. */
  const returnFocus = useRef(false);
  const dialogId = useId();
  const titleId = useId();

  const setOpen = useCallback(
    (next: boolean, focusTrigger = false) => {
      returnFocus.current = focusTrigger;
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const toggle = useCallback(() => setOpen(!open, open), [open, setOpen]);

  const tiles = () => Array.from(tilesRef.current?.querySelectorAll<HTMLButtonElement>("[data-slot=action-deck-tile]") ?? []);

  // Open and close the dialog around the visual state.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const root = rootRef.current;
    if (!dialog || !root) return;
    clearTimeout(closeTimer.current);

    if (open) {
      // Place the tiles under the trigger. One measurement per open, written to a CSS variable.
      const trigger = triggerRef.current;
      if (trigger) {
        const r = root.getBoundingClientRect();
        const t = trigger.getBoundingClientRect();
        dialog.style.setProperty("--deck-top", `${Math.round(t.bottom - r.top + offset)}px`);
      }
      if (!dialog.open) {
        dialog.show();
        // Flush styles so the tiles start from their closed values and transition in.
        void dialog.offsetHeight;
      }
      setShown(true);
    } else {
      setShown(false);
      if (dialog.open) closeTimer.current = setTimeout(() => dialog.close(), EXIT_MS);
      if (returnFocus.current) triggerRef.current?.focus({ preventScroll: true });
    }
    return () => clearTimeout(closeTimer.current);
  }, [open, offset]);

  // Keep the dialog in step with `open` if React replaced its node (for example after a remount).
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.show();
  });

  // Move focus into the deck once it is on screen.
  useEffect(() => {
    if (!shown) return;
    const list = tiles();
    (list[active] ?? list[0])?.focus({ preventScroll: true });
    // Only on open; arrow keys move focus after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  // A press outside the region closes the deck, without pulling focus back.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setOpen]);

  const pick = (action: DeckAction) => {
    if (action.disabled) return;
    action.onSelect?.();
    if (closeOnSelect) setOpen(false, true);
  };

  const columns = () => {
    const list = tilesRef.current;
    if (!list) return 1;
    return Math.max(1, getComputedStyle(list).gridTemplateColumns.split(" ").filter(Boolean).length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!open || e.defaultPrevented) return;

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false, true);
      return;
    }

    const list = tiles();
    const tileIndex = list.indexOf(e.target as HTMLButtonElement);

    // Keep Tab inside the deck: trigger ⇄ tiles.
    if (e.key === "Tab") {
      e.preventDefault();
      if (tileIndex >= 0) triggerRef.current?.focus();
      else (list[active] ?? list[0])?.focus();
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;

    // A tile's own shortcut picks it.
    const hit = actions.find((a) => a.shortcut && a.shortcut.toLowerCase() === e.key.toLowerCase());
    if (hit) {
      e.preventDefault();
      pick(hit);
      return;
    }

    if (tileIndex < 0) return;
    const cols = columns();
    const last = list.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: tileIndex + 1,
      ArrowLeft: tileIndex - 1,
      ArrowDown: tileIndex + cols,
      ArrowUp: tileIndex - cols,
      Home: 0,
      End: last,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = Math.min(last, Math.max(0, moves[e.key] ?? tileIndex));
    setActive(next);
    list[next]?.focus();
  };

  return (
    <Ctx.Provider value={{ open, toggle, label, dialogId, triggerRef }}>
      <div
        ref={rootRef}
        data-slot="action-deck"
        data-state={open ? "open" : "closed"}
        // Not a stacking context on purpose: the trigger lifts itself above the dialog with z-index.
        className={cn("@container/deck relative", className)}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}

        <dialog
          ref={dialogRef}
          id={dialogId}
          aria-labelledby={titleId}
          data-slot="action-deck-dialog"
          data-state={shown ? "open" : "closed"}
          className="group/dialog absolute inset-0 z-20 m-0 size-full max-h-none max-w-none rounded-[inherit] border-0 bg-transparent p-0 text-fg data-[state=closed]:pointer-events-none"
        >
          <h2 id={titleId} className="sr-only">
            {label}
          </h2>

          {/* backdrop-filter is the one non-transform effect here. It blurs only this region,
              its radius never animates (only the layer's opacity does), and where it is not
              supported the dimming fill alone still separates the tiles from the page. */}
          <div
            data-slot="action-deck-backdrop"
            aria-hidden
            onClick={() => setOpen(false, true)}
            className={cn(
              "absolute inset-0 rounded-[inherit] bg-bg/60 opacity-0 backdrop-blur-md",
              "transition-opacity duration-150 ease-standard",
              "group-data-[state=open]/dialog:opacity-100 group-data-[state=open]/dialog:duration-200",
            )}
          />

          <ul
            ref={tilesRef}
            data-slot="action-deck-tiles"
            className="pointer-events-none absolute inset-x-3 top-(--deck-top,4rem) grid max-w-xl grid-cols-2 gap-2 @md/deck:inset-x-4 @md/deck:grid-cols-4"
          >
            {actions.map((action, i) => (
              <li
                key={action.id}
                data-slot="action-deck-item"
                style={{ "--deck-delay": `${i * STAGGER}ms` } as CSSProperties}
                className={cn(
                  "origin-top-left group-data-[state=open]/dialog:pointer-events-auto -translate-y-2 scale-96 opacity-0",
                  // Exit: 150ms, all tiles together. Entrance: 250ms, staggered.
                  "transition-[opacity,translate,scale] duration-150 ease-standard",
                  "group-data-[state=open]/dialog:translate-y-0 group-data-[state=open]/dialog:scale-100 group-data-[state=open]/dialog:opacity-100",
                  "group-data-[state=open]/dialog:delay-(--deck-delay) group-data-[state=open]/dialog:duration-250",
                  "motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:delay-0!",
                )}
              >
                <ActionDeckTile
                  action={action}
                  tabIndex={i === active ? 0 : -1}
                  onFocus={() => setActive(i)}
                  onClick={() => pick(action)}
                />
              </li>
            ))}
          </ul>
        </dialog>
      </div>
    </Ctx.Provider>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * ActionDeckTrigger: the plus that turns into a close button.
 * The same element in both states; the icon turns 45° and the fill inverts.
 * ───────────────────────────────────────────────────────────────────────── */

export function ActionDeckTrigger({ iconSize = 16, className, onClick, ...props }: ActionDeckTriggerProps) {
  const { open, toggle, label, dialogId, triggerRef } = useDeck();

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={dialogId}
      data-slot="action-deck-trigger"
      data-state={open ? "open" : "closed"}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) toggle();
      }}
      className={cn(
        "relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border pointer-coarse:size-11",
        // Colour changes 300ms; the press scale is the only transform.
        "transition-[background-color,border-color,color,scale] duration-300 ease-standard active:scale-96",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        open
          ? "z-30 border-fg bg-fg text-bg"
          : "border-border bg-surface text-fg hover:border-border-strong",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="action-deck-trigger-icon"
        className={cn(
          "inline-flex shrink-0 transition-[rotate] duration-200 ease-standard motion-reduce:transition-none",
          open && "rotate-45",
        )}
      >
        <Plus size={iconSize} />
      </span>
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * ActionDeckTile
 * ───────────────────────────────────────────────────────────────────────── */

interface ActionDeckTileProps extends Omit<ComponentProps<"button">, "children"> {
  action: DeckAction;
}

function ActionDeckTile({ action, className, ...props }: ActionDeckTileProps) {
  return (
    <button
      type="button"
      data-slot="action-deck-tile"
      data-disabled={action.disabled ? "" : undefined}
      aria-disabled={action.disabled || undefined}
      aria-keyshortcuts={action.shortcut}
      className={cn(
        "group/tile relative flex aspect-[4/3] w-full @md/deck:aspect-square cursor-pointer flex-col justify-between rounded-card border border-border bg-surface-raised p-3 text-left",
        // Hover lifts the tile to the bright surface. Background, border and shadow are colour
        // changes (300ms); translate is the motion.
        "transition-[background-color,border-color,box-shadow,translate,scale] duration-300 ease-standard",
        "hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface hover:shadow-float",
        "focus-visible:-translate-y-0.5 focus-visible:border-border-strong focus-visible:bg-surface focus-visible:shadow-float",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "active:scale-98 motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:translate-y-0 aria-disabled:hover:bg-surface-raised aria-disabled:hover:shadow-none",
        className,
      )}
      {...props}
    >
      <span className="flex items-start justify-between gap-2">
        <span
          aria-hidden
          data-slot="action-deck-tile-icon"
          className="inline-flex shrink-0 text-fg-muted transition-[color] duration-300 ease-standard group-hover/tile:text-fg group-focus-visible/tile:text-fg"
        >
          {action.icon}
        </span>
        {action.shortcut && (
          <kbd
            aria-hidden
            data-slot="action-deck-tile-shortcut"
            className="label-mono rounded-inner border border-border px-1 text-fg-subtle"
          >
            {action.shortcut}
          </kbd>
        )}
      </span>
      <span className="flex flex-col gap-0.5">
        <span data-slot="action-deck-tile-label" className="title-4 text-balance text-fg">
          {action.label}
        </span>
        {action.description && (
          <span data-slot="action-deck-tile-description" className="caption-5 line-clamp-2 min-h-8 text-pretty text-fg-muted">
            {action.description}
          </span>
        )}
      </span>
    </button>
  );
}
