import type { Metadata } from "next"
import Link from "next/link"
import { Compass, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react"

import { PublicPageHero } from "@/app/components/PublicPageHero"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About | SmartHire",
  description: "Learn why SmartHire exists and how we make hiring simpler.",
}

const values = [
  {
    title: "Clarity first",
    description:
      "Clear job details, honest company profiles, and a straightforward application flow.",
    icon: Compass,
  },
  {
    title: "Human connections",
    description:
      "Technology should help people find great teams, not replace the conversation.",
    icon: HeartHandshake,
  },
  {
    title: "Trust by design",
    description:
      "Companies are reviewed before they appear, and every status change is recorded.",
    icon: ShieldCheck,
  },
  {
    title: "Useful intelligence",
    description:
      "Smart matching surfaces relevant roles without hiding the details you need.",
    icon: Sparkles,
  },
]

export default function AboutPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="About SmartHire"
        title="Hiring should feel simpler"
        description="SmartHire brings job seekers, recruiters, and companies into one focused workspace — with the tools to move from discovery to offer without the noise."
      />

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-xl font-semibold">Our mission</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Too much of the job search is spent guessing. We built SmartHire
              to make the important things visible: what a role pays, what a
              team needs, where a candidate stands, and what happens next.
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-xl font-semibold">What we built</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              A single platform where seekers can browse and apply, recruiters
              can publish jobs and review applicants, and admins can keep the
              marketplace healthy with company approvals and clear oversight.
            </p>
          </article>
        </section>

        <section>
          <h2 className="text-xl font-semibold">What we value</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon
              return (
                <article
                  key={value.title}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{value.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {value.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/30 p-8 text-center">
          <h2 className="text-xl font-semibold">Ready to explore?</h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Browse open roles or join SmartHire to start tracking applications
            from one place.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/jobs"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Browse jobs
            </Link>
            <Link
              href="/Sign-up"
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              Join SmartHire
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
