import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Building2, MapPin, Users } from "lucide-react"

import { PublicPageHero } from "@/app/components/PublicPageHero"
import {
  getApprovedCompanies,
  getCompanyOpenJobCounts,
  toPublicCompany,
} from "@/lib/dashboard-data"

export const metadata: Metadata = {
  title: "Companies | SmartHire",
  description: "Discover approved companies hiring on SmartHire.",
}

export default async function CompaniesPage() {
  const [companies, counts] = await Promise.all([
    getApprovedCompanies(),
    getCompanyOpenJobCounts(),
  ])

  const serializedCompanies = companies.map(toPublicCompany)

  return (
    <main>
      <PublicPageHero
        eyebrow="Employers"
        title="Companies"
        description="Meet the teams behind the open roles. Every profile below has been reviewed by SmartHire."
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground">
          <Building2 className="size-3.5 text-indigo-500" />
          {serializedCompanies.length} approved
          {serializedCompanies.length === 1 ? " company" : " companies"}
        </div>
      </PublicPageHero>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-12 lg:px-8">
        {serializedCompanies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <Building2 className="mx-auto size-8 text-muted-foreground" />
            <h2 className="mt-3 text-base font-semibold">No companies yet</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Approved company profiles will appear here as employers join
              SmartHire.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {serializedCompanies.map((company) => {
              const openJobs =
                (counts.byId.get(company._id) ?? 0) +
                (counts.legacyByName.get(company.name.trim()) ?? 0)

              return (
                <article
                  key={company._id}
                  className="flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-semibold text-indigo-500">
                      {company.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-base font-semibold">
                        {company.name}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {company.industry}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {company.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {company.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5" />
                      {company.employeeCount} employees
                    </span>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-xs font-medium text-emerald-500">
                      {openJobs} open {openJobs === 1 ? "role" : "roles"}
                    </span>
                    <Link
                      href={`/companies/${company._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-400"
                    >
                      View profile
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
