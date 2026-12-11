import { companySchema } from "@/lib/company-schema"
import {
  apiError,
  proxyRequest,
  readJsonBody,
  requireApiUser,
} from "@/lib/api-proxy"

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "recruiter" && result.role !== "admin") {
    return apiError("Only recruiters can edit companies.", 403)
  }

  const body = await readJsonBody(request)
  if ("error" in body) return body.error

  const parsed = companySchema.partial().safeParse(body.value)
  if (!parsed.success) {
    return apiError("Please check the company details.", 400)
  }

  const { id } = await params

  return proxyRequest({
    user: result,
    path: `/companies/${encodeURIComponent(id)}`,
    method: "PATCH",
    body: parsed.data,
    errorMessage: "Could not update the company. Please try again.",
  })
}
