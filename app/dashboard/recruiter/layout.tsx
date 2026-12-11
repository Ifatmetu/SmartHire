import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/auth-guard"

export default async function RecruiterDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole(["recruiter", "admin"])

  return children
}
