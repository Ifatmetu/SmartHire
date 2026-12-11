import { BillingOverview } from "@/app/components/BillingOverview"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireDashboardRole } from "@/lib/auth-guard"
import {
  getBillingSettings,
  getOwnerPayments,
  getSubscription,
} from "@/lib/dashboard-data"

export default async function RecruiterBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string | string[] }>
}) {
  const user = await requireDashboardRole(["recruiter"])
  const [subscription, payments, settings, resolvedSearchParams] =
    await Promise.all([
      getSubscription(user.id, "recruiter"),
      getOwnerPayments(user.id),
      getBillingSettings(),
      searchParams,
    ])
  const checkoutStatus =
    typeof resolvedSearchParams.checkout === "string"
      ? resolvedSearchParams.checkout
      : undefined

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Billing"
        description="Manage your recruiter plan and review payment history."
      />

      <BillingOverview
        role="recruiter"
        subscription={subscription}
        payments={payments}
        settings={settings}
        checkoutStatus={checkoutStatus}
      />
    </div>
  )
}
