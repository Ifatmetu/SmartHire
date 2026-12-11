import type { NextRequest } from "next/server"

import {
  apiError,
  getApiUser,
  proxyPublicRequest,
  proxyRequest,
} from "@/lib/api-proxy"

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const mine = params.get("mine") === "true"
  const status = params.get("status")
  const user = await getApiUser()
  const query: Record<string, string> = {}

  if (status) query.status = status

  if (mine || (status && user?.role === "admin")) {
    if (!user) return apiError("You must be signed in.", 401)
    if (mine) query.mine = "true"

    return proxyRequest({ user, path: "/companies", query })
  }

  return proxyPublicRequest({ path: "/companies", query })
}
