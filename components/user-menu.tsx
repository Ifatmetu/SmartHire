"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react"
import { toast } from "react-toastify"

import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOut } from "@/lib/auth-client"
import { isUserRole } from "@/lib/user-role"
import { cn } from "@/lib/utils"

type UserMenuUser = {
  name?: string | null
  email?: string | null
  role?: unknown
}

function getInitials(user: UserMenuUser) {
  const source = user.name?.trim() || user.email?.trim() || "User"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function UserMenu({
  user,
  align = "end",
  className,
  onNavigate,
}: {
  user: UserMenuUser
  align?: "start" | "center" | "end"
  className?: string
  onNavigate?: () => void
}) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  const displayName = user.name?.trim() || user.email?.trim() || "User"
  const rolePath = isUserRole(user.role) ? user.role : "seeker"
  const dashboardHref = `/dashboard/${rolePath}`
  const profileHref = `${dashboardHref}/settings`

  const handleSignOut = async () => {
    if (isSigningOut) return

    setIsSigningOut(true)

    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            onNavigate?.()
            router.replace("/")
            router.refresh()
          },
        },
      })
      onNavigate?.()
      router.replace("/")
      router.refresh()
    } catch (error) {
      console.error("Sign out error:", error)
      toast.error("Could not sign out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "flex cursor-pointer items-center gap-2 text-muted-foreground hover:text-foreground",
          className
        )}
        aria-label={`Open user menu for ${displayName}`}
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-[11px] font-semibold text-white"
        >
          {getInitials(user)}
        </span>
        <span className="max-w-[18ch] truncate text-sm font-medium">
          {displayName}
        </span>
        <ChevronDown className="size-3.5 opacity-70 transition-transform duration-200" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className="z-[200] w-56"
      >
        <DropdownMenuItem
          render={<Link href={dashboardHref} onClick={() => onNavigate?.()} />}
        >
          <LayoutDashboard className="size-4 text-muted-foreground" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href={profileHref} onClick={() => onNavigate?.()} />}
        >
          <UserRound className="size-4 text-muted-foreground" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} disabled={isSigningOut}>
          <LogOut className="size-4 text-muted-foreground" />
          {isSigningOut ? "Signing out..." : "Sign Out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
