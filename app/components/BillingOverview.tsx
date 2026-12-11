import Link from "next/link"
import {
  AlertTriangle,
  Check,
  CreditCard,
  ExternalLink,
  Receipt,
  Sparkles,
} from "lucide-react"

import { PlanCheckoutButton } from "@/app/components/PlanCheckoutButton"
import { buttonVariants } from "@/components/ui/button"
import {
  FREE_APPLICATION_LIMIT,
  FREE_JOB_POST_LIMIT,
  PLANS,
  formatLimit,
  formatPlanPrice,
  getVisiblePlans,
  type BillingSettings,
  type Plan,
  type PlanAudience,
} from "@/lib/plans"
import type { PaymentRecord, SubscriptionRecord } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"
import { cn } from "@/lib/utils"

function resolvePlan(role: PlanAudience, planId?: string): Plan {
  if (planId) {
    const direct = PLANS[role][planId]

    if (direct) return direct

    const byFullId = Object.values(PLANS[role]).find(
      (plan) => plan.id === planId
    )

    if (byFullId) return byFullId
  }

  return PLANS[role].free
}

export function BillingOverview({
  role,
  subscription,
  payments,
  settings,
  checkoutStatus,
}: {
  role: PlanAudience
  subscription: SubscriptionRecord | null
  payments: PaymentRecord[]
  settings: BillingSettings
  checkoutStatus?: string
}) {
  const current = resolvePlan(role, subscription?.planId)
  const plans = getVisiblePlans(role)
  const hasUnlimited = Boolean(current.unlimited)

  return (
    <div className="space-y-6">
      {checkoutStatus === "success" ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          Payment successful. Your unlimited access is active.
        </div>
      ) : checkoutStatus === "cancelled" ? (
        <div className="rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
          Checkout was cancelled. No payment was made.
        </div>
      ) : checkoutStatus === "pending" ? (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          Payment verification is pending. It may take a moment for Stripe to
          update your account.
        </div>
      ) : null}

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10">
              <Sparkles className="size-5 text-indigo-500" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Current plan</h2>
              <p className="text-xs text-muted-foreground">
                {hasUnlimited
                  ? "Unlimited access unlocked"
                  : current.hidden && subscription
                    ? `Active · started ${formatDate(
                        subscription.updatedAt ?? subscription.createdAt
                      )}`
                    : "You are on the free plan"}
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-2xl font-bold tracking-tight">{current.name}</p>
            <p className="text-xs text-muted-foreground">
              {hasUnlimited
                ? `${formatPlanPrice(current, settings)} one-time`
                : current.hidden
                  ? `${formatPlanPrice(current, settings)} legacy plan`
                  : "Free forever"}
            </p>
          </div>
        </div>

        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {current.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-sm text-muted-foreground"
            >
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              {feature}
            </li>
          ))}
        </ul>

        <p className="mt-6 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          Free accounts include{" "}
          {role === "seeker"
            ? `${FREE_APPLICATION_LIMIT} applications`
            : `${FREE_JOB_POST_LIMIT} job posts`}
          . After that, a single payment unlocks unlimited access permanently.
          Prices are set by the platform admin and handled by Stripe.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Available plans</h2>
            <p className="text-sm text-muted-foreground">
              Upgrade once and keep unlimited access.
            </p>
          </div>
          <Link
            href="/pricing"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5"
            )}
          >
            Full comparison
            <ExternalLink className="size-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {plans.map((plan) => {
            const isCurrent =
              plan.id === current.id ||
              Boolean(plan.unlimited && current.unlimited)

            return (
              <div
                key={plan.id}
                className={cn(
                  "rounded-xl border bg-card p-5",
                  isCurrent
                    ? "border-indigo-500/50 ring-1 ring-indigo-500/20"
                    : "border-border"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{plan.name}</h3>
                    <p className="mt-1 text-2xl font-bold">
                      {formatPlanPrice(plan, settings)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {plan.unlimited ? "one-time payment" : "no card required"}
                    </p>
                  </div>
                  {isCurrent ? (
                    <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-500 uppercase">
                      Current
                    </span>
                  ) : null}
                </div>

                <ul className="mt-5 space-y-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
                  {role === "seeker" ? (
                    <>
                      <p>Applications: {formatLimit(plan.applicationLimit)}</p>
                      <p>Saved jobs: {formatLimit(plan.savedJobLimit)}</p>
                    </>
                  ) : (
                    <p>Job posts: {formatLimit(plan.jobPostLimit)}</p>
                  )}
                </div>

                <div className="mt-5">
                  <PlanCheckoutButton
                    planId={plan.id}
                    planName={plan.name}
                    audience={role}
                    current={isCurrent}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
            <Receipt className="size-5 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Billing history</h2>
            <p className="text-xs text-muted-foreground">
              Payments recorded for your account
            </p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium">No invoices yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Payments will appear here after you unlock unlimited access.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Plan</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={String(payment._id)}>
                    <td className="py-3">{formatDate(payment.createdAt)}</td>
                    <td className="py-3 capitalize">
                      {resolvePlan(role, payment.planId).name}
                    </td>
                    <td className="py-3 tabular-nums">
                      {(payment.currency || "usd").toUpperCase()}{" "}
                      {(payment.amountCents / 100).toFixed(2)}
                    </td>
                    <td className="py-3 text-muted-foreground capitalize">
                      {payment.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CreditCard className="size-3.5" />
        Stripe checkout is only available when payment keys are configured.
      </p>
    </div>
  )
}
