import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/auth-guard"

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole(["admin"])

  return children
}
