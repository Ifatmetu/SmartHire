import { BriefcaseBusiness } from "lucide-react"

import { AdminFilterTabs } from "@/app/components/AdminFilterTabs"
import { DashboardJobList } from "@/app/components/DashboardJobList"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireDashboardRole } from "@/lib/auth-guard"
import type { JobStatus } from "@/lib/dashboard-data"
import { getAdminJobs } from "@/lib/dashboard-data"
import { firstSearchParam } from "@/lib/search-params"

const statuses = ["published", "draft"] as const

function isJobStatus(value: string | undefined): value is JobStatus {
  return statuses.some((status) => status === value)
}

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>
}) {
  await requireDashboardRole(["admin"])

  const statusParam = firstSearchParam((await searchParams).status)
  const activeStatus = isJobStatus(statusParam) ? statusParam : undefined
  const jobs = await getAdminJobs(activeStatus)

  const filters = [
    { label: "All jobs", href: "/dashboard/admin/jobs", active: !activeStatus },
    ...statuses.map((status) => ({
      label: status,
      href: `/dashboard/admin/jobs?status=${status}`,
      active: activeStatus === status,
    })),
  ]

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Jobs"
        description="Every job listing on the platform, including drafts, newest first."
      />

      <AdminFilterTabs filters={filters} />

      <section className="rounded-xl border border-border bg-card p-5">
        <DashboardJobList
          jobs={jobs}
          showRecruiter
          emptyMessage={
            activeStatus
              ? `No ${activeStatus} jobs found.`
              : "No jobs have been posted yet."
          }
        />
      </section>

      {jobs.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Showing up to 100 listings. Add a status filter to narrow the list.
        </p>
      ) : null}

      {jobs.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <BriefcaseBusiness className="size-3.5" />
          Listings are created by recruiters at /dashboard/recruiter/jobs/new.
        </div>
      ) : null}
    </div>
  )
}
