"use client";

import { cn } from "@helvane/core";
import { type ChangeEvent, type ComponentProps, type CSSProperties, type ReactNode, useId, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Segmented Control
 * A switcher for two to five options of one setting. A single indicator
 * slides under the selected option.
 *
 * Semantics: a radio group. The control picks one value; it does not own
 * panels, so it is not a tab list. Each option is a native radio input inside
 * a label, so arrow keys, roving focus, form posts and screen
 * reader output all come from the browser.
 *
 * Motion: every segment has the same width (an equal-column grid), so the
 * indicator is one segment wide and moves by whole multiples of its own
 * width with `translate`. Nothing is measured and no layout property is
 * animated. A CSS transition drives it, so a new choice mid-slide retargets
 * from where the indicator is.
 * ───────────────────────────────────────────────────────────────────────── */

export interface SegmentedControlOption<T extends string = string> {
  /** The value this option selects. */
  value: T;
  /** Visible label. Keep it to one or two words. */
  label: ReactNode;
  /** Optional icon before the label. Wrap it as DESIGN.md says (`<span aria-hidden className="inline-flex shrink-0">`). */
  icon?: ReactNode;
  /** The option can not be chosen. Arrow keys skip it. */
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string>
  extends Omit<ComponentProps<"div">, "children" | "onChange" | "defaultValue"> {
  /** The options, in order. Two to five read best. */
  options: readonly SegmentedControlOption<T>[];
  /** The selected value (controlled). */
  value?: T;
  /** The value selected at first render (uncontrolled). Defaults to the first option that is not disabled. */
  defaultValue?: T;
  /** Called with the new value when the user picks another option. */
  onValueChange?: (value: T) => void;
  /** Field name. Set it to post the value with a form. */
  name?: string;
  /** Height and text size: sm 32px, md 40px. Both grow to 44px on touch screens. Default "md". */
  size?: "sm" | "md";
  /** Stretch to the width of the container. By default the control is as wide as its content. */
  fullWidth?: boolean;
  /** Turn off every option. */
  disabled?: boolean;
  /** What the control sets, for example "Billing period". Required unless `aria-labelledby` is set. */
  "aria-label"?: string;
}

const SIZE = {
  // sm is 32px tall: its options reach 4px past the track, top and bottom, for a 40px hit area.
  sm: { root: "h-8", label: "caption-4 px-2.5 gap-1", hit: "after:absolute after:inset-x-0 after:-inset-y-1 pointer-coarse:after:hidden" },
  md: { root: "h-10", label: "title-4 px-3.5 gap-1.5", hit: "" },
} as const;

export function SegmentedControl<T extends string = string>({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  size = "md",
  fullWidth = false,
  disabled = false,
  className,
  style,
  ...props
}: SegmentedControlProps<T>) {
  const autoName = useId();
  const [own, setOwn] = useState<T | undefined>(defaultValue ?? options.find((o) => !o.disabled)?.value);
  const value = valueProp !== undefined ? valueProp : own;
  const index = options.findIndex((o) => o.value === value);
  const count = Math.max(1, options.length);
  const s = SIZE[size];

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value as T;
    if (valueProp === undefined) setOwn(next);
    onValueChange?.(next);
  }

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      data-size={size}
      data-disabled={disabled || undefined}
      className={cn(
        // Track radius 12 = indicator radius 8 + padding 4.
        "relative isolate grid max-w-full auto-cols-fr grid-flow-col rounded-container bg-surface-raised p-1",
        "ring-1 ring-inset ring-border pointer-coarse:h-11",
        fullWidth ? "w-full" : "w-fit",
        s.root,
        className,
      )}
      style={{ "--hv-segments": count, ...style } as CSSProperties}
      {...props}
    >
      {/*
        The indicator. One segment wide, moved by whole segment widths. `translate` only, so the browser can
        run it without layout. Hidden (opacity) when no option is selected.
      */}
      <span
        aria-hidden
        data-slot="segmented-control-indicator"
        data-state={index < 0 ? "hidden" : "visible"}
        className={cn(
          "pointer-events-none absolute inset-y-1 left-1 -z-10 w-[calc((100%-0.5rem)/var(--hv-segments))] rounded-control",
          // A hairline, no shadow. In the dark theme a selected surface is lighter than the track, not darker.
          "bg-surface ring-1 ring-border dark:bg-fg-faint",
          "transition-[translate,opacity] duration-300 ease-standard motion-reduce:transition-none",
          "data-[state=hidden]:opacity-0",
        )}
        style={{ translate: `${Math.max(0, index) * 100}% 0` }}
      />

      {options.map((option) => {
        const checked = option.value === value;
        const off = disabled || option.disabled;
        return (
          <label
            key={option.value}
            data-slot="segmented-control-option"
            data-state={checked ? "checked" : "unchecked"}
            data-disabled={off || undefined}
            className={cn(
              "group/segment relative grid min-w-0 cursor-pointer grid-cols-[minmax(0,1fr)] place-items-center rounded-control outline-none select-none",
              "text-fg-muted transition-[color] duration-200 ease-standard",
              "data-[state=checked]:text-fg data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-subtle",
              "[@media(hover:hover)]:hover:not-data-[disabled]:text-fg",
              "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              s.hit,
            )}
          >
            <input
              type="radio"
              name={name ?? autoName}
              value={option.value}
              checked={checked}
              disabled={off}
              onChange={handleChange}
              data-slot="segmented-control-input"
              className="absolute inset-0 size-full cursor-[inherit] appearance-none rounded-control opacity-0"
            />
            <span
              data-slot="segmented-control-label"
              className={cn(
                "pointer-events-none flex max-w-full min-w-0 items-center whitespace-nowrap",
                "transition-[scale] duration-150 ease-standard group-active/segment:not-group-data-[disabled]/segment:scale-[0.96]",
                "motion-reduce:transition-none",
                s.label,
              )}
            >
              {option.icon}
              <span className="truncate">{option.label}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
