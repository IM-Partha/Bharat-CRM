import { useEffect, useState } from "react"
import axios from "axios"
import {
  CheckCircle2,
  FileText,
  Phone,
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

const monthlyRevenue = [
  { month: "Apr", value: 4.8, active: false },
  { month: "May", value: 5.4, active: false },
  { month: "Jun", value: 5.0, active: false },
  { month: "Jul", value: 6.0, active: false },
  { month: "Aug", value: 6.4, active: false },
  { month: "Sep", value: 6.1, active: false },
  { month: "Oct", value: 6.9, active: true },
  { month: "Nov", value: 7.3, active: true },
  { month: "Dec", value: 7.8, active: true },
]

const leadSources = [
  { label: "Website Inquiry", value: 38, color: "#2563EB" },
  { label: "IndiaMART", value: 27, color: "#16A34A" },
  { label: "Partner Referral", value: 21, color: "#F59E0B" },
  { label: "WhatsApp Business", value: 14, color: "#64748B" },
]

const recentActivities = [
  {
    icon: CheckCircle2,
    iconBg: "bg-success-container text-success",
    text: (
      <>
        <strong className="text-text-primary font-semibold">Priya Sharma</strong>{" "}
        closed deal{" "}
        <strong className="text-text-primary font-semibold">
          Sahyadri Foods ERP
        </strong>{" "}
        worth{" "}
        <strong className="text-text-primary font-semibold">₹6,40,000</strong>
      </>
    ),
    time: "25/12/2026 • 11:20 AM",
  },
  {
    icon: FileText,
    iconBg: "bg-primary-tint text-primary",
    text: (
      <>
        GST Quotation{" "}
        <span className="text-text-primary font-mono text-xs font-medium">
          QT-2026-089
        </span>{" "}
        sent to{" "}
        <strong className="text-text-primary font-semibold">
          Narmada Textiles
        </strong>
      </>
    ),
    time: "25/12/2026 • 09:45 AM",
  },
  {
    icon: Phone,
    iconBg: "bg-warning-container text-warning",
    text: (
      <>
        <strong className="text-text-primary font-semibold">Arjun Nair</strong>{" "}
        logged a discovery call with{" "}
        <strong className="text-text-primary font-semibold">
          Kaveri Logistics
        </strong>
      </>
    ),
    time: "24/12/2026 • 04:15 PM",
  },
]

interface PendingLead {
  id: string
  assigned_to_name?: string | null
  description?: string | null
  status: "Pending" | "Completed"
  created_at?: string
}

function MonthlyRevenueChart() {
  const width = 620
  const height = 220
  const padLeft = 44
  const padRight = 16
  const padTop = 16
  const padBottom = 30
  const minVal = 2
  const maxVal = 9
  const ticks = [2, 4, 6, 8]
  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom
  const slotW = chartW / monthlyRevenue.length
  const barW = Math.min(34, slotW * 0.56)

  const getY = (val: number) =>
    padTop + ((maxVal - val) / (maxVal - minVal)) * chartH

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-56 w-full"
      role="img"
      aria-label="Monthly sales revenue bar chart"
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
            x={padLeft - 8}
            y={getY(tick) + 4}
            textAnchor="end"
            className="fill-text-secondary text-[11px]"
          >
            ₹{tick}L
          </text>
        </g>
      ))}

      {monthlyRevenue.map((item, i) => {
        const x = padLeft + i * slotW + (slotW - barW) / 2
        const y = getY(item.value)
        const h = Math.max(0, height - padBottom - y)

        return (
          <g key={item.month}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx="6"
              fill={
                item.active
                  ? "var(--color-brand-primary)"
                  : "var(--color-brand-primary-container)"
              }
            />
            <text
              x={x + barW / 2}
              y={height - 10}
              textAnchor="middle"
              className={
                item.active
                  ? "fill-text-primary text-[11px] font-semibold"
                  : "fill-text-secondary text-[11px]"
              }
            >
              {item.month}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function LeadSourcesDonut() {
  const radius = 56
  const strokeWidth = 16
  const circumference = 2 * Math.PI * radius
  let cumulative = 0

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-40">
        <svg viewBox="0 0 144 144" className="size-full -rotate-90">
          {leadSources.map((source) => {
            const dash = (source.value / 100) * circumference
            const offset = -cumulative
            cumulative += dash

            return (
              <circle
                key={source.label}
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke={source.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-text-primary text-2xl font-bold tracking-tight">
            1,284
          </span>
          <span className="text-text-secondary text-xs">Total</span>
        </div>
      </div>

      <div className="mt-5 w-full space-y-2.5">
        {leadSources.map((source) => (
          <div
            key={source.label}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: source.color }}
              />
              <span className="text-text-primary">{source.label}</span>
            </div>
            <span className="text-text-primary font-medium">
              {source.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function OrgAdminDashboard() {
  const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([])
  const [loadingLeads, setLoadingLeads] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setLoadingLeads(false)
      return
    }

    axios
      .get("/api/leads", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const all: PendingLead[] = res.data.leads || []
        setPendingLeads(all.filter((lead) => lead.status === "Pending"))
      })
      .catch((err) => {
        console.error(err.response?.data?.message || err.message)
      })
      .finally(() => {
        setLoadingLeads(false)
      })
  }, [])

  return (
    <div className="space-y-6">
      {/* Revenue Bar Chart + Lead Sources Donut */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-text-primary text-base font-semibold">
                Monthly Sales Revenue (INR)
              </h3>
              <p className="text-text-secondary text-xs">
                Closed-won invoice totals from Apr 2026 to Dec 2026
              </p>
            </div>
            <span className="bg-surface-muted border-border text-text-secondary shrink-0 rounded-full border px-3 py-1 text-xs font-medium">
              FY 2026–27
            </span>
          </div>
          <MonthlyRevenueChart />
        </div>

        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-text-primary text-base font-semibold">
              Lead Sources
            </h3>
            <p className="text-text-secondary text-xs">
              Distribution across 1,284 active leads
            </p>
          </div>
          <LeadSourcesDonut />
        </div>
      </div>

      {/* Recent Activities + Upcoming Follow-ups */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-text-primary text-base font-semibold">
              Recent Activities
            </h3>
            <button
              type="button"
              className="text-primary hover:text-primary-dark text-xs font-medium"
            >
              View All
            </button>
          </div>

          <div className="divide-border divide-y">
            {recentActivities.map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                >
                  <item.icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-text-secondary text-sm leading-snug">
                    {item.text}
                  </p>
                  <p className="text-text-secondary/80 mt-0.5 text-xs">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border-border rounded-xl border p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-text-primary text-base font-semibold">
              Upcoming Follow-ups
            </h3>
            <span className="bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium">
              {pendingLeads.length} Pending
            </span>
          </div>

          <div className="divide-border divide-y">
            {loadingLeads &&
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))}

            {!loadingLeads &&
              pendingLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-text-primary truncate text-sm font-medium">
                      {lead.assigned_to_name || "Unassigned"}
                    </p>
                    <p className="text-text-secondary truncate text-xs">
                      {lead.description || "No description"}
                      {lead.created_at
                        ? ` • ${new Date(lead.created_at).toLocaleDateString("en-IN")}`
                        : ""}
                    </p>
                  </div>

                  <span className="bg-warning-container text-warning shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    Pending
                  </span>
                </div>
              ))}

            {!loadingLeads && pendingLeads.length === 0 && (
              <p className="text-text-secondary py-6 text-center text-sm">
                No pending follow-ups.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrgAdminDashboard
