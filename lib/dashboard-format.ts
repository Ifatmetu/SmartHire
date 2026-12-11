type SalaryValue = {
  currency?: string | null
  minSalary?: number | null
  maxSalary?: number | null
  frequency?: string | null
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—"

  const date = typeof value === "string" ? new Date(value) : value

  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatSalary(job: SalaryValue) {
  const { currency = "", minSalary, maxSalary, frequency } = job

  if (minSalary == null && maxSalary == null) return "—"

  const suffix = frequency ? ` / ${frequency}` : ""
  const prefix = currency ? `${currency} ` : ""

  if (minSalary != null && maxSalary != null) {
    return `${prefix}${minSalary.toLocaleString()} – ${maxSalary.toLocaleString()}${suffix}`
  }

  if (minSalary != null) {
    return `${prefix}From ${minSalary.toLocaleString()}${suffix}`
  }

  return `${prefix}Up to ${maxSalary?.toLocaleString()}${suffix}`
}
