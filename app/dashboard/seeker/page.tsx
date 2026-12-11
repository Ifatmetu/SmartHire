import Link from "next/link"
import { ArrowRight, Bookmark, BriefcaseBusiness, FileText } from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { DashboardStatCard } from "@/app/components/DashboardStatCard"
import { JobCardGrid } from "@/app/components/JobCardGrid"
import { buttonVariants } from "@/components/ui/button"
import { requireSignedInUser } from "@/lib/auth-guard"
import {
  countSeekerApplications,
  countSeekerSavedJobs,
  getSeekerDashboardData,
  toSerializableJob,
} from "@/lib/dashboard-data"
import { cn } from "@/lib/utils"

export default async function SeekerDashboardPage() {
  const user = await requireSignedInUser()
  const [{ published, recent }, applicationCount, savedCount] =
    await Promise.all([
      getSeekerDashboardData(),
      countSeekerApplications(user.id),
      countSeekerSavedJobs(user.id),
    ])

  const recentJobs = recent.map(toSerializableJob)
  const firstName = user.name?.trim().split(/\s+/)[0] || "there"

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description="Explore open roles and keep track of your job search."
        action={
          <Link
            href="/dashboard/seeker/jobs"
            className={cn(buttonVariants(), "gap-1.5")}
          >
            Browse jobs
            <ArrowRight className="size-4" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardStatCard
          label="Open roles"
          value={published}
          hint="Published across SmartHire"
          icon={<BriefcaseBusiness className="size-4" />}
        />
        <DashboardStatCard
          label="Applications"
          value={applicationCount}
          hint="Jobs you have applied to"
          icon={<FileText className="size-4" />}
        />
        <DashboardStatCard
          label="Saved jobs"
          value={savedCount}
          hint="Jobs you saved for later"
          icon={<Bookmark className="size-4" />}
        />
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Latest open roles</h2>
            <p className="text-xs text-muted-foreground">
              Newest published listings
            </p>
          </div>
          <Link
            href="/dashboard/seeker/jobs"
            className="text-xs font-medium text-indigo-500 hover:underline"
          >
            View all
          </Link>
        </div>
        <JobCardGrid
          jobs={recentJobs}
          emptyMessage="No published jobs yet. Check back soon."
        />
      </section>
    </div>
  )
}
