import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react"

import { ApplyButton } from "@/app/components/ApplyButton"
import { JobCardGrid } from "@/app/components/JobCardGrid"
import { PublicPageHero } from "@/app/components/PublicPageHero"
import { SaveJobButton } from "@/app/components/SaveJobButton"
import { buttonVariants } from "@/components/ui/button"
import { requireSignedInUser } from "@/lib/auth-guard"
import {
  getApprovedCompanyById,
  getPublishedJobById,
  getPublishedJobsByCompany,
  getSeekerApplications,
  getSeekerSavedJobs,
  toSerializableJob,
} from "@/lib/dashboard-data"
import { formatDate, formatSalary } from "@/lib/dashboard-format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Job details | SmartHire",
  description: "Review a role and apply through SmartHire.",
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>
}) {
  const { jobId } = await params
  const user = await requireSignedInUser(`/jobs/${jobId}`)
  const job = await getPublishedJobById(jobId)

  if (!job) {
    notFound()
  }

  const [company, applications, savedJobs, companyJobs] = await Promise.all([
    job.companyId
      ? getApprovedCompanyById(job.companyId)
      : Promise.resolve(null),
    user?.role === "seeker"
      ? getSeekerApplications(user.id)
      : Promise.resolve([]),
    user?.role === "seeker" ? getSeekerSavedJobs(user.id) : Promise.resolve([]),
    job.companyId
      ? getPublishedJobsByCompany(job.companyId, job.companyName)
      : Promise.resolve([]),
  ])

  const id = String(job._id)
  const applied = applications.some((application) => application.jobId === id)
  const saved = savedJobs.some((item) => item.jobId === id)
  const relatedJobs = companyJobs
    .filter((item) => String(item._id) !== id)
    .slice(0, 4)
    .map(toSerializableJob)

  return (
    <main>
      <PublicPageHero
        eyebrow={job.category}
        title={job.title}
        description={`${job.companyName} · ${job.location}${job.isRemote ? " · Remote" : ""}`}
        backHref="/jobs"
        backLabel="Back to all jobs"
      >
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs">
            {job.jobType}
          </span>
          {job.experienceLevel ? (
            <span className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs">
              {job.experienceLevel}
            </span>
          ) : null}
          <span className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs">
            Posted {formatDate(job.createdAt)}
          </span>
        </div>
      </PublicPageHero>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
        <div className="min-w-0 space-y-6">
          <article className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">About the role</h2>
            <p className="mt-4 text-sm leading-7 whitespace-pre-line text-muted-foreground">
              {job.responsibilities?.trim() ||
                "The employer has not added a detailed description for this role."}
            </p>
          </article>

          {job.qualifications?.trim() ? (
            <article className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold">
                What we&apos;re looking for
              </h2>
              <p className="mt-4 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                {job.qualifications}
              </p>
            </article>
          ) : null}

          {job.skills && job.skills.length > 0 ? (
            <article className="rounded-xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Sparkles className="size-4 text-indigo-500" />
                Skills
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </article>
          ) : null}

          {job.benefits?.trim() ? (
            <article className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold">Benefits</h2>
              <p className="mt-4 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                {job.benefits}
              </p>
            </article>
          ) : null}
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Compensation
            </p>
            <p className="mt-2 text-xl font-semibold">{formatSalary(job)}</p>

            <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="font-medium">
                    {job.location}
                    {job.isRemote ? " (Remote)" : ""}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">Job type</dt>
                  <dd className="font-medium">{job.jobType}</dd>
                </div>
              </div>
              {job.vacancies ? (
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <dt className="text-xs text-muted-foreground">Vacancies</dt>
                    <dd className="font-medium">{job.vacancies}</dd>
                  </div>
                </div>
              ) : null}
              {job.deadline ? (
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <dt className="text-xs text-muted-foreground">Deadline</dt>
                    <dd className="font-medium">{formatDate(job.deadline)}</dd>
                  </div>
                </div>
              ) : null}
              {job.createdAt ? (
                <div className="flex items-start gap-2.5">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <dt className="text-xs text-muted-foreground">Posted</dt>
                    <dd className="font-medium">{formatDate(job.createdAt)}</dd>
                  </div>
                </div>
              ) : null}
            </dl>

            <div className="mt-6 border-t border-border pt-5">
              {user?.role === "seeker" ? (
                <div className="space-y-2">
                  <ApplyButton jobId={id} initiallyApplied={applied} />
                  <SaveJobButton jobId={id} initiallySaved={saved} />
                  <p className="text-xs text-muted-foreground">
                    A PDF, DOC, or DOCX CV or resume is required when you apply.
                  </p>
                </div>
              ) : user ? (
                <p className="rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                  Switch to a seeker account to apply for this role.
                </p>
              ) : (
                <Link
                  href="/Sign-in"
                  className={cn(buttonVariants(), "w-full")}
                >
                  Sign in to apply
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <Building2 className="size-5 text-indigo-500" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {job.companyName}
                </p>
                <p className="text-xs text-muted-foreground">{job.category}</p>
              </div>
            </div>
            {company ? (
              <Link
                href={`/companies/${company._id}`}
                className="mt-4 inline-flex text-xs font-medium text-indigo-500 hover:text-indigo-400"
              >
                View company profile
              </Link>
            ) : (
              <p className="mt-4 text-xs text-muted-foreground">
                This employer has not created a company profile yet.
              </p>
            )}
          </div>
        </aside>
      </section>

      {relatedJobs.length > 0 ? (
        <section className="border-t border-border/60 bg-muted/20 py-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <h2 className="text-xl font-semibold">
              More from {job.companyName}
            </h2>
            <div className="mt-5">
              <JobCardGrid
                jobs={relatedJobs}
                emptyMessage="No other open roles from this company."
                appliedJobIds={
                  user?.role === "seeker"
                    ? applications.map((application) => application.jobId)
                    : undefined
                }
              />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  )
}
