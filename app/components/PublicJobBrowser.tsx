"use client"

import * as React from "react"
import { MapPin, Search } from "lucide-react"

import { PublicJobCard } from "@/app/components/PublicJobCard"
import { Input } from "@/components/ui/input"
import type { SerializableDashboardJob } from "@/lib/dashboard-data"

function uniqueSorted(values: (string | undefined)[]) {
  return Array.from(
    new Set(values.filter((value): value is string => !!value))
  ).sort()
}

export function PublicJobBrowser({
  jobs,
  initialQuery = "",
  initialLocation = "",
}: {
  jobs: SerializableDashboardJob[]
  initialQuery?: string
  initialLocation?: string
}) {
  const [query, setQuery] = React.useState(initialQuery)
  const [location, setLocation] = React.useState(initialLocation)
  const [category, setCategory] = React.useState("all")
  const [jobType, setJobType] = React.useState("all")
  const [remoteOnly, setRemoteOnly] = React.useState(false)

  const categories = React.useMemo(
    () => uniqueSorted(jobs.map((job) => job.category)),
    [jobs]
  )
  const jobTypes = React.useMemo(
    () => uniqueSorted(jobs.map((job) => job.jobType)),
    [jobs]
  )

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    const locationNeedle = location.trim().toLowerCase()

    return jobs.filter((job) => {
      if (
        needle &&
        ![job.title, job.companyName, job.category].some((value) =>
          value?.toLowerCase().includes(needle)
        )
      ) {
        return false
      }
      if (
        locationNeedle &&
        !job.location?.toLowerCase().includes(locationNeedle)
      ) {
        return false
      }
      if (category !== "all" && job.category !== category) return false
      if (jobType !== "all" && job.jobType !== jobType) return false
      if (remoteOnly && !job.isRemote) return false
      return true
    })
  }, [jobs, query, location, category, jobType, remoteOnly])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto_auto]">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, company, or category"
            aria-label="Search jobs"
            className="pl-9"
          />
        </div>

        <div className="relative">
          <MapPin className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City or remote"
            aria-label="Filter by location"
            className="pl-9"
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="all">All categories</option>
          {categories.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <select
          value={jobType}
          onChange={(event) => setJobType(event.target.value)}
          aria-label="Filter by job type"
          className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="all">All types</option>
          {jobTypes.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <label className="flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm whitespace-nowrap">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(event) => setRemoteOnly(event.target.checked)}
            className="size-4 accent-indigo-600"
          />
          Remote only
        </label>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {jobs.length} open roles · Sign in to view
        full details
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No jobs match your current filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((job) => (
            <PublicJobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  )
}
