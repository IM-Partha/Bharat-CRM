import { useState } from "react"
import {
  Activity,
  Briefcase,
  Building2,
  CalendarOff,
  CheckSquare,
  ChevronDown,
  Clock,
  Contact,
  CreditCard,
  LayoutGrid,
  Settings,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

export type NavItem = {
  title: string
  id: string
  icon: typeof LayoutGrid
}

const superAdminNavItems: NavItem[] = [
  { title: "Platform Overview", id: "overview", icon: LayoutGrid },
  { title: "Organizations", id: "organizations", icon: Building2 },
  { title: "Platform Users", id: "users", icon: Users },
  { title: "Organization Activity", id: "activity", icon: Activity },
  { title: "Plans & Billing", id: "billing", icon: CreditCard },
  { title: "Platform Settings", id: "settings", icon: Settings },
]

const orgAdminNavItems: NavItem[] = [
  { title: "Dashboard", id: "dashboard", icon: LayoutGrid },
  { title: "Leads", id: "leads", icon: UserPlus },
  { title: "Contacts", id: "contacts", icon: Contact },
  { title: "Companies", id: "companies", icon: Building2 },
  { title: "Deals", id: "deals", icon: Briefcase },
  { title: "Tasks", id: "tasks", icon: CheckSquare },
  { title: "Activities", id: "activities", icon: Activity },
]

const employeeSubItems: NavItem[] = [
  { title: "All Employees", id: "employees", icon: Users },
  { title: "Attendance", id: "attendance", icon: Clock },
  { title: "Leave", id: "leave", icon: CalendarOff },
  { title: "Payroll", id: "payroll", icon: Wallet },
  { title: "Hire", id: "hire", icon: UserCheck },
]

const employeeNavItems: NavItem[] = [
  { title: "My Dashboard", id: "employee-dashboard", icon: LayoutGrid },
  { title: "My Leads", id: "my-leads", icon: UserPlus },
  { title: "Attendance", id: "my-attendance", icon: Clock },
  { title: "Leave", id: "my-leave", icon: CalendarOff },
  { title: "Salary", id: "my-salary", icon: Wallet },
]

interface AppSidebarProps {
  activePage: string
  onNavigate: (pageId: string) => void
  role?: "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE"
}

export function AppSidebar({
  activePage,
  onNavigate,
  role = "ORG_ADMIN",
}: AppSidebarProps) {
  const navItems =
    role === "SUPER_ADMIN"
      ? superAdminNavItems
      : role === "EMPLOYEE"
        ? employeeNavItems
        : orgAdminNavItems
  const homeId =
    role === "SUPER_ADMIN"
      ? "overview"
      : role === "EMPLOYEE"
        ? "employee-dashboard"
        : "dashboard"
  const isEmployeeSection = employeeSubItems.some((item) => item.id === activePage)
  const [employeesOpen, setEmployeesOpen] = useState(isEmployeeSection)
  const { isMobile, setOpenMobile } = useSidebar()

  const handleNavigate = (pageId: string) => {
    onNavigate(pageId)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => handleNavigate(homeId)}>
              <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <LayoutGrid className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">BharatCRM</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={activePage === item.id}
                    tooltip={item.title}
                    onClick={() => handleNavigate(item.id)}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              {/* Employees Dropdown Menu (ORG_ADMIN only) */}
              {role === "ORG_ADMIN" && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isEmployeeSection}
                    tooltip="Employees"
                    onClick={() => setEmployeesOpen((prev) => !prev)}
                  >
                    <Users />
                    <span>Employees</span>
                    <ChevronDown
                      className={`ml-auto size-4 transition-transform group-data-[collapsible=icon]:hidden ${
                        employeesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </SidebarMenuButton>

                  {employeesOpen && (
                    <ul className="border-sidebar-border mt-1 ml-4 space-y-1 border-l pl-2.5 group-data-[collapsible=icon]:hidden">
                      {employeeSubItems.map((sub) => (
                        <li key={sub.id}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(sub.id)}
                            className={
                              activePage === sub.id
                                ? "bg-sidebar-accent text-sidebar-accent-foreground flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm font-medium"
                                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors"
                            }
                          >
                            <sub.icon className="size-4 shrink-0" />
                            <span className="truncate">{sub.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}
