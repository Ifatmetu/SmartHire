import { proxyRequest, requireApiUser } from "@/lib/api-proxy"

export async function GET() {
  const result = await requireApiUser()

  if ("error" in result) return result.error

  return proxyRequest({ user: result, path: "/notifications" })
}
