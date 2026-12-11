import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { BackendUnavailableError, callBackend } from "@/lib/api-backend"
import { apiError, proxyRequest, requireApiUser } from "@/lib/api-proxy"
import { auth } from "@/lib/auth"
import { jobSchema } from "@/lib/job-schema"

const ALLOWED_ROLES = new Set(["recruiter", "admin"])

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return NextResponse.json(
      { error: "You must be signed in to update a job." },
      { status: 401 }
    )
  }

  if (!session.user.role || !ALLOWED_ROLES.has(session.user.role)) {
    return NextResponse.json(
      { error: "Only recruiters can update jobs." },
      { status: 403 }
    )
  }

  const { id } = await params

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The request body must be valid JSON." },
      { status: 400 }
    )
  }

  const parsed = jobSchema.safeParse(payload)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the job details.", issues: parsed.error.issues },
      { status: 400 }
    )
  }

  try {
    const { response, data } = await callBackend(
      `/jobs/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      },
      {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }
    )

    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    if (error instanceof BackendUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }

    console.error("Failed to update job", error)

    return NextResponse.json(
      { error: "Could not update the job. Please try again." },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "recruiter" && result.role !== "admin") {
    return apiError("Only recruiters can delete jobs.", 403)
  }

  const { id } = await params

  return proxyRequest({
    user: result,
    path: `/jobs/${encodeURIComponent(id)}`,
    method: "DELETE",
    errorMessage: "Could not delete the job. Please try again.",
  })
}
