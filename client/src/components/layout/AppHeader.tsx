import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogOut,
  Settings,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface AppHeaderProps {
  title: string
  role?: "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE"
}

export function AppHeader({ title, role = "ORG_ADMIN" }: AppHeaderProps) {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  const isSuperAdmin = role === "SUPER_ADMIN"
  const isEmployee = role === "EMPLOYEE"

  const [companyName, setCompanyName] = useState("")
  const [companyEmail, setCompanyEmail] = useState("")

  useEffect(() => {
    if (isSuperAdmin || isEmployee) return

    const token = localStorage.getItem("token")
    if (!token) return

    axios
      .get("/api/organizations/my-organization", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setCompanyName(res.data.organization.name)
        setCompanyEmail(res.data.organization.email)
      })
      .catch((err) => {
        console.error(err.response?.data?.message || err.message)
      })
  }, [isSuperAdmin])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  const initials = (user.name || (isSuperAdmin ? "SA" : "OA"))
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="bg-surface/95 supports-[backdrop-filter]:bg-surface/80 border-border sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b px-4 backdrop-blur md:px-6">
      {/* Left: Sidebar trigger + Breadcrumb + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="-ml-1 shrink-0" />
        <div className="min-w-0 leading-tight">
          <div className="text-text-secondary flex items-center gap-1 text-[11px]">
            <span>BharatCRM</span>
            <ChevronRight className="size-3" />
            <span>
              {isSuperAdmin
                ? "Super Admin"
                : isEmployee
                  ? "Employee"
                  : "Organization Admin"}
            </span>
          </div>
          <h1 className="text-text-primary truncate text-base font-bold tracking-tight">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Org Pill (ORG_ADMIN only) + Icons + Avatar Dropdown */}
      <div className="flex shrink-0 items-center gap-2">
        {!isSuperAdmin && !isEmployee && (
          <div className="bg-surface border-border text-text-primary hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium lg:inline-flex">
            <Building2 className="text-primary size-3.5" />
            <span className="max-w-40 truncate">
              {companyName || "My Organization"}
            </span>
          </div>
        )}

        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="border-border relative size-9 rounded-full"
        >
          <Bell className="text-text-secondary size-4" />
          <span className="bg-danger absolute top-1.5 right-2 size-2 rounded-full" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          aria-label="Help"
          className="border-border hidden size-9 rounded-full sm:inline-flex"
        >
          <HelpCircle className="text-text-secondary size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="border-border bg-surface hover:bg-surface-muted flex h-auto items-center gap-2 rounded-full border py-1 pr-2.5 pl-1.5"
            >
              <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                {initials}
              </span>
              {isEmployee && (
                <div className="hidden text-left leading-tight sm:block">
                  <p className="text-text-primary text-xs font-semibold">
                    {user.name || "Employee"}
                  </p>
                  <p className="text-text-secondary text-[10px]">
                    {user.designation || user.department || "Employee"}
                  </p>
                </div>
              )}
              <ChevronDown className="text-text-secondary size-3.5 shrink-0" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold">
                  {isSuperAdmin || isEmployee
                    ? user.name || (isSuperAdmin ? "Super Admin" : "Employee")
                    : companyName || "Company"}
                </span>
                <span className="text-muted-foreground text-xs font-normal">
                  {isSuperAdmin || isEmployee
                    ? user.email || ""
                    : companyEmail || user.email || ""}
                </span>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem onSelect={() => navigate("/profile")}>
              <User className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuItem onSelect={() => navigate("/settings")}>
              <Settings className="mr-2 size-4" />
              Settings
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={handleLogout}
            >
              <LogOut className="mr-2 size-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
