import { BillingOverview } from "@/app/components/BillingOverview"
import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { requireSignedInUser } from "@/lib/auth-guard"
import {
  getBillingSettings,
  getOwnerPayments,
  getSubscription,
} from "@/lib/dashboard-data"

export default async function SeekerBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string | string[] }>
}) {
  const user = await requireSignedInUser()
  const [subscription, payments, settings, resolvedSearchParams] =
    await Promise.all([
      getSubscription(user.id, "seeker"),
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
        description="Manage your seeker plan and review payment history."
      />

      <BillingOverview
        role="seeker"
        subscription={subscription}
        payments={payments}
        settings={settings}
        checkoutStatus={checkoutStatus}
      />
    </div>
  )
}
