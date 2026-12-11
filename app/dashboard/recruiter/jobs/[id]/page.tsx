import { ObjectId } from "mongodb"
import { notFound } from "next/navigation"

import { JobForm } from "@/app/components/JobForm"
import { requireDashboardRole } from "@/lib/auth-guard"
import { jobToFormState, type EditableJob } from "@/lib/job-form"
import { db } from "@/lib/mongodb"

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireDashboardRole(["recruiter", "admin"])
  const { id } = await params

  if (!ObjectId.isValid(id)) notFound()

  const job = await db
    .collection<EditableJob & { recruiterId?: string }>("jobs")
    .findOne({ _id: new ObjectId(id) })

  if (!job || (user.role !== "admin" && job.recruiterId !== user.id)) {
    notFound()
  }

  return <JobForm mode="edit" jobId={id} initial={jobToFormState(job)} />
}
