"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Bookmark,
  BriefcaseBusiness,
  Building2,
  FileText,
  PlusCircle,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import logo from "@/app/images/logo.png"
import { useSession } from "@/lib/auth-client"
import { isUserRole, type UserRole } from "@/lib/user-role"

type DashboardLink = {
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsByRole: Record<UserRole, DashboardLink[]> = {
  seeker: [
    { name: "Dashboard", url: "/dashboard/seeker", icon: LayoutDashboard },
    { name: "Jobs", url: "/dashboard/seeker/jobs", icon: BriefcaseBusiness },
    { name: "Saved Jobs", url: "/dashboard/seeker/saved", icon: Bookmark },
    {
      name: "Applications",
      url: "/dashboard/seeker/applications",
      icon: FileText,
    },
    {
      name: "AI Assistant",
      url: "/dashboard/seeker/ai-assistant",
      icon: Sparkles,
    },
    { name: "Billing", url: "/dashboard/seeker/billing", icon: Wallet },
    { name: "Settings", url: "/dashboard/seeker/settings", icon: Settings },
  ],
  recruiter: [
    { name: "Dashboard", url: "/dashboard/recruiter", icon: LayoutDashboard },
    {
      name: "My Company",
      url: "/dashboard/recruiter/company",
      icon: Building2,
    },
    {
      name: "Manage Jobs",
      url: "/dashboard/recruiter/jobs",
      icon: BriefcaseBusiness,
    },
    {
      name: "Add Jobs",
      url: "/dashboard/recruiter/jobs/new",
      icon: PlusCircle,
    },
    {
      name: "Applications",
      url: "/dashboard/recruiter/applications",
      icon: FileText,
    },
    {
      name: "AI Assistant",
      url: "/dashboard/recruiter/ai-assistant",
      icon: Sparkles,
    },
    { name: "Billing", url: "/dashboard/recruiter/billing", icon: Wallet },
    { name: "Settings", url: "/dashboard/recruiter/settings", icon: Settings },
  ],
  admin: [
    { name: "Dashboard", url: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Users", url: "/dashboard/admin/users", icon: Users },
    { name: "Companies", url: "/dashboard/admin/companies", icon: Building2 },
    { name: "Jobs", url: "/dashboard/admin/jobs", icon: BriefcaseBusiness },
    {
      name: "AI Assistant",
      url: "/dashboard/admin/ai-assistant",
      icon: Sparkles,
    },
    { name: "Payments", url: "/dashboard/admin/payments", icon: Wallet },
    { name: "Settings", url: "/dashboard/admin/settings", icon: Settings },
  ],
}

function matchesRoute(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(`${url}/`)
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { isMobile, setOpenMobile } = useSidebar()

  // The links should always match the dashboard section currently open, so the
  // route wins over the signed-in user's role. Server layouts enforce access;
  // this only decides which menu to highlight.
  const pathRole = pathname.split("/")[2]
  const role: UserRole = isUserRole(pathRole)
    ? pathRole
    : (session?.user?.role ?? "seeker")

  const items = menuItemsByRole[role]
  // Longest match wins, so "/dashboard/seeker/jobs/123" highlights "Jobs"
  // instead of also highlighting the parent "Dashboard" link.
  const activeUrl = items.reduce<string | undefined>((active, item) => {
    if (!matchesRoute(pathname, item.url)) return active
    return !active || item.url.length > active.length ? item.url : active
  }, undefined)

  return (
    <Sidebar className="top-16! h-[calc(100svh-4rem)]!">
      <SidebarHeader className="shrink-0 gap-2.5 border-b border-sidebar-border/60 px-3 pt-3 pb-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition-opacity hover:opacity-90"
          aria-label="HireLoop home"
        >
          <Image
            src={logo}
            alt="HireLoop"
            width={36}
            height={36}
            className="size-9 rounded-lg object-contain"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight">
              HireLoop
            </span>
            <span className="block truncate text-[10px] tracking-wider text-muted-foreground uppercase">
              {role} workspace
            </span>
          </span>
        </Link>

        {session?.user ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-sidebar-border/60 bg-sidebar-accent/30 px-2.5 py-2">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-[11px] font-semibold text-white"
            >
              {(session.user.name || session.user.email || "U")
                .trim()
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium">
                {session.user.name || "User"}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {session.user.email}
              </span>
            </span>
          </div>
        ) : null}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboards</SidebarGroupLabel>
          <SidebarMenu>
            {items.map((item) => (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton
                  isActive={item.url === activeUrl}
                  render={<Link href={item.url} />}
                  onClick={() => {
                    if (isMobile) setOpenMobile(false)
                  }}
                >
                  <item.icon />
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
      <SidebarRail />
    </Sidebar>
  )
}
