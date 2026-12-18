"use client";

import { type FeatureGroup, type Plan, PlanMatrix, type PlanMatrixProps } from "../plan-matrix";

export const plans: Plan[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "For side projects and trying Tessel on one repository.",
    price: { monthly: 0, yearly: 0 },
    priceUnit: "forever",
    action: { label: "Start for free", href: "#signup" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "For small teams who review every pull request in a live preview.",
    price: { monthly: 19, yearly: 15 },
    priceUnit: "per seat / month",
    action: { label: "Start 14-day trial", href: "#trial" },
    recommended: true,
  },
  {
    id: "scale",
    name: "Scale",
    description: "For companies with SSO, audit needs and many environments.",
    price: { monthly: null, yearly: null },
    priceLabel: "Custom",
    action: { label: "Talk to sales", href: "#sales" },
  },
];

export const groups: FeatureGroup[] = [
  {
    id: "build",
    label: "Build and deploy",
    rows: [
      { id: "previews", label: "Preview deploys", values: { hobby: true, pro: true, scale: true } },
      { id: "concurrent", label: "Concurrent builds", values: { hobby: "1", pro: "4", scale: "Unlimited" } },
      { id: "minutes", label: "Build minutes", hint: "Per month, shared across the workspace", values: { hobby: "600", pro: "6,000", scale: "Custom" } },
      { id: "retention", label: "Preview retention", values: { hobby: "7 days", pro: "30 days", scale: "90 days" } },
      { id: "regions", label: "Edge regions", values: { hobby: true, pro: true, scale: true } },
    ],
  },
  {
    id: "collab",
    label: "Review and collaboration",
    rows: [
      { id: "comments", label: "Comments on previews", values: { hobby: true, pro: true, scale: true } },
      { id: "password", label: "Password-protected previews", values: { hobby: false, pro: true, scale: true } },
      { id: "visual-diff", label: "Visual diffs on pull requests", values: { hobby: false, pro: true, scale: true } },
      { id: "guests", label: "Guest reviewers", values: { hobby: false, pro: "10", scale: "Unlimited" } },
    ],
  },
  {
    id: "security",
    label: "Security and support",
    rows: [
      { id: "2fa", label: "Two-factor authentication", values: { hobby: true, pro: true, scale: true } },
      { id: "sso", label: "SAML single sign-on", values: { hobby: false, pro: false, scale: true } },
      { id: "audit", label: "Audit log", hint: "Exports to S3 or your SIEM", values: { hobby: false, pro: false, scale: true } },
      { id: "support", label: "Support", values: { hobby: "Community", pro: "Email, 1 business day", scale: "Slack, 4 hours" } },
    ],
  },
];

export default function PlanMatrixDefault(props: Partial<PlanMatrixProps>) {
  return <PlanMatrix plans={plans} groups={groups} yearlyNote="Save 21%" {...props} />;
}
