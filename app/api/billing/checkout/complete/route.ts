import { NextResponse } from "next/server"

import { BackendUnavailableError, callBackend } from "@/lib/api-backend"
import { getApiUser } from "@/lib/api-proxy"
import { isPlanAudience } from "@/lib/plans"

// Stripe redirects here after a successful one-time payment. We verify the
// session with the API before sending the user back to their billing page, so
// the unlock works even if the webhook has not arrived yet.
export async function GET(request: Request) {
  const url = new URL(request.url)
  const sessionId = url.searchParams.get("session_id")?.trim()
  const user = await getApiUser()

  if (!user) {
    const signInUrl = new URL("/Sign-in", url.origin)
    const redirectTo = sessionId
      ? `/api/billing/checkout/complete?${new URLSearchParams({ session_id: sessionId }).toString()}`
      : "/pricing"
    signInUrl.searchParams.set("redirectTo", redirectTo)
    return NextResponse.redirect(signInUrl)
  }

  if (!isPlanAudience(user.role)) {
    return NextResponse.redirect(new URL("/dashboard/admin", url.origin))
  }

  const billingUrl = new URL(`/dashboard/${user.role}/billing`, url.origin)

  if (!sessionId) {
    billingUrl.searchParams.set("checkout", "pending")
    return NextResponse.redirect(billingUrl)
  }

  try {
    const { response } = await callBackend(
      `/billing/checkout/verify?${new URLSearchParams({
        session_id: sessionId,
      }).toString()}`,
      { method: "GET" },
      user
    )

    billingUrl.searchParams.set("checkout", response.ok ? "success" : "pending")
  } catch (error) {
    if (!(error instanceof BackendUnavailableError)) {
      console.error(error)
    }
    billingUrl.searchParams.set("checkout", "pending")
  }

  return NextResponse.redirect(billingUrl)
}
