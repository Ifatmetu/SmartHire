"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Save } from "lucide-react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { BillingSettings } from "@/lib/plans"

function toDollars(cents: number) {
  return (cents / 100).toFixed(2)
}

export function AdminBillingSettingsForm({
  initialSettings,
}: {
  initialSettings: BillingSettings
}) {
  const router = useRouter()
  const [seekerPrice, setSeekerPrice] = useState(
    toDollars(initialSettings.seekerPriceCents)
  )
  const [recruiterPrice, setRecruiterPrice] = useState(
    toDollars(initialSettings.recruiterPriceCents)
  )
  const [saving, setSaving] = useState(false)

  async function save() {
    if (saving) return

    const seekerPriceCents = Math.round(Number(seekerPrice) * 100)
    const recruiterPriceCents = Math.round(Number(recruiterPrice) * 100)

    if (
      !Number.isFinite(seekerPriceCents) ||
      !Number.isFinite(recruiterPriceCents) ||
      seekerPriceCents < 0 ||
      recruiterPriceCents < 0
    ) {
      toast.error("Enter valid prices of zero or more.")
      return
    }

    setSaving(true)

    try {
      const response = await fetch("/api/billing/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seekerPriceCents, recruiterPriceCents }),
      })
      const data = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not save billing prices.")
      }

      toast.success("Billing prices saved.")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save billing prices."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="seeker-price">Seeker unlimited price (USD)</Label>
          <Input
            id="seeker-price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={seekerPrice}
            onChange={(event) => setSeekerPrice(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            One-time payment for unlimited applications.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="recruiter-price">
            Recruiter unlimited price (USD)
          </Label>
          <Input
            id="recruiter-price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={recruiterPrice}
            onChange={(event) => setRecruiterPrice(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            One-time payment for unlimited job posts.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? "Saving…" : "Save prices"}
        </Button>
        <p className="text-xs text-muted-foreground">
          These prices apply to every seeker or recruiter. Set a price to 0 to
          disable that upgrade.
        </p>
      </div>
    </div>
  )
}
