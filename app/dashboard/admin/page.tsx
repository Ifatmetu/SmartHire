import Link from "next/link"
import {
  BriefcaseBusiness,
  FileCheck2,
  FileText,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react"

import { DashboardJobList } from "@/app/components/DashboardJobList"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { DashboardStatCard } from "@/app/components/DashboardStatCard"
import { requireSignedInUser } from "@/lib/auth-guard"
import { getAdminDashboardData } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"

export default async function AdminDashboardPage() {
  const user = await requireSignedInUser()
  const {
    users: userStats,
    jobs: jobStats,
    recentUsers,
    recentJobs,
  } = await getAdminDashboardData()

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Admin overview"
        description={`Signed in as ${user.email || user.name || "admin"}. Platform-wide counts and recent activity.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Total users"
          value={userStats.total}
          icon={<Users className="size-4" />}
        />
        <DashboardStatCard
          label="Seekers"
          value={userStats.seekers}
          icon={<UserRound className="size-4" />}
        />
        <DashboardStatCard
          label="Recruiters"
          value={userStats.recruiters}
          icon={<BriefcaseBusiness className="size-4" />}
        />
        <DashboardStatCard
          label="Admins"
          value={userStats.admins}
          icon={<ShieldCheck className="size-4" />}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardStatCard
          label="Total jobs"
          value={jobStats.total}
          icon={<BriefcaseBusiness className="size-4" />}
        />
        <DashboardStatCard
          label="Published"
          value={jobStats.published}
          icon={<FileCheck2 className="size-4" />}
        />
        <DashboardStatCard
          label="Drafts"
          value={jobStats.drafts}
          icon={<FileText className="size-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Recent users</h2>
              <p className="text-xs text-muted-foreground">
                Newest accounts on the platform
              </p>
            </div>
            <Link
              href="/dashboard/admin/users"
              className="text-xs font-medium text-indigo-500 hover:underline"
            >
              View all
            </Link>
          </div>

          {recentUsers.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No users yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentUsers.map((recentUser) => (
                <li
                  key={String(recentUser._id)}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {recentUser.name || "Unnamed user"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {recentUser.email || "—"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="rounded-full border border-border px-2 py-1 text-xs capitalize">
                      {recentUser.role || "unassigned"}
                    </span>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDate(recentUser.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Recent jobs</h2>
              <p className="text-xs text-muted-foreground">
                Newest listings across the platform
              </p>
            </div>
            <Link
              href="/dashboard/admin/jobs"
              className="text-xs font-medium text-indigo-500 hover:underline"
            >
              View all
            </Link>
          </div>
          <DashboardJobList
            jobs={recentJobs}
            showRecruiter
            emptyMessage="No jobs have been posted yet."
          />
        </section>
      </div>
    </div>
  )
}
