import Link from "next/link"
import { Receipt, Wallet } from "lucide-react"

import { DashboardPageHeader } from "@/app/components/DashboardPageHeader"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRole } from "@/lib/auth-guard"
import { getAllPayments, type PaymentRecord } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"
import { PLANS } from "@/lib/plans"
import { cn } from "@/lib/utils"

function planName(payment: PaymentRecord) {
  return PLANS[payment.ownerRole][payment.planId]?.name ?? payment.planId
}

function formatAmount(payment: PaymentRecord) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (payment.currency || "usd").toUpperCase(),
    maximumFractionDigits: 2,
  }).format(payment.amountCents / 100)
}

export default async function AdminPaymentsPage() {
  await requireDashboardRole(["admin"])
  const payments = await getAllPayments()
  const paidUsdTotal = payments
    .filter((payment) => payment.status === "paid")
    .filter((payment) => (payment.currency || "usd").toLowerCase() === "usd")
    .reduce((total, payment) => total + payment.amountCents, 0)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Payments"
        description="One-time unlimited upgrades paid through Stripe."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">Payments</p>
          <p className="mt-2 text-3xl font-bold">{payments.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">
            Collected (USD)
          </p>
          <p className="mt-2 text-3xl font-bold">
            ${(paidUsdTotal / 100).toFixed(2)}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
            <Receipt className="size-5 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Payment history</h2>
            <p className="text-xs text-muted-foreground">
              Newest first, up to 200 records.
            </p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
            <Wallet className="mx-auto size-8 text-muted-foreground" />
            <h3 className="mt-3 text-base font-medium">
              No payment records yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Payments appear here after a seeker or recruiter completes the
              one-time Stripe checkout.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Account</th>
                  <th className="pb-3 font-medium">Upgrade</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={String(payment._id)}>
                    <td className="py-3 whitespace-nowrap">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="py-3">
                      <p className="font-medium capitalize">
                        {payment.ownerRole}
                      </p>
                      <p className="max-w-48 truncate text-xs text-muted-foreground">
                        {payment.ownerId}
                      </p>
                    </td>
                    <td className="py-3">{planName(payment)}</td>
                    <td className="py-3 tabular-nums">
                      {formatAmount(payment)}
                    </td>
                    <td className="py-3 text-muted-foreground capitalize">
                      {payment.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Link
        href="/dashboard/admin/settings"
        className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}
      >
        Change upgrade prices
      </Link>
    </div>
  )
}
