import Link from "next/link"
import {
  ArrowRight,
  BriefcaseBusiness,
  FileText,
  UserRound,
} from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRole } from "@/lib/auth-guard"
import { getRecruiterApplications } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"
import { cn } from "@/lib/utils"

export default async function RecruiterApplicationsPage() {
  const user = await requireDashboardRole(["recruiter", "admin"])
  const applications = await getRecruiterApplications(user.id)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Applications"
        description="Candidates who applied to your published job posts, newest first."
      />

      {applications.length === 0 ? (
        <section className="rounded-xl border border-border bg-card p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <FileText className="size-5 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-base font-semibold">No applications yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Candidate applications will appear here as soon as someone applies
            to one of your published listings.
          </p>
          <Link
            href="/dashboard/recruiter/jobs"
            className={cn(buttonVariants(), "mt-5 gap-1.5")}
          >
            Manage jobs
            <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <>
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] tracking-wide text-muted-foreground uppercase">
                    <th className="px-4 py-3 text-left font-semibold">
                      Candidate
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">Job</th>
                    <th className="px-4 py-3 text-left font-semibold">CV</th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Applied
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {applications.map((application) => (
                    <tr key={String(application._id)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg border border-border bg-muted/50 p-2">
                            <UserRound className="size-4 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {application.seekerName || "Unnamed candidate"}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {application.seekerEmail || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <BriefcaseBusiness className="size-3.5 shrink-0 text-muted-foreground" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {application.jobTitle}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {application.companyName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {application.resume?.fileName ? (
                          <a
                            href={`/api/applications/${String(application._id)}/resume`}
                            className="inline-flex max-w-40 items-center gap-1.5 text-xs font-medium text-indigo-500 hover:text-indigo-400"
                          >
                            <FileText className="size-3.5 shrink-0" />
                            <span className="truncate">
                              {application.resume.fileName}
                            </span>
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-500 capitalize">
                          {application.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(application.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="text-xs text-muted-foreground">
            Showing up to 100 applications.
          </p>
        </>
      )}
    </div>
  )
}
