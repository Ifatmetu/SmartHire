import { z } from "zod"

import {
  apiError,
  proxyPublicRequest,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"

const billingSettingsSchema = z.object({
  seekerPriceCents: z.number().int().min(0).max(100_000_000),
  recruiterPriceCents: z.number().int().min(0).max(100_000_000),
})

export async function GET() {
  return proxyPublicRequest({
    path: "/billing/settings",
    errorMessage: "Could not load billing prices.",
  })
}

export async function PATCH(request: Request) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "admin") {
    return apiError("Only admins can change billing prices.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = billingSettingsSchema.safeParse(body.value)
  if (!parsed.success) {
    return apiError("Enter valid prices in cents.", 400)
  }

  return proxyRequest({
    user: result,
    path: "/billing/settings",
    method: "PATCH",
    body: parsed.data,
    errorMessage: "Could not save billing prices.",
  })
}
