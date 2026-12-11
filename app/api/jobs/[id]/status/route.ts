import { z } from "zod"

import {
  apiError,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"

const statusSchema = z.object({
  status: z.enum(["draft", "published", "closed"]),
})

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "recruiter" && result.role !== "admin") {
    return apiError("Only recruiters can manage jobs.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = statusSchema.safeParse(body.value)
  if (!parsed.success) return apiError("Invalid job status.", 400)

  const { id } = await params

  return proxyRequest({
    user: result,
    path: `/jobs/${encodeURIComponent(id)}/status`,
    method: "PATCH",
    body: parsed.data,
    errorMessage: "Could not update the job status. Please try again.",
  })
}
