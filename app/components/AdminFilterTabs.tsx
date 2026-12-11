import Link from "next/link"

import { cn } from "@/lib/utils"

export type AdminFilter = {
  label: string
  href: string
  active: boolean
}

export function AdminFilterTabs({ filters }: { filters: AdminFilter[] }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Filter results">
      {filters.map((filter) => (
        <Link
          key={filter.href}
          href={filter.href}
          aria-current={filter.active ? "page" : undefined}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
            filter.active
              ? "border-indigo-500 bg-indigo-500/10 text-indigo-500"
              : "border-border text-muted-foreground hover:bg-muted"
          )}
        >
          {filter.label}
        </Link>
      ))}
    </nav>
  )
}
