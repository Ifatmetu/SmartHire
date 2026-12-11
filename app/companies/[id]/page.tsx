import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react"

import { JobCardGrid } from "@/app/components/JobCardGrid"
import { PublicPageHero } from "@/app/components/PublicPageHero"
import { getOptionalSessionUser } from "@/lib/optional-session"
import {
  getApprovedCompanyById,
  getPublishedJobsByCompany,
  getSeekerApplications,
  toPublicCompany,
  toSerializableJob,
} from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"

export const metadata: Metadata = {
  title: "Company profile | SmartHire",
  description: "Learn about an approved employer on SmartHire.",
}

export default async function CompanyProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const company = await getApprovedCompanyById(id)

  if (!company) {
    notFound()
  }

  const user = await getOptionalSessionUser()
  const [jobs, applications] = await Promise.all([
    getPublishedJobsByCompany(id, company.name),
    user?.role === "seeker"
      ? getSeekerApplications(user.id)
      : Promise.resolve([]),
  ])

  const profile = toPublicCompany(company)
  const serializedJobs = jobs.map(toSerializableJob)

  return (
    <main>
      <PublicPageHero
        eyebrow="Company profile"
        title={profile.name}
        description={profile.industry}
        backHref="/companies"
        backLabel="Back to companies"
      >
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5">
            <MapPin className="size-3.5" />
            {profile.location}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5">
            <Users className="size-3.5" />
            {profile.employeeCount} employees
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5">
            <CalendarDays className="size-3.5" />
            Joined {formatDate(profile.createdAt)}
          </span>
        </div>
      </PublicPageHero>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <article className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-base font-semibold text-indigo-500">
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-semibold">
                    About {profile.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Verified employer
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                {profile.description}
              </p>
            </article>

            <article className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold">
                Open roles ({serializedJobs.length})
              </h2>
              <div className="mt-4">
                <JobCardGrid
                  jobs={serializedJobs}
                  emptyMessage="This company has no published roles right now."
                  appliedJobIds={
                    user?.role === "seeker"
                      ? applications.map((application) => application.jobId)
                      : undefined
                  }
                />
              </div>
            </article>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-sm font-semibold">Company details</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Industry</dt>
                  <dd className="mt-0.5 font-medium">{profile.industry}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="mt-0.5 font-medium">{profile.location}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Team size</dt>
                  <dd className="mt-0.5 font-medium">
                    {profile.employeeCount} employees
                  </dd>
                </div>
                {profile.website ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">Website</dt>
                    <dd className="mt-0.5">
                      <Link
                        href={profile.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-500 hover:text-indigo-400"
                      >
                        Visit website
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-6">
              <Building2 className="size-5 text-indigo-500" />
              <p className="mt-3 text-sm font-medium">Hiring on SmartHire</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                This profile is shown only after admin approval, so you can
                apply with confidence.
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-400"
              >
                Browse all jobs
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
