import { useState } from "react"
import {
  Check,
  ChevronDown,
  Pencil,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type UserRole = "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE"
type UserStatus = "Active" | "Invited" | "Suspended"

interface PlatformUser {
  id: number
  initials: string
  avatarClass: string
  name: string
  email: string
  mobile: string
  organization: string
  role: UserRole
  lastActive: string
  status: UserStatus
}

const initialUsers: PlatformUser[] = [
  {
    id: 1,
    initials: "VM",
    avatarClass: "bg-primary-tint text-primary",
    name: "Vikram Mehta",
    email: "vikram@apexretail.in",
    mobile: "+91 98201 44512",
    organization: "Apex Retail Solutions Pvt. Ltd.",
    role: "ORG_ADMIN",
    lastActive: "27/12/2026",
    status: "Active",
  },
  {
    id: 2,
    initials: "PS",
    avatarClass: "bg-primary-container text-primary-dark",
    name: "Priya Sharma",
    email: "priya@apexretail.in",
    mobile: "+91 98230 11224",
    organization: "Apex Retail Solutions Pvt. Ltd.",
    role: "EMPLOYEE",
    lastActive: "27/12/2026",
    status: "Active",
  },
  {
    id: 3,
    initials: "SP",
    avatarClass: "bg-warning-container text-warning",
    name: "Sandeep Patel",
    email: "sandeep@narmadatextiles.in",
    mobile: "+91 97650 88210",
    organization: "Narmada Textiles Co.",
    role: "ORG_ADMIN",
    lastActive: "24/12/2026",
    status: "Invited",
  },
  {
    id: 4,
    initials: "RN",
    avatarClass: "bg-danger-container text-danger",
    name: "Raghav Nair",
    email: "raghav@sahyadrifoods.in",
    mobile: "+91 99102 33490",
    organization: "Sahyadri Foods & Agro",
    role: "EMPLOYEE",
    lastActive: "15/12/2026",
    status: "Suspended",
  },
]

const roleFilters: { label: string; value: "ALL" | UserRole }[] = [
  { label: "All Roles (3,840)", value: "ALL" },
  { label: "SUPER_ADMIN", value: "SUPER_ADMIN" },
  { label: "ORG_ADMIN", value: "ORG_ADMIN" },
  { label: "EMPLOYEE", value: "EMPLOYEE" },
]

const statusOptions: ("All Statuses" | UserStatus)[] = [
  "All Statuses",
  "Active",
  "Invited",
  "Suspended",
]

const roleBadgeClass: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-primary-tint text-primary",
  ORG_ADMIN: "bg-primary-container text-primary-dark",
  EMPLOYEE: "bg-surface-muted text-text-secondary",
}

const statusBadgeClass: Record<UserStatus, string> = {
  Active: "bg-success-container text-success",
  Invited: "bg-warning-container text-warning",
  Suspended: "bg-danger-container text-danger",
}

export function PlatformUsers() {
  const [users, setUsers] = useState<PlatformUser[]>(initialUsers)
  const [selectedRole, setSelectedRole] = useState<"ALL" | UserRole>("ALL")
  const [selectedStatus, setSelectedStatus] = useState<
    "All Statuses" | UserStatus
  >("All Statuses")

  const filteredUsers = users.filter((u) => {
    const matchRole = selectedRole === "ALL" || u.role === selectedRole
    const matchStatus =
      selectedStatus === "All Statuses" || u.status === selectedStatus
    return matchRole && matchStatus
  })

  const handleDelete = (id: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-text-primary text-2xl font-bold tracking-tight">
            Platform User Directory
          </h2>
          <p className="text-text-secondary text-sm">
            Manage Super Admins, Organization Admins, and Employees across 248
            tenants.
          </p>
        </div>

        <Button className="bg-primary hover:bg-primary-dark w-fit rounded-lg text-white">
          <UserPlus className="size-4" />
          <span>Add Platform User</span>
        </Button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Total Users
            </p>
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Users className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              3,840
            </p>
            <span className="bg-success-container text-success rounded-full px-2 py-0.5 text-xs font-medium">
              +12.4%
            </span>
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Org Admins
            </p>
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Shield className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              312
            </p>
            <span className="text-text-secondary font-mono text-xs font-medium">
              ORG_ADMIN
            </span>
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Active Today
            </p>
            <span className="bg-success-container text-success flex size-9 items-center justify-center rounded-lg">
              <UserCheck className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              2,918
            </p>
            <span className="text-text-secondary text-xs font-medium">
              76.0% online
            </span>
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">Suspended</p>
            <span className="bg-danger-container text-danger flex size-9 items-center justify-center rounded-lg">
              <UserX className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              18
            </p>
            <span className="text-text-secondary text-xs font-medium">
              Access locked
            </span>
          </div>
        </div>
      </div>

      {/* Filters + Users Table */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {roleFilters.map((filter) => {
              const isActive = selectedRole === filter.value
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setSelectedRole(filter.value)}
                  className={
                    isActive
                      ? "bg-primary rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      : "bg-surface-muted text-text-secondary hover:text-text-primary rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                  }
                >
                  {filter.label}
                </button>
              )
            })}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-border w-fit gap-1.5 rounded-lg text-xs font-medium"
              >
                <span>{selectedStatus}</span>
                <ChevronDown className="text-text-secondary size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {statusOptions.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onSelect={() => setSelectedStatus(status)}
                  className="flex items-center justify-between text-xs"
                >
                  <span>{status}</span>
                  {selectedStatus === status && (
                    <Check className="text-primary size-3.5" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Mobile (+91)</th>
                <th className="px-4 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Last Active</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-surface-muted/40">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${user.avatarClass}`}
                      >
                        {user.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-text-primary truncate font-semibold">
                          {user.name}
                        </p>
                        <p className="text-text-secondary truncate text-xs">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-text-primary px-4 py-3.5 font-mono text-xs">
                    {user.mobile}
                  </td>
                  <td className="text-text-primary px-4 py-3.5 text-xs">
                    {user.organization}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${roleBadgeClass[user.role]}`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="text-text-secondary px-4 py-3.5 text-xs">
                    {user.lastActive}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass[user.status]}`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border text-primary hover:text-primary-dark h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                      >
                        <Pencil className="size-3.5" />
                        <span>Update</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(user.id)}
                        className="border-border text-danger hover:bg-danger-container hover:text-danger h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No users match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="border-border flex items-center justify-between border-t px-4 py-3 text-xs">
          <p className="text-text-secondary">
            Showing {filteredUsers.length === 0 ? 0 : 1}–{filteredUsers.length}{" "}
            of {users.length} users
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled
              className="h-8 rounded-lg px-3 text-xs"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg px-3 text-xs"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlatformUsers
