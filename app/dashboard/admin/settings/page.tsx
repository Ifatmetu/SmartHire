import { CreditCard, ShieldCheck } from "lucide-react"

import { AdminBillingSettingsForm } from "@/app/components/AdminBillingSettingsForm"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireDashboardRole } from "@/lib/auth-guard"
import { getBillingSettings } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"
import { FREE_APPLICATION_LIMIT, FREE_JOB_POST_LIMIT } from "@/lib/plans"

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  )
}

export default async function AdminSettingsPage() {
  const user = await requireDashboardRole(["admin"])
  const billingSettings = await getBillingSettings()

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Settings"
        description="Your admin account, billing prices, and the platform access model."
      />

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center gap-2">
          <ShieldCheck className="size-4 text-indigo-500" />
          <h2 className="text-base font-semibold">Admin account</h2>
        </div>
        <Detail label="Name" value={user.name || "Unnamed user"} />
        <Detail label="Email" value={user.email || "—"} />
        <Detail label="Role" value={user.role || "admin"} />
        <Detail
          label="Created"
          value={formatDate(user.createdAt as Date | string | undefined)}
        />
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="size-4 text-indigo-500" />
          <div>
            <h2 className="text-base font-semibold">
              Unlimited upgrade prices
            </h2>
            <p className="text-xs text-muted-foreground">
              Free accounts get {FREE_JOB_POST_LIMIT} job posts or{" "}
              {FREE_APPLICATION_LIMIT} applications. After that, users pay this
              one-time price to unlock unlimited access.
            </p>
          </div>
        </div>
        <AdminBillingSettingsForm initialSettings={billingSettings} />
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Access model</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li>
            Sign-up can only create seeker or recruiter accounts; admin is
            provisioned directly in MongoDB.
          </li>
          <li>
            Role changes are blocked after sign-up; only admins can change
            billing prices, and access to /dashboard/admin is enforced by the
            server layout, not by the sidebar.
          </li>
        </ul>
      </section>
    </div>
  )
}
