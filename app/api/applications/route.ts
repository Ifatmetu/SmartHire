import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { z } from "zod"

import { BackendUnavailableError, callBackend } from "@/lib/api-backend"
import { auth } from "@/lib/auth"

const MAX_RESUME_BYTES = 5 * 1024 * 1024

const resumeSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().max(120).default(""),
  size: z.number().int().positive().max(MAX_RESUME_BYTES),
  data: z.string().min(1).max(8_000_000),
})

const applicationSchema = z.object({
  jobId: z.string().trim().min(1, "A job is required."),
  resume: resumeSchema,
})

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return NextResponse.json(
      { error: "You must be signed in to apply." },
      { status: 401 }
    )
  }

  if (session.user.role !== "seeker") {
    return NextResponse.json(
      { error: "Only job seekers can apply to jobs." },
      { status: 403 }
    )
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The request body must be valid JSON." },
      { status: 400 }
    )
  }

  const parsed = applicationSchema.safeParse(payload)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid job and CV or resume are required." },
      { status: 400 }
    )
  }

  try {
    const { response, data } = await callBackend(
      "/applications",
      {
        method: "POST",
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

    console.error("Failed to apply for job", error)

    return NextResponse.json(
      { error: "Could not submit your application. Please try again." },
      { status: 500 }
    )
  }
}
