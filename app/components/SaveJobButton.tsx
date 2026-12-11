"use client"

import * as React from "react"
import { Bookmark, Loader2 } from "lucide-react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"

export function SaveJobButton({
  jobId,
  initiallySaved = false,
}: {
  jobId: string
  initiallySaved?: boolean
}) {
  const [saved, setSaved] = React.useState(initiallySaved)
  const [loading, setLoading] = React.useState(false)

  async function toggleSaved() {
    if (loading) return

    setLoading(true)

    try {
      const response = saved
        ? await fetch(`/api/saved-jobs/${encodeURIComponent(jobId)}`, {
            method: "DELETE",
          })
        : await fetch("/api/saved-jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jobId }),
          })

      const data = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update saved jobs.")
      }

      setSaved(!saved)
      toast.success(saved ? "Removed from saved jobs." : "Job saved.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update saved jobs."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={toggleSaved}
      disabled={loading}
      className="w-full gap-2"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Bookmark className={saved ? "size-4 fill-current" : "size-4"} />
      )}
      {saved ? "Saved" : "Save job"}
    </Button>
  )
}
