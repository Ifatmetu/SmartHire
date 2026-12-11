import { apiError, proxyRequest, requireApiUser } from "@/lib/api-proxy"

export async function GET() {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role === "admin") {
    return apiError("Billing is not available to admins.", 403)
  }

  return proxyRequest({ user: result, path: "/billing/me" })
}
