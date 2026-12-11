import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { isUserRole, type UserRole } from "@/lib/user-role"

export async function requireSignedInUser(redirectTo?: string) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect(
      redirectTo
        ? `/Sign-in?redirectTo=${encodeURIComponent(redirectTo)}`
        : "/Sign-in"
    )
  }

  return session.user
}

export async function requireDashboardRole(allowedRoles: readonly UserRole[]) {
  const user = await requireSignedInUser()

  if (!isUserRole(user.role) || !allowedRoles.includes(user.role)) {
    redirect(isUserRole(user.role) ? `/dashboard/${user.role}` : "/")
  }

  return user
}
