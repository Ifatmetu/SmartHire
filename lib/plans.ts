import type { UserRole } from "@/lib/user-role"

export type PlanAudience = Extract<UserRole, "seeker" | "recruiter">

export type Plan = {
  id: string
  role: PlanAudience
  name: string
  price: number
  currency: string
  features: string[]
  applicationLimit?: number | null
  savedJobLimit?: number | null
  jobPostLimit?: number | null
  unlimited?: boolean
  hidden?: boolean
}

export type BillingSettings = {
  seekerPriceCents: number
  recruiterPriceCents: number
  currency: string
}

export const DEFAULT_BILLING_SETTINGS: BillingSettings = {
  seekerPriceCents: 1000,
  recruiterPriceCents: 1000,
  currency: "usd",
}

// Keep the free limits in sync with FREE_APPLICATION_LIMIT and
// FREE_JOB_POST_LIMIT in SmartHire-server/index.js.
export const FREE_APPLICATION_LIMIT = 3
export const FREE_JOB_POST_LIMIT = 3

// Keep this catalog in sync with PLAN_CATALOG in SmartHire-server/index.js.
// The paid "unlimited" plans use the one-time prices an admin sets in Settings.
export const PLANS: Record<PlanAudience, Record<string, Plan>> = {
  seeker: {
    free: {
      id: "seeker-free",
      role: "seeker",
      name: "Free",
      price: 0,
      currency: "USD",
      applicationLimit: FREE_APPLICATION_LIMIT,
      savedJobLimit: 10,
      features: [
        "Browse and save up to 10 jobs",
        `Apply to ${FREE_APPLICATION_LIMIT} jobs free`,
        "Basic profile",
        "Email alerts",
      ],
    },
    unlimited: {
      id: "seeker-unlimited",
      role: "seeker",
      name: "Unlimited",
      price: 0,
      currency: "USD",
      applicationLimit: null,
      savedJobLimit: null,
      unlimited: true,
      features: [
        "Unlimited applications",
        "Unlimited saved jobs",
        "Application tracking",
        "One-time payment — no subscription",
      ],
    },
    // Legacy subscription plans are kept only so existing records still
    // resolve. They are hidden from pricing and cannot be purchased.
    pro: {
      id: "seeker-pro",
      role: "seeker",
      name: "Pro",
      price: 19,
      currency: "USD",
      applicationLimit: 30,
      savedJobLimit: null,
      hidden: true,
      features: [
        "Apply to up to 30 jobs per month",
        "Unlimited saved jobs",
        "Application tracking",
        "Salary insights",
      ],
    },
    premium: {
      id: "seeker-premium",
      role: "seeker",
      name: "Premium",
      price: 39,
      currency: "USD",
      applicationLimit: null,
      savedJobLimit: null,
      hidden: true,
      features: [
        "Everything in Pro",
        "Unlimited applications",
        "Profile boost to recruiters",
        "Early access to new jobs",
        "Priority support",
      ],
    },
  },
  recruiter: {
    free: {
      id: "recruiter-free",
      role: "recruiter",
      name: "Free",
      price: 0,
      currency: "USD",
      jobPostLimit: FREE_JOB_POST_LIMIT,
      features: [
        `Post up to ${FREE_JOB_POST_LIMIT} jobs free`,
        "Basic applicant management",
        "Standard listing visibility",
      ],
    },
    unlimited: {
      id: "recruiter-unlimited",
      role: "recruiter",
      name: "Unlimited",
      price: 0,
      currency: "USD",
      jobPostLimit: null,
      unlimited: true,
      features: [
        "Unlimited job posts",
        "Applicant tracking",
        "One-time payment — no subscription",
      ],
    },
    // Legacy subscription plans are kept only so existing records still
    // resolve. They are hidden from pricing and cannot be purchased.
    growth: {
      id: "recruiter-growth",
      role: "recruiter",
      name: "Growth",
      price: 49,
      currency: "USD",
      jobPostLimit: 10,
      hidden: true,
      features: [
        "Up to 10 active job posts",
        "Applicant tracking",
        "Basic analytics",
        "Email support",
      ],
    },
    enterprise: {
      id: "recruiter-enterprise",
      role: "recruiter",
      name: "Enterprise",
      price: 149,
      currency: "USD",
      jobPostLimit: 50,
      hidden: true,
      features: [
        "Up to 50 active job posts",
        "Advanced analytics",
        "Featured listings",
        "Team collaboration",
        "Custom branding",
        "Priority support",
      ],
    },
  },
}

export function isPlanAudience(value: unknown): value is PlanAudience {
  return value === "seeker" || value === "recruiter"
}

export function getPlan(role: PlanAudience, planId: string): Plan | undefined {
  return (
    PLANS[role][planId] ??
    Object.values(PLANS[role]).find((plan) => plan.id === planId)
  )
}

// Accept either a catalog key ("unlimited") or a full plan id
// ("seeker-unlimited") and return the catalog key the API expects.
export function resolvePlanKey(
  role: PlanAudience,
  planId: string
): string | undefined {
  if (PLANS[role][planId]) return planId

  return Object.keys(PLANS[role]).find((key) => PLANS[role][key].id === planId)
}

export function getVisiblePlans(role: PlanAudience): Plan[] {
  return Object.values(PLANS[role]).filter((plan) => !plan.hidden)
}

export function getPlanPrice(
  plan: Plan,
  settings?: BillingSettings | null
): number {
  if (!plan.unlimited) return plan.price

  const cents =
    plan.role === "seeker"
      ? settings?.seekerPriceCents
      : settings?.recruiterPriceCents

  return typeof cents === "number" ? cents / 100 : 0
}

export function formatPlanPrice(
  plan: Plan,
  settings?: BillingSettings | null
): string {
  const amount = getPlanPrice(plan, settings)

  if (amount === 0) return "Free"

  const currency = (settings?.currency ?? plan.currency).toUpperCase()

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatLimit(limit: number | null | undefined) {
  return limit == null ? "Unlimited" : String(limit)
}
