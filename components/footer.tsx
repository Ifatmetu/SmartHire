import Link from "next/link"
import { ArrowRight, BriefcaseBusiness } from "lucide-react"

const footerLinks = [
  {
    title: "Explore",
    links: [
      { label: "Browse jobs", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Community", href: "/community" },
      { label: "AI talent match", href: "/ai-match" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Sign in", href: "/Sign-in" },
      { label: "Create an account", href: "/Sign-up" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-muted/25">
      <div className="mx-auto max-w-7xl px-5 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-semibold tracking-tight"
              aria-label="SmartHire home"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                <BriefcaseBusiness className="size-4" />
              </span>
              <span className="text-lg">
                Smart<span className="text-indigo-500">Hire</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Find meaningful work and connect with opportunities that move your
              career forward.
            </p>
            <Link
              href="/jobs"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-500 transition-colors hover:text-indigo-400"
            >
              Explore open roles
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {footerLinks.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold">{group.title}</h2>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SmartHire. All rights reserved.</p>
          <p>Better opportunities start with the right connection.</p>
        </div>
      </div>
    </footer>
  )
}
