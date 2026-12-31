import { Check, Minus, Shield, ShieldCheck, UserCheck, Users } from "lucide-react"

export type RoleKey = "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE"

export type PermissionValue = true | false | "own_org" | "assigned"

export interface PermissionRow {
  label: string
  key: string
  superAdmin: PermissionValue
  orgAdmin: PermissionValue
  employee: PermissionValue
}

export interface PermissionSection {
  title: string
  permissions: PermissionRow[]
}

export const ROLE_PERMISSION_MATRIX: PermissionSection[] = [
  {
    title: "Platform & Organization Management",
    permissions: [
      {
        label: "View all organizations",
        key: "org:view_all",
        superAdmin: true,
        orgAdmin: false,
        employee: false,
      },
      {
        label: "Activate / deactivate organizations",
        key: "org:toggle_status",
        superAdmin: true,
        orgAdmin: false,
        employee: false,
      },
      {
        label: "View organization details",
        key: "org:view_details",
        superAdmin: true,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Update own organization",
        key: "org:update_own",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Manage organization settings",
        key: "org:manage_settings",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
    ],
  },
  {
    title: "User Management",
    permissions: [
      {
        label: "Create employee accounts",
        key: "user:create",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View organization employees",
        key: "user:view_all",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Update employee details",
        key: "user:update",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Activate / deactivate employees",
        key: "user:toggle_status",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Manage roles and permissions",
        key: "user:manage_roles",
        superAdmin: true,
        orgAdmin: "own_org",
        employee: false,
      },
    ],
  },
  {
    title: "Lead Management",
    permissions: [
      {
        label: "Create leads",
        key: "lead:create",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: true,
      },
      {
        label: "View all organization leads",
        key: "lead:view_all",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View assigned leads",
        key: "lead:view_assigned",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Update leads",
        key: "lead:update",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Delete leads",
        key: "lead:delete",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Assign leads to employees",
        key: "lead:assign",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "Change lead status",
        key: "lead:change_status",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
    ],
  },
  {
    title: "Contact Management",
    permissions: [
      {
        label: "Create contacts",
        key: "contact:create",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: true,
      },
      {
        label: "View all organization contacts",
        key: "contact:view_all",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View assigned contacts",
        key: "contact:view_assigned",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Update contacts",
        key: "contact:update",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Delete contacts",
        key: "contact:delete",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
    ],
  },
  {
    title: "Tasks & Activities",
    permissions: [
      {
        label: "Create tasks",
        key: "task:create",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: true,
      },
      {
        label: "Assign tasks",
        key: "task:assign",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View assigned tasks",
        key: "task:view_assigned",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Update task status",
        key: "task:update_status",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
      {
        label: "Record customer interactions",
        key: "activity:record",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
    ],
  },
  {
    title: "Dashboard & Reports",
    permissions: [
      {
        label: "View platform analytics",
        key: "report:platform",
        superAdmin: true,
        orgAdmin: false,
        employee: false,
      },
      {
        label: "View organization analytics",
        key: "report:organization",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View employee performance",
        key: "report:employees",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: false,
      },
      {
        label: "View personal performance reports",
        key: "report:personal",
        superAdmin: false,
        orgAdmin: "own_org",
        employee: "assigned",
      },
    ],
  },
]

const roleCards = [
  {
    role: "SUPER_ADMIN" as RoleKey,
    title: "Super Admin",
    badgeClass: "bg-primary-tint text-primary",
    icon: ShieldCheck,
    description:
      "Platform owner who manages BharatCRM infrastructure and all registered tenant organizations.",
  },
  {
    role: "ORG_ADMIN" as RoleKey,
    title: "Organization Admin",
    badgeClass: "bg-success-container text-success",
    icon: Users,
    description:
      "Company administrator managing employees, leads, contacts, and CRM operations within their organization.",
  },
  {
    role: "EMPLOYEE" as RoleKey,
    title: "Employee",
    badgeClass: "bg-warning-container text-warning",
    icon: UserCheck,
    description:
      "CRM team member handling assigned leads, contacts, customer follow-ups, and daily tasks.",
  },
]

const permissionRules = [
  "SUPER_ADMIN has platform-level access and is not a member of any individual organization.",
  "ORG_ADMIN has access strictly to their own organization's data and operations.",
  "EMPLOYEE can access only assigned or explicitly permitted records.",
  "All organization data must remain isolated by organization_id on every API query.",
  "Employees cannot manage organizations, create users, or modify roles.",
]

function PermissionCell({ value }: { value: PermissionValue }) {
  if (value === false) {
    return (
      <span
        className="text-text-secondary/50 inline-flex size-7 items-center justify-center rounded-full"
        title="Not allowed"
      >
        <Minus className="size-4" />
        <span className="sr-only">Not allowed</span>
      </span>
    )
  }

  const scopeLabel =
    value === "own_org"
      ? "Own Org"
      : value === "assigned"
        ? "Assigned"
        : null

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <span
        className="bg-success-container text-success inline-flex size-7 items-center justify-center rounded-full"
        title={scopeLabel ? `Allowed (${scopeLabel})` : "Allowed"}
      >
        <Check className="size-4 stroke-[2.5]" />
        <span className="sr-only">Allowed</span>
      </span>
      {scopeLabel && (
        <span className="text-text-secondary text-[10px] font-medium leading-none">
          {scopeLabel}
        </span>
      )}
    </div>
  )
}

export function RolePermissionMatrix() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-text-primary text-2xl font-bold tracking-tight">
          Roles &amp; Permission Matrix
        </h2>
        <p className="text-text-secondary mt-1 text-sm">
          Multi-tenant access control reference for BharatCRM across
          platform, organization, and employee roles.
        </p>
      </div>

      {/* Role Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {roleCards.map((card) => (
          <div
            key={card.role}
            className="bg-surface border-border rounded-xl border p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${card.badgeClass}`}
              >
                {card.role}
              </span>
              <span
                className={`flex size-8 items-center justify-center rounded-lg ${card.badgeClass}`}
              >
                <card.icon className="size-4" />
              </span>
            </div>
            <h3 className="text-text-primary mt-3 text-base font-semibold">
              {card.title}
            </h3>
            <p className="text-text-secondary mt-1 text-xs leading-relaxed">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="text-text-secondary flex items-center gap-1.5">
          <span className="bg-success-container text-success inline-flex size-5 items-center justify-center rounded-full">
            <Check className="size-3 stroke-[2.5]" />
          </span>
          <span>Allowed</span>
        </div>
        <div className="text-text-secondary flex items-center gap-1.5">
          <span className="text-text-secondary/50 inline-flex size-5 items-center justify-center rounded-full">
            <Minus className="size-3.5" />
          </span>
          <span>Not available</span>
        </div>
        <span className="text-text-secondary">
          • Scope labels (<strong className="text-text-primary">Own Org</strong>{" "}
          / <strong className="text-text-primary">Assigned</strong>) indicate
          record-level isolation enforced via{" "}
          <code className="bg-surface-muted text-text-primary rounded px-1 py-0.5 font-mono text-[11px]">
            organization_id
          </code>
          .
        </span>
      </div>

      {/* Matrix Table */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-border bg-surface-muted/70 border-b">
                <th className="text-text-primary px-5 py-3.5 font-semibold">
                  Feature / Permission
                </th>
                <th className="border-border bg-primary-tint/60 w-40 border-l px-4 py-3.5 text-center">
                  <span className="text-primary block font-mono text-xs font-bold">
                    SUPER_ADMIN
                  </span>
                  <span className="text-text-secondary block text-[11px] font-normal">
                    Platform Owner
                  </span>
                </th>
                <th className="border-border bg-success-container/50 w-40 border-l px-4 py-3.5 text-center">
                  <span className="text-success block font-mono text-xs font-bold">
                    ORG_ADMIN
                  </span>
                  <span className="text-text-secondary block text-[11px] font-normal">
                    Company Admin
                  </span>
                </th>
                <th className="border-border bg-warning-container/50 w-40 border-l px-4 py-3.5 text-center">
                  <span className="text-warning block font-mono text-xs font-bold">
                    EMPLOYEE
                  </span>
                  <span className="text-text-secondary block text-[11px] font-normal">
                    Sales / CRM User
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ROLE_PERMISSION_MATRIX.map((section) => (
                <SectionRows key={section.title} section={section} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permission Rules */}
      <div className="bg-surface border-border rounded-xl border p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <span className="bg-primary-tint text-primary flex size-8 items-center justify-center rounded-lg">
            <Shield className="size-4" />
          </span>
          <h3 className="text-text-primary text-base font-semibold">
            Enforcement &amp; Isolation Rules
          </h3>
        </div>
        <ul className="text-text-secondary space-y-2 text-sm">
          {permissionRules.map((rule) => (
            <li key={rule} className="flex items-start gap-2.5">
              <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function SectionRows({ section }: { section: PermissionSection }) {
  return (
    <>
      <tr className="border-border bg-surface-muted/40 border-y">
        <td
          colSpan={4}
          className="text-text-primary px-5 py-2.5 text-xs font-semibold tracking-wide uppercase"
        >
          {section.title}
        </td>
      </tr>
      {section.permissions.map((perm) => (
        <tr
          key={perm.key}
          className="border-border hover:bg-surface-muted/30 border-b transition-colors last:border-b-0"
        >
          <td className="px-5 py-3">
            <p className="text-text-primary font-medium">{perm.label}</p>
            <p className="text-text-secondary/80 font-mono text-[11px]">
              {perm.key}
            </p>
          </td>
          <td className="border-border border-l px-4 py-3 text-center">
            <PermissionCell value={perm.superAdmin} />
          </td>
          <td className="border-border border-l px-4 py-3 text-center">
            <PermissionCell value={perm.orgAdmin} />
          </td>
          <td className="border-border border-l px-4 py-3 text-center">
            <PermissionCell value={perm.employee} />
          </td>
        </tr>
      ))}
    </>
  )
}

export default RolePermissionMatrix
