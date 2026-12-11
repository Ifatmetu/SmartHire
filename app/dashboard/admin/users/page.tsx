import { ShieldCheck, UserRound, Users } from "lucide-react"

import { AdminFilterTabs } from "@/app/components/AdminFilterTabs"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { DashboardStatCard } from "@/app/components/DashboardStatCard"
import { requireDashboardRole } from "@/lib/auth-guard"
import { formatDate } from "@/lib/dashboard-format"
import { getAdminUsers } from "@/lib/dashboard-data"
import { firstSearchParam } from "@/lib/search-params"
import { USER_ROLES, isUserRole } from "@/lib/user-role"
import { cn } from "@/lib/utils"

function RoleIcon({ role }: { role?: string }) {
  if (role === "admin") return <ShieldCheck className="size-3.5" />
  if (role === "recruiter") return <Users className="size-3.5" />
  return <UserRound className="size-3.5" />
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string | string[] }>
}) {
  await requireDashboardRole(["admin"])

  const roleParam = firstSearchParam((await searchParams).role)
  const activeRole = isUserRole(roleParam) ? roleParam : undefined
  const users = await getAdminUsers(activeRole)

  const filters = [
    {
      label: "All users",
      href: "/dashboard/admin/users",
      active: !activeRole,
    },
    ...USER_ROLES.map((role) => ({
      label: `${role}s`,
      href: `/dashboard/admin/users?role=${role}`,
      active: activeRole === role,
    })),
  ]

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Users"
        description="Accounts registered on SmartHire, newest first. Roles are provisioned in MongoDB, not here."
      />

      <AdminFilterTabs filters={filters} />

      {users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Users className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-3 text-base font-medium">No users found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeRole
              ? `There are no ${activeRole} accounts yet.`
              : "Accounts will appear here once someone signs up."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardStatCard
              label="Showing"
              value={users.length}
              hint="Accounts in the current view"
              icon={<Users className="size-4" />}
            />
          </div>

          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] tracking-wide text-muted-foreground uppercase">
                    <th className="px-4 py-3 text-left font-semibold">User</th>
                    <th className="px-4 py-3 text-left font-semibold">Role</th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => (
                    <tr key={String(user._id)}>
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {user.name || "Unnamed user"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.email || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                            user.role === "admin"
                              ? "bg-indigo-500/10 text-indigo-500"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <RoleIcon role={user.role} />
                          {user.role || "unassigned"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="text-xs text-muted-foreground">
            Showing up to 100 accounts. Add a role filter to narrow the list.
          </p>
        </>
      )}
    </div>
  )
}
