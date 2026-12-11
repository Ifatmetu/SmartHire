import { z } from "zod"

import {
  apiError,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"

const savedJobSchema = z.object({
  jobId: z.string().trim().min(1, "A job is required."),
})

export async function GET() {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "seeker") {
    return apiError("Only job seekers can save jobs.", 403)
  }

  return proxyRequest({ user: result, path: "/saved-jobs" })
}

export async function POST(request: Request) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "seeker") {
    return apiError("Only job seekers can save jobs.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = savedJobSchema.safeParse(body.value)
  if (!parsed.success) return apiError("A valid job is required.", 400)

  return proxyRequest({
    user: result,
    path: "/saved-jobs",
    method: "POST",
    body: parsed.data,
    errorMessage: "Could not save the job. Please try again.",
  })
}
