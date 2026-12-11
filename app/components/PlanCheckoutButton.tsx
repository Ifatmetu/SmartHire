"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "react-toastify"

import { Button, buttonVariants } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"
import { getPlan, resolvePlanKey, type PlanAudience } from "@/lib/plans"
import { isUserRole } from "@/lib/user-role"
import { cn } from "@/lib/utils"

type CheckoutResponse = {
  url?: string
  activated?: boolean
  error?: string
}

export function PlanCheckoutButton({
  planId,
  planName,
  audience,
  current = false,
  className,
}: {
  planId: string
  planName: string
  audience: PlanAudience
  current?: boolean
  className?: string
}) {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [loading, setLoading] = React.useState(false)

  const plan = getPlan(audience, planId)
  const planKey = resolvePlanKey(audience, planId)
  const isUnlimited = Boolean(plan?.unlimited)

  async function choosePlan() {
    if (loading || !planKey) return

    setLoading(true)

    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: planKey }),
      })
      const data = (await response
        .json()
        .catch(() => null)) as CheckoutResponse | null

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not choose this plan.")
      }

      if (data?.url) {
        window.location.assign(data.url)
        return
      }

      toast.success("Your account now has unlimited access.")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not choose this plan."
      )
    } finally {
      setLoading(false)
    }
  }

  if (isPending) {
    return (
      <div
        className={cn(
          "h-9 w-full animate-pulse rounded-lg bg-muted",
          className
        )}
        aria-hidden="true"
      />
    )
  }

  if (!session?.user) {
    return (
      <Link
        href="/Sign-up"
        className={cn(buttonVariants(), "w-full", className)}
      >
        Get started
      </Link>
    )
  }

  if (!isUserRole(session.user.role) || session.user.role !== audience) {
    return (
      <Button type="button" disabled className={cn("w-full", className)}>
        {audience === "seeker" ? "For seekers" : "For recruiters"}
      </Button>
    )
  }

  if (current) {
    return (
      <Button type="button" disabled className={cn("w-full", className)}>
        Current plan
      </Button>
    )
  }

  if (plan && !isUnlimited) {
    return (
      <Button type="button" disabled className={cn("w-full", className)}>
        Free plan
      </Button>
    )
  }

  if (!planKey) {
    return (
      <Button type="button" disabled className={cn("w-full", className)}>
        Unavailable
      </Button>
    )
  }

  return (
    <Button
      type="button"
      onClick={choosePlan}
      disabled={loading}
      className={cn("w-full", className)}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : null}
      {loading
        ? "Opening checkout…"
        : isUnlimited
          ? "Unlock unlimited"
          : `Choose ${planName}`}
    </Button>
  )
}
