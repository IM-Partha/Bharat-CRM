import { useState } from "react"
import {
  Building2,
  CheckCircle2,
  Plus,
  Users,
  Zap,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { OnboardOrganizationForm } from "@/components/super-admin/OnboardOrganizationForm"

const growthData = [
  { month: "Jul", value: 140 },
  { month: "Aug", value: 160 },
  { month: "Sep", value: 180 },
  { month: "Oct", value: 202 },
  { month: "Nov", value: 224 },
  { month: "Dec", value: 248 },
]

const recentSignups = [
  {
    name: "Shree Ganesh Traders",
    meta: "Pune, Maharashtra • 24/12/2026",
    plan: "Growth",
    badgeClass: "bg-primary-tint text-primary",
  },
  {
    name: "Vindhya Logistics LLP",
    meta: "Indore, MP • 23/12/2026",
    plan: "Enterprise",
    badgeClass: "bg-success-container text-success",
  },
  {
    name: "Kaveri Digital Agency",
    meta: "Bengaluru, KA • 21/12/2026",
    plan: "Starter",
    badgeClass: "bg-surface-muted text-text-secondary",
  },
]

const organizations = [
  {
    id: 1,
    name: "Apex Retail Solutions Pvt. Ltd.",
    location: "Mumbai, Maharashtra",
    gstin: "27AABCA8912K1Z5",
    users: 42,
    mrr: "₹24,999",
    status: "Active",
  },
  {
    id: 2,
    name: "Sahyadri Foods & Agro",
    location: "Nashik, Maharashtra",
    gstin: "27AADCS4421M1Z2",
    users: 18,
    mrr: "₹12,499",
    status: "Active",
  },
  {
    id: 3,
    name: "Narmada Textiles Co.",
    location: "Surat, Gujarat",
    gstin: "24AABCN7731P1Z8",
    users: 9,
    mrr: "₹4,999",
    status: "Trial",
  },
]

function OrganizationGrowthChart() {
  const width = 620
  const height = 210
  const padLeft = 42
  const padRight = 20
  const padTop = 18
  const padBottom = 32
  const minVal = 120
  const maxVal = 260
  const ticks = [150, 200, 250]

  const getX = (i: number) =>
    padLeft + (i / (growthData.length - 1)) * (width - padLeft - padRight)
  const getY = (val: number) =>
    padTop + ((maxVal - val) / (maxVal - minVal)) * (height - padTop - padBottom)

  const points = growthData.map((d, i) => `${getX(i)},${getY(d.value)}`).join(" ")

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-52 w-full"
      role="img"
      aria-label="Organization growth line chart"
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={getY(tick)}
            y2={getY(tick)}
            stroke="var(--color-border)"
            strokeWidth="1"
          />
          <text
            x={padLeft - 10}
            y={getY(tick) + 4}
            textAnchor="end"
            className="fill-text-secondary text-[11px]"
          >
            {tick}
          </text>
        </g>
      ))}

      <line
        x1={padLeft}
        x2={width - padRight}
        y1={height - padBottom}
        y2={height - padBottom}
        stroke="var(--color-border)"
        strokeWidth="1"
      />

      <polyline
        fill="none"
        stroke="var(--color-brand-primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />

      {growthData.map((d, i) => (
        <g key={d.month}>
          <circle
            cx={getX(i)}
            cy={getY(d.value)}
            r="4.5"
            fill="var(--color-brand-primary)"
          />
          <text
            x={getX(i)}
            y={height - 10}
            textAnchor="middle"
            className={
              i === growthData.length - 1
                ? "fill-text-primary text-[11px] font-semibold"
                : "fill-text-secondary text-[11px]"
            }
          >
            {d.month}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function SuperAdminDashboard() {
  const [search, setSearch] = useState("")
  const [showOnboardForm, setShowOnboardForm] = useState(false)

  if (showOnboardForm) {
    return (
      <OnboardOrganizationForm onCancel={() => setShowOnboardForm(false)} />
    )
  }

  const filteredOrgs = organizations.filter((org) =>
    org.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-text-primary text-2xl font-bold tracking-tight">
            BharatCRM Platform Health
          </h2>
          <p className="text-text-secondary text-sm">
            Multi-company tenant metrics across India • 25/12/2026
          </p>
        </div>

        <Button
          onClick={() => setShowOnboardForm(true)}
          className="bg-primary hover:bg-primary-dark w-fit rounded-lg text-white"
        >
          <Plus className="size-4" />
          <span>Onboard Organization</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Total Organizations
            </p>
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Building2 className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              248
            </p>
            <span className="bg-success-container text-success rounded-full px-2 py-0.5 text-xs font-medium">
              +19 this mo
            </span>
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Active Organizations
            </p>
            <span className="bg-success-container text-success flex size-9 items-center justify-center rounded-lg">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              231
            </p>
            <span className="text-text-secondary text-xs font-medium">
              93.1% active
            </span>
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Total Platform Users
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
              Platform Activity
            </p>
            <span className="bg-warning-container text-warning flex size-9 items-center justify-center rounded-lg">
              <Zap className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-text-primary text-3xl font-bold tracking-tight">
              18,420
            </p>
            <span className="text-text-secondary text-xs font-medium">
              events / 24h
            </span>
          </div>
        </div>
      </div>

      {/* Growth Chart + Recent Signups */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-text-primary text-base font-semibold">
                Organization Growth
              </h3>
              <p className="text-text-secondary text-xs">
                Cumulative active companies onboarded across Q2–Q3 FY26
              </p>
            </div>
            <span className="bg-surface-muted text-text-secondary shrink-0 rounded-full px-3 py-1 text-xs font-medium">
              Last 6 Months
            </span>
          </div>
          <OrganizationGrowthChart />
        </div>

        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-text-primary text-base font-semibold">
              Recent Signups
            </h3>
            <span className="text-text-secondary text-xs">Last 7 days</span>
          </div>

          <div className="divide-border divide-y">
            {recentSignups.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-text-primary truncate text-sm font-medium">
                    {item.name}
                  </p>
                  <p className="text-text-secondary truncate text-xs">
                    {item.meta}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${item.badgeClass}`}
                >
                  {item.plan}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Organization Management Table */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-text-primary text-base font-semibold">
            Organization Management
          </h3>
          <Input
            type="search"
            placeholder="Filter by organization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-border bg-surface-muted/50 h-9 w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-text-secondary text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Organization</th>
                <th className="px-4 py-3 font-medium">GSTIN</th>
                <th className="px-4 py-3 font-medium">Users</th>
                <th className="px-4 py-3 font-medium">MRR (INR)</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filteredOrgs.map((org) => (
                <tr key={org.id} className="hover:bg-surface-muted/40">
                  <td className="px-4 py-3.5">
                    <p className="text-text-primary font-medium">{org.name}</p>
                    <p className="text-text-secondary text-xs">
                      {org.location}
                    </p>
                  </td>
                  <td className="text-text-primary px-4 py-3.5 font-mono text-xs">
                    {org.gstin}
                  </td>
                  <td className="text-text-primary px-4 py-3.5">{org.users}</td>
                  <td className="text-text-primary px-4 py-3.5 font-medium">
                    {org.mrr}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={
                        org.status === "Active"
                          ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                          : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium"
                      }
                    >
                      {org.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      className="text-primary hover:text-primary-dark text-sm font-medium"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {filteredOrgs.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-text-secondary px-4 py-6 text-center text-sm"
                  >
                    No organizations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SuperAdminDashboard
