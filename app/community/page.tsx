import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, MessageCircle, Users } from "lucide-react"

import { PublicPageHero } from "@/app/components/PublicPageHero"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Community | SmartHire",
  description: "Connect with peers, mentors, and hiring managers on SmartHire.",
}

const ways = [
  {
    title: "Peer circles",
    description: "Small groups of seekers sharing feedback and accountability.",
    icon: Users,
  },
  {
    title: "Mentorship",
    description:
      "Learn from people who have made the transition you're making.",
    icon: MessageCircle,
  },
  {
    title: "Guides",
    description: "Practical notes on interviews, portfolios, and offers.",
    icon: BookOpen,
  },
]

export default function CommunityPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="Community"
        title="You don't have to search alone"
        description="SmartHire's community brings together job seekers, mentors, and hiring managers to share what actually works."
      />

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <section>
          <h2 className="text-xl font-semibold">Ways to get involved</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {ways.map((way) => {
              const Icon = way.icon
              return (
                <article
                  key={way.title}
                  className="rounded-xl border border-border bg-card p-6"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{way.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {way.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">For job seekers</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Swap application notes, practice interviews, and learn how other
              people position their experience. Community is a place to ask
              questions before, during, and after your search.
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">For employers</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Meet candidates earlier, share what your team values, and give
              clearer feedback. Better conversations lead to better hires.
            </p>
          </article>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/30 p-8 text-center">
          <h2 className="text-xl font-semibold">Start with the job board</h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Explore roles first, then bring your questions to the community.
          </p>
          <Link
            href="/jobs"
            className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
          >
            Browse jobs
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  )
}
