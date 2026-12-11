import { CalendarDays, Mail, ShieldCheck, UserRound } from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireSignedInUser } from "@/lib/auth-guard"
import { formatDate } from "@/lib/dashboard-format"

export default async function SeekerSettingsPage() {
  const user = await requireSignedInUser()
  const displayName = user.name?.trim() || user.email || "User"

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <DashboardPageHeader
        title="Settings"
        description="Your job seeker account details."
      />

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-base font-semibold text-white"
          >
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{displayName}</h2>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {user.email || "No email on file"}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase">
              <UserRound className="size-3.5" />
              Name
            </dt>
            <dd className="truncate text-sm font-medium">{user.name || "—"}</dd>
          </div>
          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase">
              <ShieldCheck className="size-3.5" />
              Role
            </dt>
            <dd className="text-sm font-medium capitalize">
              {user.role || "seeker"}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase">
              <CalendarDays className="size-3.5" />
              Member since
            </dt>
            <dd className="text-sm font-medium">
              {formatDate(user.createdAt)}
            </dd>
          </div>
        </dl>

        <p className="mt-6 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          Account details come from your sign-in provider and can&apos;t be
          edited here yet.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
            <Mail className="size-5 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Contact email</h2>
            <p className="text-xs text-muted-foreground">
              Used to identify your account
            </p>
          </div>
        </div>
        <p className="mt-4 truncate text-sm font-medium">{user.email || "—"}</p>
      </section>
    </div>
  )
}
