import Link from "next/link"
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Search,
  Sparkles,
  UserRoundCheck,
} from "lucide-react"

import { JobCardGrid } from "@/app/components/JobCardGrid"
import HeroSection from "@/components/HeroSection"
import { buttonVariants } from "@/components/ui/button"
import { getPublishedJobs, toSerializableJob } from "@/lib/dashboard-data"
import { cn } from "@/lib/utils"

const categories = [
  { name: "Technology", query: "Technology", icon: Search },
  { name: "Design", query: "Design", icon: Sparkles },
  { name: "Marketing", query: "Marketing", icon: Building2 },
  { name: "Business", query: "Business", icon: BriefcaseBusiness },
]

const steps = [
  {
    number: "01",
    title: "Create your profile",
    description:
      "Tell employers about your experience, skills, and the work you want to do.",
    icon: UserRoundCheck,
  },
  {
    number: "02",
    title: "Discover matching jobs",
    description:
      "Search curated roles or explore opportunities tailored to your interests.",
    icon: Search,
  },
  {
    number: "03",
    title: "Apply and get hired",
    description:
      "Submit applications in a few clicks and manage every conversation.",
    icon: BriefcaseBusiness,
  },
]

export default async function Page() {
  const publishedJobs = await getPublishedJobs()
  const featuredJobs = publishedJobs.slice(0, 6).map(toSerializableJob)

  return (
    <main className="min-h-svh w-full overflow-hidden">
      <HeroSection />

      <section
        id="jobs"
        className="scroll-mt-24 border-b border-border/60 bg-background py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-indigo-500 uppercase">
                Fresh opportunities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Featured jobs
              </h2>
            </div>
            <Link
              href="/jobs"
              className="hidden items-center gap-1 text-sm font-medium text-indigo-500 hover:text-indigo-400 sm:inline-flex"
            >
              Browse all jobs
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8">
            <JobCardGrid
              jobs={featuredJobs}
              emptyMessage="No published jobs yet. Check back soon."
            />
          </div>
        </div>
      </section>

      <section className="border-b border-border/60 bg-muted/25 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-indigo-500 uppercase">
                Explore roles
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Popular categories
              </h2>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <Link
                  key={category.name}
                  href={`/jobs?q=${encodeURIComponent(category.query)}`}
                  className="group rounded-2xl border border-border/70 bg-card p-5 transition hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-semibold">{category.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    View open roles
                    <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-indigo-500 uppercase">
              Simple hiring
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Your next role starts here
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
              A straightforward way to find opportunities, apply with
              confidence, and keep your search organized.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <article
                  key={step.number}
                  className="relative rounded-2xl border border-border/70 bg-card p-6"
                >
                  <span className="absolute top-5 right-5 text-xs font-semibold tracking-widest text-muted-foreground/60">
                    {step.number}
                  </span>
                  <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-indigo-500/20 bg-[#0b0709] px-6 py-12 text-center text-white sm:px-10 sm:py-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.24),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.12),transparent_30%)]" />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to make your next move?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-base">
              Join SmartHire to find a role that fits your skills and ambitions.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/Sign-up"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 bg-indigo-600 px-5 text-white hover:bg-indigo-500"
                )}
              >
                Create free account
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/jobs"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 border-white/15 bg-white/5 px-5 text-white hover:bg-white/10"
                )}
              >
                Explore jobs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
