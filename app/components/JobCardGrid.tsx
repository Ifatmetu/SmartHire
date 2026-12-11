import { ApplyButton } from "@/app/components/ApplyButton"
import { PublicJobCard } from "@/app/components/PublicJobCard"
import type { SerializableDashboardJob } from "@/lib/dashboard-data"

export function JobCardGrid({
  jobs,
  emptyMessage,
  appliedJobIds,
}: {
  jobs: SerializableDashboardJob[]
  emptyMessage: string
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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => {
        const jobId = String(job._id)

        return (
          <PublicJobCard
            key={jobId}
            job={job}
            footer={
              appliedJobIds ? (
                <ApplyButton
                  jobId={jobId}
                  initiallyApplied={appliedJobIds.includes(jobId)}
                />
              ) : null
            }
          />
        )
      })}
    </div>
  )
}
