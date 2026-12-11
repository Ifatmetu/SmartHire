import type { Metadata } from "next"
import { BriefcaseBusiness } from "lucide-react"

import { PublicJobBrowser } from "@/app/components/PublicJobBrowser"
import { PublicPageHero } from "@/app/components/PublicPageHero"
import { getPublishedJobs, toSerializableJob } from "@/lib/dashboard-data"

export const metadata: Metadata = {
  title: "Browse jobs | SmartHire",
  description: "Explore open roles published by employers on SmartHire.",
}

type SearchParams = Promise<{
  q?: string | string[]
  location?: string | string[]
}>

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams
  const query = firstValue(params.q) ?? ""
  const location = firstValue(params.location) ?? ""
  const jobs = await getPublishedJobs()
  const serializedJobs = jobs.map(toSerializableJob)

  return (
    <main>
      <PublicPageHero
        eyebrow="Open opportunities"
        title="Browse jobs"
        description="Find your next role from companies hiring on SmartHire. Filter by title, location, category, and work style."
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground">
          <BriefcaseBusiness className="size-3.5 text-indigo-500" />
          {serializedJobs.length} published
          {serializedJobs.length === 1 ? " role" : " roles"}
        </div>
      </PublicPageHero>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="rounded-xl border border-border bg-card p-5">
          <PublicJobBrowser
            jobs={serializedJobs}
            initialQuery={query}
            initialLocation={location}
          />
        </div>
      </section>
    </main>
  )
}
