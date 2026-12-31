import * as React from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppFooter } from "@/components/layout/AppFooter"
import { AppHeader } from "@/components/layout/AppHeader"
import { AppSidebar } from "@/components/layout/AppSidebar"

interface LayoutProps {
  title: string
  activePage: string
  onNavigate: (pageId: string) => void
  role?: "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE"
  children: React.ReactNode
}

export function Layout({
  title,
  activePage,
  onNavigate,
  role = "ORG_ADMIN",
  children,
}: LayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar activePage={activePage} onNavigate={onNavigate} role={role} />
      <SidebarInset>
        <AppHeader title={title} role={role} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
        <AppFooter />
      </SidebarInset>
    </SidebarProvider>
  )
}
