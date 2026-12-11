"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import logo from "@/app/images/logo.png"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import {
  Menu,
  ChevronDown,
  Briefcase,
  Building2,
  Users,
  Sparkles,
  ArrowRight,
  Sun,
  Moon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { UserMenu } from "@/components/user-menu"
import { cn } from "@/lib/utils"
import { useSession } from "@/lib/auth-client"

const COMPANY_LINKS = [
  {
    title: "About SmartHire",
    description: "Our mission to revolutionize hiring with AI matching.",
    href: "/about",
    icon: Building2,
  },
  {
    title: "Careers",
    description: "Join our fast-growing global engineering and product team.",
    href: "/careers",
    icon: Briefcase,
    badge: "We're hiring",
  },
  {
    title: "Community & Mentorship",
    description: "Connect with industry leaders, hiring managers, and peers.",
    href: "/community",
    icon: Users,
  },
  {
    title: "AI Talent Match",
    description: "Learn how our automated matching algorithm discovers talent.",
    href: "/ai-match",
    icon: Sparkles,
  },
]

const emptySubscribe = () => () => {}

export function Navbar() {
  const pathname = usePathname()
  const { setTheme, resolvedTheme } = useTheme()
  const { data: session, isPending } = useSession()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <header className="sticky top-0 isolate z-[100] w-full border-b border-border/40 bg-background/95 backdrop-blur-xl transition-colors supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-opacity hover:opacity-95"
            aria-label="SmartHire Home"
          >
            <div className="relative flex items-center justify-center">
              <Image
                src={logo}
                alt="Smart Hire"
                width={70}
                height={70}
                className="object-contain"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links (shadcn based) */}
          <nav className="hidden items-center gap-1 text-sm font-medium md:flex">
            <Link
              href="/jobs"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-muted-foreground hover:text-foreground",
                pathname.startsWith("/jobs") &&
                  "bg-accent font-semibold text-foreground"
              )}
            >
              Browse Jobs
            </Link>

            {/* shadcn DropdownMenu for Company */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "flex cursor-pointer items-center gap-1.5 text-muted-foreground hover:text-foreground"
                )}
              >
                <span>Company</span>
                <ChevronDown className="size-3.5 opacity-70 transition-transform duration-200" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="z-[200] w-80 p-2">
                {COMPANY_LINKS.map((item) => {
                  const Icon = item.icon
                  return (
                    <DropdownMenuItem
                      key={item.href}
                      className="p-0 hover:bg-accent/60"
                    >
                      <Link
                        href={item.href}
                        className="flex w-full items-start gap-3 rounded-lg p-2.5 transition-colors"
                      >
                        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border/50 bg-secondary/60 text-foreground">
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>

        {/* Right: Actions, Theme Toggle & CTA Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {/* shadcn Button for Theme Toggle */}
          {mounted && (
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="size-9 rounded-lg border-border/60"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4 rotate-0 transition-transform hover:rotate-45" />
              ) : (
                <Moon className="size-4 rotate-0 transition-transform hover:-rotate-12" />
              )}
            </Button>
          )}

          {/* Divider Line */}
          <div className="h-5 w-px bg-border/60" aria-hidden="true" />

          {/* Auth Actions */}
          {isPending ? (
            <div
              className="h-8 w-36 animate-pulse rounded-lg bg-muted"
              aria-hidden="true"
            />
          ) : session?.user ? (
            <UserMenu user={session.user} align="end" />
          ) : (
            <>
              <Link
                href="/Sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "text-muted-foreground hover:text-foreground"
                )}
              >
                Sign In
              </Link>

              {/* Primary Get Started Button */}
              <Link
                href="/Sign-up"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "group gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 px-4 py-2 font-medium text-white shadow-md shadow-indigo-600/20 hover:brightness-110 active:scale-[0.98]"
                )}
              >
                <span>Get Started</span>
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile: Controls (Theme & shadcn Sheet Drawer) */}
        <div className="flex items-center gap-2 md:hidden">
          {mounted && (
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="size-9"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
          )}

          {/* shadcn Sheet for Mobile Navigation */}
          <Sheet
            open={mobileOpen}
            onOpenChange={setMobileOpen}
            modal="trap-focus"
          >
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-9 cursor-pointer"
              )}
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-80 flex-col justify-between p-6"
            >
              <div className="space-y-6">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Image
                      src="/images/logo.png"
                      alt="SmartHire Logo"
                      width={130}
                      height={36}
                      className="h-8 w-auto object-contain"
                    />
                  </SheetTitle>
                </SheetHeader>

                {/* Mobile Links */}
                <div className="flex flex-col space-y-1">
                  <Link
                    href="/jobs"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "justify-start px-3 text-base font-medium",
                      pathname.startsWith("/jobs") && "bg-accent font-semibold"
                    )}
                  >
                    Browse Jobs
                  </Link>

                  <div className="ml-2 space-y-1 border-l-2 border-border/60 py-2 pl-3">
                    <span className="px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Company
                    </span>
                    {COMPANY_LINKS.map((subItem) => {
                      const Icon = subItem.icon
                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                          <Icon className="size-3.5" />
                          <span>{subItem.title}</span>
                          {subItem.badge && (
                            <span className="py-0.2 ml-auto rounded-full bg-emerald-500/10 px-1.5 text-[10px] font-semibold text-emerald-500">
                              {subItem.badge}
                            </span>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Auth Actions */}
              <div className="space-y-2.5 border-t border-border/60 pt-6">
                {isPending ? (
                  <div
                    className="h-9 w-full animate-pulse rounded-lg bg-muted"
                    aria-hidden="true"
                  />
                ) : session?.user ? (
                  <UserMenu
                    user={session.user}
                    align="end"
                    className="w-full justify-start"
                    onNavigate={() => setMobileOpen(false)}
                  />
                ) : (
                  <>
                    <Link
                      href="/Sign-in"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full justify-center"
                      )}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/Sign-up"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "w-full justify-center gap-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20"
                      )}
                    >
                      <span>Get Started</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
