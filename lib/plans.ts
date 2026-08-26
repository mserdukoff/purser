import type { Plan } from "@/lib/supabase/types";

export const PLAN_LIMITS: Record<Plan, { repos: number; label: string; price: string }> = {
  free: { repos: 1, label: "Free", price: "$0" },
  pro: { repos: 1, label: "Purser Pro", price: "$15/mo" },
  team: { repos: 10, label: "Purser Team", price: "$29/mo" },
};

export function repoLimit(plan: Plan) {
  return PLAN_LIMITS[plan].repos;
}

export function canAutoPublish(plan: Plan) {
  return plan === "pro" || plan === "team";
}

export function canNotify(_plan: Plan) {
  return true;
}

export function canNotifyFull(plan: Plan) {
  return plan === "pro" || plan === "team";
}

export function canNotifyDiscord(plan: Plan) {
  return plan === "team";
}

export function canUseTechnical(plan: Plan) {
  return plan === "pro" || plan === "team";
}

export function showBranding(plan: Plan) {
  return plan === "free";
}

export function canUseCustomDomain(plan: Plan) {
  return plan === "pro" || plan === "team";
}

export function planFromPriceId(priceId: string | undefined | null): Plan | null {
  if (!priceId) return null;
  if (priceId === process.env.STRIPE_PRO_PRICE_ID) return "pro";
  if (priceId === process.env.STRIPE_TEAM_PRICE_ID) return "team";
  return null;
}
