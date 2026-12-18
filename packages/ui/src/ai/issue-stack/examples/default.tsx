"use client";

import { BookOpenIcon, BugIcon, ReceiptIcon, ShieldCheckIcon, SparkleIcon, WarningIcon } from "@phosphor-icons/react";
import { type Issue, IssueStack, type IssueStackProps } from "../issue-stack";

export const issues: Issue[] = [
  {
    id: "checkout-safari",
    title: "Checkout fails for saved cards in Safari",
    summary: "Saved cards stopped loading after Tuesday's release. Patch is testing a fix.",
    icon: <BugIcon weight="bold" />,
    tone: "danger",
    source: { type: "pr", label: "#528" },
    time: "3 min ago",
    priority: "urgent",
    users: 1286,
    agent: { name: "Patch", color: "#f0643a", working: true },
  },
  {
    id: "team-invites",
    title: "Add team invites to onboarding",
    summary: "New workspaces can invite teammates on the last step. Builder is wiring up email.",
    icon: <SparkleIcon weight="bold" />,
    tone: "accent",
    source: { type: "branch", label: "feat/invites" },
    time: "12 min ago",
    priority: "medium",
    diff: { added: 318, removed: 41 },
    agent: { name: "Builder", color: "#5b7cfa", working: true },
  },
  {
    id: "signed-uploads",
    title: "Move image uploads to signed URLs",
    summary: "Uploads skip the API server now. Waiting on a security review before staging.",
    icon: <ShieldCheckIcon weight="bold" />,
    tone: "success",
    source: { type: "pr", label: "#531" },
    time: "27 min ago",
    priority: "high",
    diff: { added: 142, removed: 97 },
    agent: { name: "Keeper", color: "#2fa86a" },
  },
  {
    id: "webhook-guide",
    title: "Webhook guide now covers retries",
    summary: "Every event has a sample payload, and the retry section explains the backoff.",
    icon: <BookOpenIcon weight="bold" />,
    tone: "info",
    source: { type: "merged", label: "#519" },
    time: "1 h ago",
    priority: "low",
    diff: { added: 611, removed: 233 },
    agent: { name: "Scribe", color: "#1ba3c4" },
  },
  {
    id: "indexer-stuck",
    title: "Search indexer stuck on one workspace",
    summary: "One large workspace keeps timing out, so new documents never reach search.",
    icon: <WarningIcon weight="bold" />,
    tone: "warning",
    source: { type: "branch", label: "fix/indexer" },
    time: "Just now",
    priority: "high",
    users: 87,
    agent: { name: "Sentinel", color: "#d99a1e", working: true },
  },
  {
    id: "yen-rounding",
    title: "Tax totals off by one yen on invoices",
    summary: "Totals rounded per line, not per invoice. The fix adds tests for yen and won.",
    icon: <ReceiptIcon weight="bold" />,
    tone: "neutral",
    source: { type: "pr", label: "#524" },
    time: "2 h ago",
    priority: "medium",
    users: 213,
    agent: { name: "Tally", color: "#9a6cf0", working: true },
  },
];

export default function IssueStackDefault(props: Partial<IssueStackProps>) {
  return <IssueStack issues={issues} label="Issues the agents are working on" {...props} />;
}
