import { Building2 } from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireDashboardRole } from "@/lib/auth-guard"
import { getAdminCompanies } from "@/lib/dashboard-data"

export default async function AdminCompaniesPage() {
  await requireDashboardRole(["admin"])

  const companies = await getAdminCompanies()

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Companies"
        description="Company names collected from recruiter job listings."
      />

      {companies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Building2 className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-3 text-base font-medium">No companies yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Companies appear here once a recruiter posts a job with a company
            name.
          </p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3 text-left font-semibold">Company</th>
                  <th className="px-4 py-3 text-right font-semibold">Jobs</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Published
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Recruiters
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {companies.map((company) => (
                  <tr key={company.name}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg border border-border bg-muted/50 p-2">
                          <Building2 className="size-4 text-muted-foreground" />
                        </div>
                        <span className="font-medium">{company.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {company.totalJobs}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {company.publishedJobs}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {company.recruiters}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
