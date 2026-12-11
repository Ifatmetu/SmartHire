import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"

export function PublicPageHero({
  eyebrow,
  title,
  description,
  backHref = "/",
  backLabel = "Back to home",
  children,
}: {
  eyebrow: string
  title: string
  description: string
  backHref?: string
  backLabel?: string
  children?: ReactNode
}) {
  return (
    <section className="border-b border-border/60 bg-muted/25">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          {backLabel}
        </Link>
        <p className="mt-8 text-xs font-semibold tracking-[0.18em] text-indigo-500 uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  )
}
