import { BriefcaseBusiness, MapPin } from "lucide-react"

import { ApplyButton } from "@/app/components/ApplyButton"
import type { DashboardJob } from "@/lib/dashboard-data"
import { formatDate, formatSalary } from "@/lib/dashboard-format"
import { cn } from "@/lib/utils"

export function DashboardJobList({
  jobs,
  emptyMessage,
  showRecruiter = false,
  appliedJobIds,
}: {
  jobs: DashboardJob[]
  emptyMessage: string
  showRecruiter?: boolean
  appliedJobIds?: string[]
}) {
  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {jobs.map((job) => (
        <li
          key={String(job._id)}
          className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg border border-border bg-muted/50 p-2">
              <BriefcaseBusiness className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{job.title}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {job.companyName} · {job.category}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" />
                  {job.location}
                  {job.isRemote ? " (Remote)" : ""}
                </span>
                {showRecruiter && job.recruiterName ? (
                  <span>{job.recruiterName}</span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-border px-2 py-1">
              {job.jobType}
            </span>
            <span className="rounded-full border border-border px-2 py-1">
              {formatSalary(job)}
            </span>
            {job.status ? (
              <span
                className={cn(
                  "rounded-full px-2 py-1",
                  job.status === "published"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-amber-500/10 text-amber-500"
                )}
              >
                {job.status === "published" ? "Active" : "Draft"}
              </span>
            ) : null}
            {appliedJobIds ? (
              <ApplyButton
                jobId={String(job._id)}
                initiallyApplied={appliedJobIds.includes(String(job._id))}
              />
            ) : null}
            <span>{formatDate(job.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
