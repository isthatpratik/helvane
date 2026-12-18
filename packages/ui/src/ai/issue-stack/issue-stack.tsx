"use client";

import { cn, EASE_STANDARD } from "@helvane/core";
import { ChevronLeft, ChevronRight, CircleCheck, GitBranch, GitCommitHorizontal, Users } from "runeicons-react";
import {
  MotionConfig,
  motion,
  type PanInfo,
  type TargetAndTransition,
  useInView,
} from "motion/react";
import {
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type IssueTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
export type IssuePriority = "urgent" | "high" | "medium" | "low";

export interface IssueSource {
  /** Where the work lives: an open pull request, a merged one, or a branch. */
  type: "pr" | "merged" | "branch";
  /** e.g. "#528" or "feat/invites". */
  label: string;
}

export interface IssueAgent {
  /** Display name, e.g. "Patch". */
  name: string;
  /** Any CSS colour for the agent's mark. Defaults to the neutral tone. */
  color?: string;
  /** True while the agent is on the issue: its mark breathes and the label reads "Patch is on it". */
  working?: boolean;
}

export interface Issue {
  id: string;
  /** One line. Longer titles are truncated. */
  title: string;
  /** What happened and what the agent is doing about it. Clamped to two lines. */
  summary?: string;
  /** A small glyph for the kind of work. */
  icon?: ReactNode;
  /** Tint of the icon tile. */
  tone?: IssueTone;
  source?: IssueSource;
  /** Relative time, already formatted, e.g. "3 min ago". */
  time?: string;
  priority?: IssuePriority;
  /** How many people it affects. Use for issues that hit users. */
  users?: number;
  /** Size of the change. Use for work in code. */
  diff?: { added: number; removed: number };
  agent?: IssueAgent;
}

export interface IssueStackProps {
  /** In the order they come up, newest or most urgent first. */
  issues: Issue[];
  /** The issue in front (controlled). */
  index?: number;
  /** The issue in front on first render (uncontrolled). */
  defaultIndex?: number;
  /** Called when the issue in front changes, by itself or by the user. */
  onIndexChange?: (index: number, issue: Issue) => void;
  /** Move on to the next issue by itself. Paused on hover, focus, drag, an off-screen or hidden tab, and reduced motion. */
  autoPlay?: boolean;
  /** How long each issue stays in front, in ms. Never under 1500. */
  interval?: number;
  /** Name screen readers give the carousel. */
  label?: string;
  className?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Motion + layout constants
 * Every number that shapes the stack lives here, so the choreography can
 * be tuned in one place.
 * ───────────────────────────────────────────────────────────────────────── */

const STACK = {
  /** The front card plus two peeking behind it. */
  visible: 3,
  /** px each card behind sits higher than the one in front of it. */
  offset: 8,
  /** Each card behind is 4% smaller… */
  scaleStep: 0.04,
  /** …and 28% fainter. */
  fadeStep: 0.28,
} as const;

/** Where the front card goes as it leaves: down a little, slightly smaller, gone. */
const EXIT = { y: 16, scale: 0.98, opacity: 0 } as const;

const DURATION = {
  /** Cards moving between stack positions. */
  move: 0.5,
  /** The whole leave: drop out on top, then reappear at the back. */
  leave: 0.65,
  /** Share of the leave spent dropping out (the rest is fading in at the back). */
  leaveSplit: 0.4,
  /** Content fading in once its card reaches the front. */
  reveal: 0.4,
  revealDelay: 0.12,
  /** Content fading out as its card moves back. */
  conceal: 0.2,
} as const;

const SWIPE = { distance: 48, velocity: 400 } as const;
const MIN_INTERVAL = 1500;

/* ─────────────────────────────────────────────────────────────────────────
 * IssueStack
 * ───────────────────────────────────────────────────────────────────────── */

type Direction = 1 | -1 | 0;

export function IssueStack({
  issues,
  index,
  defaultIndex = 0,
  onIndexChange,
  autoPlay = true,
  interval = 4000,
  label = "Issues",
  className,
}: IssueStackProps) {
  const count = issues.length;
  const { current, from, direction, goTo } = useStackIndex({ count, index, defaultIndex });

  function change(target: number, dir: 1 | -1) {
    const landed = mod(target, count);
    if (landed === current) return;
    goTo(landed, dir);
    const issue = issues[landed];
    if (issue) onIndexChange?.(landed, issue);
  }

  const next = () => change(current + 1, 1);
  const prev = () => change(current - 1, -1);

  /* ── Autoplay: pause whenever someone might be reading ─────────────── */

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const pageVisible = usePageVisible();
  const reducedMotion = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const canPlay = autoPlay && count > 1 && !reducedMotion;
  const playing = canPlay && inView && pageVisible && !hovered && !focused && !dragging;

  /* ── Input ─────────────────────────────────────────────────────────── */

  function onKeyDown(event: KeyboardEvent) {
    const actions: Record<string, () => void> = {
      ArrowRight: next,
      ArrowDown: next,
      ArrowLeft: prev,
      ArrowUp: prev,
      Home: () => change(0, -1),
      End: () => change(count - 1, 1),
    };
    const action = actions[event.key];
    if (!action || count < 2) return;
    event.preventDefault();
    action();
  }

  function onBlur(event: FocusEvent) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  function onDragEnd(_: unknown, { offset, velocity }: PanInfo) {
    setDragging(false);
    if (offset.x < -SWIPE.distance || velocity.x < -SWIPE.velocity) next();
    else if (offset.x > SWIPE.distance || velocity.x > SWIPE.velocity) prev();
  }

  if (count === 0) return null;
  const front = issues[current];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={onBlur}
        className={cn(
          "w-full max-w-90 rounded-2xl outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-bg",
          className,
        )}
      >
        {/* Top padding leaves room for the cards peeking out behind. */}
        <div className="relative h-42" style={{ marginTop: STACK.offset * (STACK.visible - 1) }}>
          {issues.map((issue, i) => {
            const depth = mod(i - current, count);
            const isFront = depth === 0;
            return (
              <motion.div
                key={issue.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${issue.title}`}
                aria-hidden={!isFront}
                inert={!isFront}
                initial={false}
                animate={cardMotion({ depth, count, leaving: direction === 1 && i === from && !isFront, arriving: direction === -1 && isFront })}
                drag={isFront && count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragStart={() => setDragging(true)}
                onDragEnd={onDragEnd}
                className={cn(
                  "absolute inset-0 origin-top rounded-2xl border border-border bg-surface shadow-card",
                  isFront && count > 1 && "cursor-grab active:cursor-grabbing",
                )}
              >
                <motion.div
                  initial={false}
                  animate={isFront ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                  transition={
                    isFront
                      ? { duration: DURATION.reveal, delay: DURATION.revealDelay, ease: EASE_STANDARD }
                      : { duration: DURATION.conceal, ease: EASE_STANDARD }
                  }
                  className="h-full p-4"
                >
                  <IssueCard issue={issue} />
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {count > 1 && (
          <Controls
            count={count}
            current={current}
            playing={playing}
            showTimer={canPlay}
            interval={Math.max(interval, MIN_INTERVAL)}
            onPrev={prev}
            onNext={next}
          />
        )}

        {/* Announce changes only when the user caused them, never while it moves by itself. */}
        <div aria-live="polite" className="sr-only">
          {!playing && front ? `${current + 1} of ${count}: ${front.title}` : ""}
        </div>
      </div>
    </MotionConfig>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Choreography
 *
 * Every card has a depth: 0 is the front, 1 and 2 peek out behind, and
 * anything deeper waits invisibly in the last slot. Moving forward, every
 * card steps one depth closer, and the old front card drops out on top
 * before reappearing at the back. Moving back plays the same idea in
 * reverse: the arriving card rises into the front from where cards leave.
 * ───────────────────────────────────────────────────────────────────────── */

function restingPose(depth: number, count: number) {
  const slot = Math.min(depth, STACK.visible);
  return {
    y: -STACK.offset * slot,
    scale: 1 - STACK.scaleStep * slot,
    opacity: depth < STACK.visible ? 1 - STACK.fadeStep * depth : 0,
    zIndex: count - depth,
  };
}

function cardMotion({
  depth,
  count,
  leaving,
  arriving,
}: {
  depth: number;
  count: number;
  leaving: boolean;
  arriving: boolean;
}): TargetAndTransition {
  const rest = restingPose(depth, count);
  const move = { duration: DURATION.move, ease: EASE_STANDARD, zIndex: { duration: 0 } };

  if (leaving) {
    // Drop out while staying on top, jump to the back while invisible, then fade in there.
    const split = DURATION.leaveSplit;
    const times = [0, split, split + 0.01, 1];
    return {
      y: [null, EXIT.y, rest.y, rest.y],
      scale: [null, EXIT.scale, rest.scale, rest.scale],
      opacity: [null, EXIT.opacity, 0, rest.opacity],
      zIndex: [count + 1, count + 1, rest.zIndex, rest.zIndex],
      transition: { duration: DURATION.leave, times, ease: EASE_STANDARD },
    };
  }

  if (arriving) {
    return {
      ...rest,
      y: [EXIT.y, rest.y],
      scale: [EXIT.scale, rest.scale],
      opacity: [EXIT.opacity, rest.opacity],
      transition: move,
    };
  }

  return { ...rest, transition: move };
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card content
 * Fixed height on purpose: cards never jump between short and long issues.
 * ───────────────────────────────────────────────────────────────────────── */

const TONE: Record<IssueTone, string> = {
  neutral: "bg-tone-neutral-fill text-tone-neutral-fg",
  accent: "bg-tone-accent-fill text-tone-accent-fg",
  success: "bg-tone-success-fill text-tone-success-fg",
  warning: "bg-tone-warning-fill text-tone-warning-fg",
  danger: "bg-tone-danger-fill text-tone-danger-fg",
  info: "bg-tone-info-fill text-tone-info-fg",
};

/** Memoised: hover, focus and drag change the stack's state, not the card's content. */
const IssueCard = memo(function IssueCard({ issue }: { issue: Issue }) {
  const { icon, tone = "neutral", source, time, title, summary, priority = "medium", users, diff, agent } = issue;

  return (
    <article className="flex h-full flex-col">
      <header className="flex h-6 items-center gap-2">
        {icon && (
          <span
            aria-hidden
            className={cn("grid size-6 shrink-0 place-items-center rounded-md [&_svg]:size-3.5", TONE[tone])}
          >
            {icon}
          </span>
        )}
        {source && <SourceRef source={source} />}
        {time && <span className="caption-5 ml-auto shrink-0 text-fg-subtle tabular-nums">{time}</span>}
      </header>

      <h3 className="title-4 mt-3 truncate text-fg">{title}</h3>
      {summary && <p className="body-6 mt-1 line-clamp-2 text-pretty text-fg-muted">{summary}</p>}

      <footer className="mt-auto flex h-5 items-center gap-3">
        <Priority priority={priority} />
        {diff ? <Diff {...diff} /> : users !== undefined && <AffectedUsers count={users} />}
        {agent && <Agent agent={agent} />}
      </footer>
    </article>
  );
});

/** Rune Icons has no pull-request or merge glyph: an open PR shows a commit, a merged one a completed check. */
const SOURCE_ICON = { pr: GitCommitHorizontal, merged: CircleCheck, branch: GitBranch } as const;
const SOURCE_NAME = { pr: "Pull request", merged: "Merged pull request", branch: "Branch" } as const;

function SourceRef({ source }: { source: IssueSource }) {
  const Icon = SOURCE_ICON[source.type];
  return (
    <span className="flex min-w-0 items-center gap-1 text-fg-muted" title={`${SOURCE_NAME[source.type]} ${source.label}`}>
      <span aria-hidden className={cn("inline-flex shrink-0", source.type === "merged" && "text-tone-accent-fg")}>
        <Icon size={14} />
      </span>
      <span className="caption-5 truncate font-mono">{source.label}</span>
    </span>
  );
}

const PRIORITY = {
  low: { lit: 1, label: "Low" },
  medium: { lit: 2, label: "Medium" },
  high: { lit: 3, label: "High" },
  urgent: { lit: 3, label: "Urgent" },
} as const;

const BAR_HEIGHT = ["h-1", "h-2", "h-3"] as const;

function Priority({ priority }: { priority: IssuePriority }) {
  const { lit, label } = PRIORITY[priority];
  const urgent = priority === "urgent";
  return (
    <span
      title={`Priority: ${label}`}
      className={cn("caption-4 flex shrink-0 items-center gap-1", urgent ? "text-tone-danger-fg" : "text-fg-muted")}
    >
      <span aria-hidden className="flex h-3 items-end gap-0.5">
        {BAR_HEIGHT.map((height, i) => (
          <span
            key={height}
            className={cn("w-0.75 rounded-full", height, i < lit ? "bg-current" : "bg-fg-faint")}
          />
        ))}
      </span>
      {label}
    </span>
  );
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en");

function AffectedUsers({ count }: { count: number }) {
  return (
    <span title={`Affects ${full.format(count)} users`} className="caption-4 flex shrink-0 items-center gap-1 text-fg-muted">
      <span aria-hidden className="inline-flex">
        <Users size={14} />
      </span>
      <span className="tabular-nums">{compact.format(count)}</span>
    </span>
  );
}

function Diff({ added, removed }: { added: number; removed: number }) {
  return (
    <span
      title={`${full.format(added)} lines added, ${full.format(removed)} removed`}
      className="caption-5 flex shrink-0 items-center gap-1 font-mono tabular-nums"
    >
      <span className="text-tone-success-fg">+{compact.format(added)}</span>
      <span className="text-tone-danger-fg">−{compact.format(removed)}</span>
    </span>
  );
}

function Agent({ agent }: { agent: IssueAgent }) {
  const color = agent.color ?? "var(--hv-tone-neutral-fg)";
  return (
    <span className="ml-auto flex min-w-0 items-center gap-2">
      <span className="caption-4 truncate text-fg-subtle">
        {agent.working ? `${agent.name} is on it` : agent.name}
      </span>
      <span
        aria-hidden
        className="relative grid size-4 shrink-0 place-items-center rounded-full"
        style={{ backgroundColor: `color-mix(in oklab, ${color} 18%, transparent)` }}
      >
        {agent.working && (
          <span
            className="absolute inset-0 rounded-full animate-breathe-ring motion-reduce:animate-none"
            style={{ boxShadow: `0 0 0 1px ${color}` }}
          />
        )}
        <span
          className={cn("size-1.5 rounded-full", agent.working && "animate-breathe motion-reduce:animate-none")}
          style={{ backgroundColor: color }}
        />
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Controls: previous, a segmented timeline, next.
 * The active segment's fill IS the timer: when its animation ends, the
 * stack moves on. Pausing the fill pauses autoplay, and resuming keeps the
 * time already elapsed.
 * ───────────────────────────────────────────────────────────────────────── */

function Controls({
  count,
  current,
  playing,
  showTimer,
  interval,
  onPrev,
  onNext,
}: {
  count: number;
  current: number;
  playing: boolean;
  showTimer: boolean;
  interval: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mt-3 flex items-center gap-2">
      <StepButton label="Previous issue" onClick={onPrev}>
        <span aria-hidden className="inline-flex">
          <ChevronLeft size={14} />
        </span>
      </StepButton>

      <div aria-hidden className="flex h-0.5 flex-1 gap-1">
        {Array.from({ length: count }, (_, i) => {
          const isActive = i === current;
          const timed = isActive && showTimer;
          return (
            <span key={i} className="relative flex-1 overflow-hidden rounded-full bg-fg-faint">
              <span
                onAnimationEnd={timed ? onNext : undefined}
                className={cn(
                  "absolute inset-0 origin-left rounded-full bg-fg-muted",
                  timed ? "animate-progress" : i < current || isActive ? "scale-x-100" : "scale-x-0",
                )}
                style={timed ? { animationDuration: `${interval}ms`, animationPlayState: playing ? "running" : "paused" } : undefined}
              />
            </span>
          );
        })}
      </div>

      <StepButton label="Next issue" onClick={onNext}>
        <span aria-hidden className="inline-flex">
          <ChevronRight size={14} />
        </span>
      </StepButton>
    </div>
  );
}

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      // The carousel itself is the single tab stop; arrow keys drive it.
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle",
        "transition-[background-color,color,transform] duration-300 ease-standard",
        "hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
      )}
    >
      {children}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Hooks + helpers
 * ───────────────────────────────────────────────────────────────────────── */

/** Positive modulo, so -1 wraps to the last item. */
function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

/**
 * Tracks which card is in front, where it came from and which way it moved,
 * so the choreography knows which card is leaving. Works controlled or not.
 */
function useStackIndex({ count, index, defaultIndex }: { count: number; index?: number; defaultIndex: number }) {
  const [state, setState] = useState({ current: defaultIndex, from: defaultIndex, direction: 0 as Direction });

  // A controlled index changed from outside without going through goTo: treat it as a step forward.
  if (index !== undefined && index !== state.current) {
    setState({ current: index, from: state.current, direction: 1 });
  }

  const goTo = useCallback((target: number, direction: 1 | -1) => {
    setState((s) => ({ current: target, from: s.current, direction }));
  }, []);

  return { current: mod(index ?? state.current, Math.max(count, 1)), from: state.from, direction: state.direction, goTo };
}

/** False while the browser tab is hidden. */
/** Starts false on the server and on the first client render, so hydration matches. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}
