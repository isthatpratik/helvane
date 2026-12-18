"use client";

import { cn } from "@helvane/core";
import { Check, Minus } from "runeicons-react";
import { type ComponentProps, type CSSProperties, type ReactNode, useId, useMemo, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type Billing = "monthly" | "yearly";

export interface PlanAction {
  /** Button text, e.g. "Start free trial". */
  label: string;
  /** Renders a real `<a>`. */
  href?: string;
  /** Used when there is no `href`. Renders a `<button>`. */
  onClick?: () => void;
}

export interface Plan {
  /** Stable key. Feature rows refer to plans by this id. */
  id: string;
  /** Plan name, e.g. "Team". */
  name: string;
  /** One short sentence: who the plan is for. */
  description?: string;
  /**
   * Price per month for each billing period. The yearly price is the monthly equivalent.
   * Use `null` for plans without a list price and set `priceLabel`.
   */
  price: { monthly: number | null; yearly: number | null };
  /** Shown instead of a number when the price is `null`, e.g. "Custom". */
  priceLabel?: string;
  /** Unit after the price, e.g. "per seat / month". Default "per month". */
  priceUnit?: string;
  /** The plan's call to action. */
  action: PlanAction;
  /** Marks the plan you suggest. Gets a hairline accent outline and a quiet label. Use on one plan only. */
  recommended?: boolean;
}

/** `true` = included, `false` or `null` = not included, a string = a value such as "10 GB". */
export type FeatureValue = boolean | string | null;

export interface FeatureRow {
  /** Stable key. */
  id: string;
  /** What the feature is, e.g. "Preview deploys". */
  label: string;
  /** Extra context shown under the label. */
  hint?: string;
  /** One value per plan id. A missing plan id counts as not included. */
  values: Record<string, FeatureValue>;
}

export interface FeatureGroup {
  /** Stable key. */
  id: string;
  /** Group heading, e.g. "Build and deploy". */
  label: string;
  rows: FeatureRow[];
}

export interface PlanMatrixProps extends Omit<ComponentProps<"section">, "children"> {
  /** Two to four plans, cheapest first. */
  plans: Plan[];
  /** Feature rows, in groups. */
  groups: FeatureGroup[];
  /** Section heading for the table, also its accessible name. Default "Compare plans". */
  title?: string;
  /** Billing period (controlled). */
  billing?: Billing;
  /** Billing period on first render (uncontrolled). Default "monthly". */
  defaultBilling?: Billing;
  /** Called when the user changes the billing period. */
  onBillingChange?: (billing: Billing) => void;
  /** Short note next to the yearly option, e.g. "2 months free". */
  yearlyNote?: string;
  /** Show only rows whose values differ between plans (controlled). */
  differencesOnly?: boolean;
  /** Initial state of the differences filter (uncontrolled). Default false. */
  defaultDifferencesOnly?: boolean;
  /** Called when the user switches the differences filter. */
  onDifferencesOnlyChange?: (differencesOnly: boolean) => void;
  /** ISO 4217 currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Distance in px from the viewport top where the plan header sticks, e.g. the height of your nav. Default 0. */
  stickyOffset?: number;
  /** Label above the recommended plan. Default "Recommended". */
  recommendedLabel?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const LAYOUT = {
  /** Share of the width the feature-name column takes on wide screens. */
  labelColumn: "28%",
} as const;

const TEXT = {
  included: "Included",
  excluded: "Not included",
} as const;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/* ─────────────────────────────────────────────────────────────────────────
 * PlanMatrix
 * ───────────────────────────────────────────────────────────────────────── */

export function PlanMatrix({
  plans,
  groups,
  title = "Compare plans",
  billing: billingProp,
  defaultBilling = "monthly",
  onBillingChange,
  yearlyNote,
  differencesOnly: diffProp,
  defaultDifferencesOnly = false,
  onDifferencesOnlyChange,
  currency = "USD",
  locale = "en-US",
  stickyOffset = 0,
  recommendedLabel = "Recommended",
  className,
  ...props
}: PlanMatrixProps) {
  const id = useId();
  const [billingState, setBillingState] = useState<Billing>(defaultBilling);
  const [diffState, setDiffState] = useState(defaultDifferencesOnly);
  const billing = billingProp ?? billingState;
  const differencesOnly = diffProp ?? diffState;

  const formatPrice = useMemo(() => {
    const whole = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    const exact = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
    return (n: number) => (Number.isInteger(n) ? whole : exact).format(n);
  }, [locale, currency]);

  const visibleGroups = useMemo(() => {
    if (!differencesOnly) return groups;
    return groups
      .map((g) => ({ ...g, rows: g.rows.filter((r) => rowDiffers(r, plans)) }))
      .filter((g) => g.rows.length > 0);
  }, [groups, plans, differencesOnly]);

  function setBilling(next: Billing) {
    setBillingState(next);
    onBillingChange?.(next);
  }

  function setDifferences(next: boolean) {
    setDiffState(next);
    onDifferencesOnlyChange?.(next);
  }

  const priceOf = (plan: Plan) => {
    const value = plan.price[billing];
    return value === null ? (plan.priceLabel ?? "Custom") : formatPrice(value);
  };

  const columns = { "--plan-cols": `${LAYOUT.labelColumn} repeat(${plans.length}, minmax(0, 1fr))` } as CSSProperties;

  return (
    <section
      data-slot="plan-matrix"
      aria-labelledby={`${id}-title`}
      className={cn("@container text-fg", className)}
      {...props}
    >
      {/* Controls */}
      <div data-slot="plan-matrix-controls" className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <h2 id={`${id}-title`} className="display-3">
          {title}
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <BillingToggle name={`${id}-billing`} value={billing} onChange={setBilling} yearlyNote={yearlyNote} />
          <DifferencesSwitch checked={differencesOnly} onChange={setDifferences} />
        </div>
      </div>

      {/* Plan cards: one column per plan, aligned with the table below on wide screens. */}
      <ul
        data-slot="plan-matrix-plans"
        className="grid gap-4 @3xl:grid-cols-[var(--plan-cols)] @3xl:gap-0 @3xl:*:first:col-start-2"
        style={columns}
      >
        {plans.map((plan) => (
          <li
            key={plan.id}
            data-slot="plan-matrix-plan"
            data-recommended={plan.recommended ? "" : undefined}
            className={cn(
              "relative flex flex-col gap-4 rounded-card border bg-surface p-6 @3xl:mx-1.5",
              plan.recommended ? "border-accent" : "border-border",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 data-slot="plan-matrix-plan-name" className="title-3">
                {plan.name}
              </h3>
              {plan.recommended && (
                <span data-slot="plan-matrix-recommended" className="label-mono text-accent-fg">
                  {recommendedLabel}
                </span>
              )}
            </div>
            <div data-slot="plan-matrix-price" className="flex flex-col gap-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="display-3 tabular-nums">{priceOf(plan)}</span>
                {plan.price[billing] !== null && <span className="caption-5 text-fg-muted">{plan.priceUnit ?? "per month"}</span>}
              </p>
              {/* This line always takes its row, also when it is empty, so the card keeps its height when billing changes. */}
              <p data-slot="plan-matrix-billing-note" className="caption-5 min-h-4 text-fg-subtle">
                {(plan.price[billing] ?? 0) > 0 && (billing === "yearly" ? "Billed yearly" : "Billed monthly")}
              </p>
            </div>
            {plan.description && (
              <p data-slot="plan-matrix-description" className="body-6 text-pretty text-fg-muted">
                {plan.description}
              </p>
            )}
            <PlanCta plan={plan} className="mt-auto" />

            {/* Narrow screens: the comparison becomes a list per plan. */}
            <div data-slot="plan-matrix-plan-features" className="flex flex-col gap-4 border-border border-t pt-4 @3xl:hidden">
              {visibleGroups.map((group) => (
                <div key={group.id} className="flex flex-col gap-2">
                  <h4 className="label-mono text-fg-subtle">{group.label}</h4>
                  <ul className="flex flex-col gap-2">
                    {group.rows.map((row) => (
                      <FeatureListItem key={row.id} row={row} value={row.values[plan.id] ?? null} />
                    ))}
                  </ul>
                </div>
              ))}
              {visibleGroups.length === 0 && <EmptyNote />}
            </div>
          </li>
        ))}
      </ul>

      {/* Wide screens: the comparison table. Not inside an overflow box, so the header sticks to the viewport. */}
      <table
        data-slot="plan-matrix-table"
        aria-labelledby={`${id}-title`}
        className="mt-12 hidden w-full table-fixed border-separate border-spacing-0 @3xl:table"
      >
        <colgroup>
          <col style={{ width: LAYOUT.labelColumn }} />
          {plans.map((p) => (
            <col key={p.id} />
          ))}
        </colgroup>
        <thead data-slot="plan-matrix-head">
          <tr>
            <td className="sticky z-10 border-border border-b bg-bg" style={{ top: stickyOffset }} />
            {plans.map((plan) => (
              <th
                key={plan.id}
                scope="col"
                className="sticky z-10 border-border border-b bg-bg px-4 py-3 text-left align-bottom font-normal"
                style={{ top: stickyOffset }}
              >
                <span className="flex flex-col gap-0.5">
                  {plan.recommended && <span className="label-mono text-accent-fg">{recommendedLabel}</span>}
                  <span className="title-4">{plan.name}</span>
                  <span className="caption-5 text-fg-muted tabular-nums">
                    {priceOf(plan)}
                    {plan.price[billing] !== null && <span className="sr-only"> {plan.priceUnit ?? "per month"}</span>}
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {visibleGroups.map((group) => (
          <tbody key={group.id} data-slot="plan-matrix-group">
            <tr>
              <th
                scope="colgroup"
                colSpan={plans.length + 1}
                className="label-mono border-border border-b px-4 pt-8 pb-2 text-left text-fg-subtle"
              >
                {group.label}
              </th>
            </tr>
            {group.rows.map((row) => (
              <tr key={row.id} data-slot="plan-matrix-row" className="transition-[background-color] duration-200 ease-standard hover:bg-tone-neutral-fill motion-reduce:transition-none">
                <th scope="row" className="border-border border-b px-4 py-3 text-left align-top font-normal">
                  <span className="body-6 block">{row.label}</span>
                  {row.hint && <span className="caption-5 block text-fg-subtle">{row.hint}</span>}
                </th>
                {plans.map((plan) => (
                  <td
                    key={plan.id}
                    data-slot="plan-matrix-cell"
                    className={cn(
                      "border-border border-b px-4 py-3 align-top",
                      plan.recommended && "bg-tone-accent-fill/40",
                    )}
                  >
                    <FeatureCell value={row.values[plan.id] ?? null} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
        {visibleGroups.length === 0 && (
          <tbody>
            <tr>
              <td colSpan={plans.length + 1} className="px-4 py-8">
                <EmptyNote />
              </td>
            </tr>
          </tbody>
        )}
      </table>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

/** A segmented control built from native radios: arrow keys, one tab stop and form semantics come free. */
function BillingToggle({
  name,
  value,
  onChange,
  yearlyNote,
}: {
  name: string;
  value: Billing;
  onChange: (b: Billing) => void;
  yearlyNote?: string;
}) {
  const options: { value: Billing; label: string; note?: string }[] = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly", note: yearlyNote },
  ];
  return (
    <fieldset
      data-slot="plan-matrix-billing"
      data-value={value}
      className="group/billing relative grid grid-cols-2 rounded-control border border-border bg-surface-raised p-0.5"
    >
      <legend className="sr-only">Billing period</legend>
      {/* Thumb radius = track radius (8px) minus track padding (2px), so the corners are concentric.
          One thumb slides between two equal segments. It is a CSS transition on `translate`, so a second
          click mid-way turns it round from where it is. The radios stay enabled the whole time. */}
      <span
        aria-hidden
        data-slot="plan-matrix-billing-thumb"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-[calc(var(--radius-control)-2px)] bg-surface shadow-card",
          "transition-[translate] duration-200 ease-standard group-data-[value=yearly]/billing:translate-x-full motion-reduce:transition-none",
        )}
      />
      {options.map((o) => (
        <label
          key={o.value}
          data-state={value === o.value ? "checked" : "unchecked"}
          className={cn(
            "caption-4 relative flex h-8 pointer-coarse:h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-3 text-fg-muted",
            "rounded-[calc(var(--radius-control)-2px)] transition-[color] duration-200 ease-standard hover:text-fg has-checked:text-fg motion-reduce:transition-none",
            "has-focus-visible:ring-2 has-focus-visible:ring-ring",
          )}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.label}
          {o.note && <span className="text-accent-fg">{o.note}</span>}
        </label>
      ))}
    </fieldset>
  );
}

function DifferencesSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label
      data-slot="plan-matrix-differences"
      className="caption-4 flex min-h-10 pointer-coarse:min-h-11 cursor-pointer items-center gap-2 text-fg-muted transition-[color] duration-200 ease-standard hover:text-fg has-checked:text-fg motion-reduce:transition-none"
    >
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        data-state={checked ? "checked" : "unchecked"}
        className={cn(
          "relative h-5 w-8 shrink-0 rounded-full border border-border-strong bg-tone-neutral-fill transition-[background-color,border-color] duration-200 ease-standard motion-reduce:transition-none",
          "peer-checked:border-transparent peer-checked:bg-fg peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-fg-subtle transition-[translate,background-color] duration-200 ease-standard motion-reduce:transition-none",
            checked && "translate-x-3 bg-bg",
          )}
        />
      </span>
      Only show differences
    </label>
  );
}

function PlanCta({ plan, className }: { plan: Plan; className?: string }) {
  const classes = cn(
    "title-4 inline-flex h-10 pointer-coarse:h-11 w-full items-center justify-center rounded-control px-4",
    // `scale` is its own CSS property in Tailwind 4, so it is named here.
    "transition-[background-color,scale] duration-200 ease-standard active:scale-[0.96] motion-reduce:transition-none",
    FOCUS,
    plan.recommended
      ? "bg-fg text-bg hover:bg-fg/85"
      : "border border-border-strong text-fg hover:bg-surface-raised",
    className,
  );
  const label = (
    <>
      {plan.action.label}
      <span className="sr-only">, {plan.name} plan</span>
    </>
  );
  if (plan.action.href) {
    return (
      <a href={plan.action.href} data-slot="plan-matrix-cta" className={classes}>
        {label}
      </a>
    );
  }
  return (
    <button type="button" data-slot="plan-matrix-cta" onClick={plan.action.onClick} className={classes}>
      {label}
    </button>
  );
}

function FeatureCell({ value }: { value: FeatureValue }) {
  if (value === true) {
    return (
      <span className="flex h-5 items-center text-fg">
        <span aria-hidden className="inline-flex shrink-0">
          <Check size={14} />
        </span>
        <span className="sr-only">{TEXT.included}</span>
      </span>
    );
  }
  if (value === false || value === null) {
    return (
      <span className="flex h-5 items-center text-fg-subtle">
        <span aria-hidden className="inline-flex shrink-0">
          <Minus size={14} />
        </span>
        <span className="sr-only">{TEXT.excluded}</span>
      </span>
    );
  }
  return <span className="body-6 tabular-nums">{value}</span>;
}

function FeatureListItem({ row, value }: { row: FeatureRow; value: FeatureValue }) {
  const off = value === false || value === null;
  return (
    <li className={cn("body-6 flex items-start gap-2", off ? "text-fg-subtle" : "text-fg")}>
      <span aria-hidden className="inline-flex h-5 shrink-0 items-center">
        {off ? <Minus size={14} /> : <Check size={14} />}
      </span>
      <span>
        {off && <span className="sr-only">{TEXT.excluded}: </span>}
        {row.label}
        {typeof value === "string" && <span className="text-fg-muted">: {value}</span>}
      </span>
    </li>
  );
}

function EmptyNote(): ReactNode {
  return <p className="body-6 text-fg-muted">Every plan includes the same features in this list.</p>;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

function rowDiffers(row: FeatureRow, plans: Plan[]) {
  const norm = (v: FeatureValue | undefined) => (v === null || v === undefined ? false : v);
  const first = norm(row.values[plans[0]?.id ?? ""]);
  return plans.some((p) => norm(row.values[p.id]) !== first);
}
