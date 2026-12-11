import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Filter, ListChecks, Sparkles } from "lucide-react"

import { PublicPageHero } from "@/app/components/PublicPageHero"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "AI Talent Match | SmartHire",
  description: "See how SmartHire surfaces roles that fit your experience.",
}

const steps = [
  {
    number: "01",
    title: "Understand the role",
    description:
      "Job details include category, job type, location, experience level, and skills.",
    icon: ListChecks,
  },
  {
    number: "02",
    title: "Match your profile",
    description:
      "Your interests and filters help surface roles that are actually relevant.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Refine the results",
    description:
      "Adjust search, location, category, and remote filters until the list feels right.",
    icon: Filter,
  },
]

export default function AiMatchPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="AI talent match"
        title="Less scrolling, better matches"
        description="SmartHire uses structured job data and your filters to bring relevant opportunities to the top — without hiding how a decision was made."
      />

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <section>
          <h2 className="text-xl font-semibold">How matching works</h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <article
                  key={step.number}
                  className="relative rounded-xl border border-border bg-card p-6"
                >
                  <span className="absolute top-5 right-5 text-xs font-semibold tracking-widest text-muted-foreground/60">
                    {step.number}
                  </span>
                  <div className="flex size-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">You stay in control</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Matching is a starting point, not a gatekeeper. You can browse every
            published job, filter however you like, and apply directly. The goal
            is to save time while keeping the final decision yours.
          </p>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-indigo-500/20 bg-muted/30 p-8 text-center">
          <h2 className="text-xl font-semibold">Find your next match</h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Try the job browser with a category or location that fits you.
          </p>
          <Link
            href="/jobs"
            className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
          >
            Explore jobs
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  )
}
