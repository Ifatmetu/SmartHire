import { z } from "zod"

import {
  apiError,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"
import { getPlan, isPlanAudience, resolvePlanKey } from "@/lib/plans"

const checkoutSchema = z.object({
  planId: z.string().trim().min(1, "Choose a plan."),
})

export async function POST(request: Request) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (!isPlanAudience(result.role)) {
    return apiError("Billing is not available to admins.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = checkoutSchema.safeParse(body.value)
  if (!parsed.success) return apiError("Choose a valid plan.", 400)

  const plan = getPlan(result.role, parsed.data.planId)
  if (!plan || plan.hidden) {
    return apiError("This plan is not available for your account type.", 400)
  }

  if (!plan.unlimited) {
    return apiError(
      "The Free plan is the default and does not require checkout.",
      400
    )
  }

  const planKey = resolvePlanKey(result.role, parsed.data.planId)
  if (!planKey) {
    return apiError("Plan not found for your account type.", 400)
  }

  return proxyRequest({
    user: result,
    path: "/billing/checkout",
    method: "POST",
    body: { planId: planKey },
    errorMessage: "Could not start checkout. Please try again.",
  })
}
