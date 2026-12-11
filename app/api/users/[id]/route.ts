import { z } from "zod"

import {
  apiError,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"

const userUpdateSchema = z.object({
  role: z.enum(["seeker", "recruiter"]).optional(),
  suspended: z.boolean().optional(),
})

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "admin") {
    return apiError("Only admins can manage users.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = userUpdateSchema.safeParse(body.value)
  if (!parsed.success) return apiError("Please check the user details.", 400)
  if (!parsed.data.role && parsed.data.suspended === undefined) {
    return apiError("Nothing to update.", 400)
  }

  const { id } = await params

  return proxyRequest({
    user: result,
    path: `/users/${encodeURIComponent(id)}`,
    method: "PATCH",
    body: parsed.data,
    errorMessage: "Could not update the user. Please try again.",
  })
}
