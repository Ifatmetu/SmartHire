import Link from "next/link"
import {
  BriefcaseBusiness,
  FileCheck2,
  FileText,
  PlusCircle,
} from "lucide-react"

import { DashboardJobList } from "@/app/components/DashboardJobList"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { DashboardStatCard } from "@/app/components/DashboardStatCard"
import { buttonVariants } from "@/components/ui/button"
import { requireSignedInUser } from "@/lib/auth-guard"
import {
  countRecruiterApplications,
  getRecruiterDashboardData,
} from "@/lib/dashboard-data"
import { cn } from "@/lib/utils"

export default async function RecruiterDashboardPage() {
  const user = await requireSignedInUser()
  const [{ total, published, drafts, recent }, applicantCount] =
    await Promise.all([
      getRecruiterDashboardData(user.id),
      countRecruiterApplications(user.id),
    ])

  const firstName = user.name?.trim().split(/\s+/)[0] || "there"

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description="Manage your job posts and see how your listings are doing."
        action={
          <Link
            href="/dashboard/recruiter/jobs/new"
            className={cn(buttonVariants(), "gap-1.5")}
          >
            <PlusCircle className="size-4" />
            Post a job
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="My job posts"
          value={total}
          hint="All listings you created"
          icon={<BriefcaseBusiness className="size-4" />}
        />
        <DashboardStatCard
          label="Published"
          value={published}
          hint="Visible to job seekers"
          icon={<FileCheck2 className="size-4" />}
        />
        <DashboardStatCard
          label="Drafts"
          value={drafts}
          hint="Not published yet"
          icon={<FileText className="size-4" />}
        />
        <DashboardStatCard
          label="Applicants"
          value={applicantCount}
          hint="Applications to your job posts"
          icon={<FileText className="size-4" />}
        />
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Recent job posts</h2>
            <p className="text-xs text-muted-foreground">
              Your five most recent listings
            </p>
          </div>
          <Link
            href="/dashboard/recruiter/jobs"
            className="text-xs font-medium text-indigo-500 hover:underline"
          >
            Manage jobs
          </Link>
        </div>
        <DashboardJobList
          jobs={recent}
          emptyMessage="You haven't posted any jobs yet. Create your first listing to get started."
        />
      </section>
    </div>
  )
}
