import { SeekerJobBrowser } from "@/app/components/SeekerJobBrowser"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireSignedInUser } from "@/lib/auth-guard"
import {
  getPublishedJobs,
  getSeekerApplications,
  toSerializableJob,
} from "@/lib/dashboard-data"

export default async function SeekerJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const user = await requireSignedInUser()
  const params = await searchParams
  const query = Array.isArray(params.q) ? params.q[0] : params.q
  const [jobs, applications] = await Promise.all([
    getPublishedJobs(),
    getSeekerApplications(user.id),
  ])

  const serializedJobs = jobs.map(toSerializableJob)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Browse jobs"
        description="Explore open roles published by employers on SmartHire."
      />

      <section className="rounded-xl border border-border bg-card p-5">
        <SeekerJobBrowser
          jobs={serializedJobs}
          appliedJobIds={applications.map((application) => application.jobId)}
          initialQuery={query}
        />
      </section>
    </div>
  )
}
