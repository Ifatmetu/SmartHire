import type { ReactNode } from "react"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { DashboardSidebar } from "@/app/components/DashboardSidebar"
import { requireSignedInUser } from "@/lib/auth-guard"

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  await requireSignedInUser()

  return (
    <SidebarProvider className="min-h-[calc(100svh-4rem)]">
      <DashboardSidebar />
      <SidebarInset>
        <header className="sticky top-16 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur md:px-6">
          <SidebarTrigger />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout
