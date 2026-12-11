import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, MapPin } from "lucide-react"

import type { SerializableDashboardJob } from "@/lib/dashboard-data"
import { formatDate, formatSalary } from "@/lib/dashboard-format"

export function PublicJobCard({
  job,
  footer,
}: {
  job: SerializableDashboardJob
  footer?: ReactNode
}) {
  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-card transition hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5">
      <Link
        href={`/jobs/${job._id}`}
        className="flex flex-1 flex-col p-5"
        aria-label={`View details for ${job.title}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
            <BriefcaseBusiness className="size-5" />
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 opacity-0 transition group-hover:opacity-100">
            View details
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>

        <h2 className="mt-4 font-semibold transition group-hover:text-indigo-500">
          {job.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{job.companyName}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1">
            <MapPin className="size-3" />
            {job.location}
            {job.isRemote ? " · Remote" : ""}
          </span>
          <span className="rounded-full border border-border px-2.5 py-1">
            {job.jobType}
          </span>
          {job.experienceLevel ? (
            <span className="rounded-full border border-border px-2.5 py-1">
              {job.experienceLevel}
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
          <span className="font-medium text-foreground">
            {formatSalary(job)}
          </span>
          <span className="text-muted-foreground">
            {formatDate(job.createdAt)}
          </span>
        </div>
      </Link>

      {footer ? (
        <div className="border-t border-border px-5 py-4">{footer}</div>
      ) : null}
    </article>
  )
}
