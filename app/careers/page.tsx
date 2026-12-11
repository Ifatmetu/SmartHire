import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Heart, Rocket, Users } from "lucide-react"

import { PublicPageHero } from "@/app/components/PublicPageHero"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Careers | SmartHire",
  description: "Explore ways to join the SmartHire team.",
}

const teams = [
  {
    title: "Engineering",
    description: "Build reliable matching, search, and hiring tools.",
    icon: Rocket,
  },
  {
    title: "Product & Design",
    description: "Turn complex hiring workflows into calm, simple screens.",
    icon: Heart,
  },
  {
    title: "Community & Support",
    description: "Help seekers and employers get unstuck, faster.",
    icon: Users,
  },
]

export default function CareersPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="Careers"
        title="Build the future of hiring with us"
        description="We're a small team focused on practical tools that help real people find meaningful work."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
          We&apos;re hiring
        </span>
      </PublicPageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <section>
          <h2 className="text-xl font-semibold">Where you could fit</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We hire slowly and care about craft, curiosity, and kindness.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {teams.map((team) => {
              const Icon = team.icon
              return (
                <article
                  key={team.title}
                  className="rounded-xl border border-border bg-card p-6"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{team.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {team.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">How we work</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
              <li>Small teams, clear ownership, and direct feedback.</li>
              <li>
                Async by default, with time set aside for real collaboration.
              </li>
              <li>Ship carefully, measure the result, and keep improving.</li>
            </ul>
          </article>
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">What you get</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
              <li>Flexible working arrangements and generous time off.</li>
              <li>A budget for learning, tools, and conferences.</li>
              <li>Work that is visible to seekers and employers every day.</li>
            </ul>
          </article>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/30 p-8 text-center">
          <h2 className="text-xl font-semibold">See an open role?</h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Current SmartHire openings are published like any other job on the
            platform.
          </p>
          <Link
            href="/jobs?q=SmartHire"
            className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
          >
            View open roles
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  )
}
