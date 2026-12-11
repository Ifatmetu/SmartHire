import Link from "next/link"
import {
  BriefcaseBusiness,
  Building2,
  FileCheck2,
  MapPin,
  PlusCircle,
} from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { DashboardStatCard } from "@/app/components/DashboardStatCard"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRole } from "@/lib/auth-guard"
import { getRecruiterCompanyData } from "@/lib/dashboard-data"
import { cn } from "@/lib/utils"

export default async function RecruiterCompanyPage() {
  const user = await requireDashboardRole(["recruiter", "admin"])
  const { totalJobs, companies } = await getRecruiterCompanyData(user.id)

  const publishedJobs = companies.reduce(
    (total, company) => total + company.publishedJobs,
    0
  )

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Company"
        description="Company details taken from the job posts you have created."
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

      {totalJobs === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Building2 className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-3 text-base font-medium">No company details yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            There is no separate company profile yet. Add a company name to your
            first job post and it will show up here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardStatCard
              label="Company names"
              value={companies.length}
              icon={<Building2 className="size-4" />}
            />
            <DashboardStatCard
              label="Job posts"
              value={totalJobs}
              icon={<BriefcaseBusiness className="size-4" />}
            />
            <DashboardStatCard
              label="Published"
              value={publishedJobs}
              icon={<FileCheck2 className="size-4" />}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {companies.map((company) => (
              <section
                key={company.name}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-border bg-muted/50 p-2">
                    <Building2 className="size-4 text-indigo-500" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">
                      {company.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {company.totalJobs} job post
                      {company.totalJobs === 1 ? "" : "s"} ·{" "}
                      {company.publishedJobs} published
                    </p>
                  </div>
                </div>

                {company.locations.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {company.locations.map((location) => (
                      <span
                        key={location}
                        className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        <MapPin className="size-3" />
                        {location}
                      </span>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            A company is created implicitly from the company name on your job
            posts; there is no separate company profile to edit yet.
          </p>
        </>
      )}
    </div>
  )
}
