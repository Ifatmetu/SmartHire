import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/auth-guard"

export default async function SeekerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole(["seeker"])

  return children
}
