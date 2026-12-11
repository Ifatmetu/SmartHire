import Link from "next/link"
import { ArrowRight, Bookmark, MapPin } from "lucide-react"

import { SaveJobButton } from "@/app/components/SaveJobButton"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { buttonVariants } from "@/components/ui/button"
import { requireSignedInUser } from "@/lib/auth-guard"
import { getSeekerSavedJobs } from "@/lib/dashboard-data"
import { formatDate, formatSalary } from "@/lib/dashboard-format"
import { cn } from "@/lib/utils"

export default async function SeekerSavedJobsPage() {
  const user = await requireSignedInUser()
  const savedJobs = await getSeekerSavedJobs(user.id)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Saved jobs"
        description="Roles you want to revisit before you apply."
      />

      {savedJobs.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <Bookmark className="size-5 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-base font-semibold">No saved jobs yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Open a job from the public board and use Save job to keep it here.
          </p>
          <Link href="/jobs" className={cn(buttonVariants(), "mt-5 gap-1.5")}>
            Browse jobs
            <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <section className="rounded-xl border border-border bg-card p-5">
          <p className="mb-4 text-xs text-muted-foreground">
            {savedJobs.length} saved
            {savedJobs.length === 1 ? " job" : " jobs"}
          </p>
          <ul className="divide-y divide-border">
            {savedJobs.map((job) => (
              <li
                key={String(job._id)}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/jobs/${job.jobId}`}
                    className="truncate text-sm font-medium hover:text-indigo-500"
                  >
                    {job.jobTitle}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {job.companyName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {job.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" />
                        {job.location}
                      </span>
                    ) : null}
                    <span>{formatSalary(job)}</span>
                    <span>Saved {formatDate(job.createdAt)}</span>
                  </div>
                </div>
                <div className="w-full shrink-0 sm:w-36">
                  <SaveJobButton jobId={job.jobId} initiallySaved />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
