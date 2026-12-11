import type { Metadata } from "next"
import Link from "next/link"
import { Check, HelpCircle } from "lucide-react"

import { PlanCheckoutButton } from "@/app/components/PlanCheckoutButton"
import { PublicPageHero } from "@/app/components/PublicPageHero"
import { buttonVariants } from "@/components/ui/button"
import { getBillingSettings } from "@/lib/dashboard-data"
import {
  formatLimit,
  formatPlanPrice,
  getVisiblePlans,
  type PlanAudience,
} from "@/lib/plans"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Pricing | SmartHire",
  description:
    "Start free with 3 applications or job posts, then unlock unlimited access with a one-time payment.",
}

// Prices are admin-set and stored in MongoDB, so render on each request.
export const dynamic = "force-dynamic"

const audiences: {
  role: PlanAudience
  label: string
  description: string
}[] = [
  {
    role: "seeker",
    label: "For job seekers",
    description: "Apply freely, then unlock unlimited applications for life.",
  },
  {
    role: "recruiter",
    label: "For recruiters",
    description: "Post your first roles free, then hire without limits.",
  },
]

const faqs = [
  {
    question: "What is included for free?",
    answer:
      "Every seeker can apply to 3 jobs and every recruiter can post 3 jobs at no cost. These are lifetime totals, not monthly allowances.",
  },
  {
    question: "What happens after the free limit?",
    answer:
      "You can still browse the platform, but you'll need to unlock unlimited access before submitting another application or publishing another job.",
  },
  {
    question: "How does the upgrade work?",
    answer:
      "It is a one-time Stripe payment. Once it completes, unlimited access is unlocked permanently — there is no subscription or renewal.",
  },
  {
    question: "Who sets the price?",
    answer:
      "The platform admin sets one price for all seekers and one price for all recruiters. You always see the current price at checkout.",
  },
  {
    question: "Do I need a card to get started?",
    answer:
      "No. The free allowance is available immediately. A payment method is only needed when you choose to unlock unlimited access.",
  },
  {
    question: "Can I upgrade later?",
    answer:
      "Yes. Your free allowance never expires, so you can unlock unlimited access whenever you are ready.",
  },
]

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string | string[] }>
}) {
  const [settings, resolvedSearchParams] = await Promise.all([
    getBillingSettings(),
    searchParams,
  ])
  const checkoutCancelled =
    typeof resolvedSearchParams.checkout === "string" &&
    resolvedSearchParams.checkout === "cancelled"

  return (
    <main>
      {checkoutCancelled ? (
        <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
            Checkout was cancelled. No payment was made.
          </div>
        </div>
      ) : null}
      <PublicPageHero
        eyebrow="Pricing"
        title="Free to start, unlimited when you're ready"
        description="Apply or post 3 times free. After that, one payment unlocks unlimited access for life."
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground">
          <Check className="size-3.5 text-emerald-500" />
          No card required for your free allowance
        </div>
      </PublicPageHero>

      <div className="mx-auto max-w-6xl space-y-14 px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        {audiences.map((audience) => (
          <section key={audience.role} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                {audience.label}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {audience.description}
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {getVisiblePlans(audience.role).map((plan) => (
                <article
                  key={plan.id}
                  className={cn(
                    "flex flex-col rounded-xl border bg-card p-6",
                    plan.unlimited
                      ? "border-indigo-500/50 shadow-lg shadow-indigo-500/5"
                      : "border-border"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold">{plan.name}</h3>
                      <p className="mt-2 text-3xl font-bold">
                        {formatPlanPrice(plan, settings)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {plan.unlimited
                          ? "one-time payment"
                          : "no card required"}
                      </p>
                    </div>
                    {plan.unlimited ? (
                      <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-500 uppercase">
                        Best value
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-6 flex-1 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"
                      >
                        <Check className="mt-1 size-4 shrink-0 text-emerald-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 space-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
                    {audience.role === "seeker" ? (
                      <>
                        <p>
                          Applications: {formatLimit(plan.applicationLimit)}
                        </p>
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
                      audience={audience.role}
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <HelpCircle className="size-5 text-indigo-500" />
            Frequently asked questions
          </h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-3">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="text-sm font-medium">{faq.question}</dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-indigo-500/20 bg-muted/30 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Need help choosing? Read about how matching works.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/ai-match"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              AI talent match
            </Link>
            <Link
              href="/Sign-up"
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              Create an account
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
