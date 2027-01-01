import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { CheckCircle2, ClipboardList, Clock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

interface EmployeeLead {
  id: string
  description?: string | null
  status: "Pending" | "Completed"
  created_at?: string
}

export function EmployeeDashboard() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [leads, setLeads] = useState<EmployeeLead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMyLeads = async () => {
      try {
        setLoading(true)
        const res = await axios.get("/api/leads/my-leads", { headers })
        setLeads(res.data.leads || [])
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to load your leads")
      } finally {
        setLoading(false)
      }
    }

    fetchMyLeads()
  }, [])

  const toggleStatus = async (lead: EmployeeLead) => {
    const newStatus = lead.status === "Pending" ? "Completed" : "Pending"
    try {
      await axios.patch(
        `/api/leads/my-leads/${lead.id}/status`,
        { status: newStatus },
        { headers }
      )
      setLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id ? { ...item, status: newStatus } : item
        )
      )
      toast.success(`Lead marked as ${newStatus}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update status")
    }
  }

  const totalCount = leads.length
  const pendingCount = leads.filter((l) => l.status === "Pending").length
  const completedCount = totalCount - pendingCount

  const formatDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "—"

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 3 KPI Cards — compact 3-column grid on mobile too */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <p className="text-text-secondary truncate text-[11px] font-medium sm:text-sm">
              Assigned
            </p>
            <span className="bg-primary-tint text-primary hidden size-8 shrink-0 items-center justify-center rounded-lg sm:flex">
              <ClipboardList className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-1.5 text-2xl font-bold tracking-tight sm:mt-3 sm:text-3xl">
            {loading ? <Skeleton className="h-8 w-8" /> : totalCount}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <p className="text-text-secondary truncate text-[11px] font-medium sm:text-sm">
              Pending
            </p>
            <span className="bg-warning-container text-warning hidden size-8 shrink-0 items-center justify-center rounded-lg sm:flex">
              <Clock className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-1.5 text-2xl font-bold tracking-tight sm:mt-3 sm:text-3xl">
            {loading ? <Skeleton className="h-8 w-8" /> : pendingCount}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <p className="text-text-secondary truncate text-[11px] font-medium sm:text-sm">
              Completed
            </p>
            <span className="bg-success-container text-success hidden size-8 shrink-0 items-center justify-center rounded-lg sm:flex">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-1.5 text-2xl font-bold tracking-tight sm:mt-3 sm:text-3xl">
            {loading ? <Skeleton className="h-8 w-8" /> : completedCount}
          </p>
        </div>
      </div>

      {/* My Assigned Leads */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border border-b px-4 py-3.5 sm:px-5 sm:py-4">
          <h3 className="text-text-primary text-base font-semibold">
            My Assigned Leads
          </h3>
          <p className="text-text-secondary text-xs">
            Only leads assigned to your account are shown here.
          </p>
        </div>

        {/* Mobile Card View (no horizontal scroll) */}
        <div className="divide-border divide-y sm:hidden">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2.5 p-4">
                <Skeleton className="h-4 w-3/4" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            ))}

          {!loading &&
            leads.map((lead) => (
              <div key={lead.id} className="space-y-3 p-4">
                <p className="text-text-primary text-sm font-medium">
                  {lead.description || "—"}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={
                      lead.status === "Completed"
                        ? "bg-success-container text-success rounded-full px-2.5 py-0.5 font-medium"
                        : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 font-medium"
                    }
                  >
                    {lead.status}
                  </span>
                  <span className="text-text-secondary">
                    {formatDate(lead.created_at)}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleStatus(lead)}
                  className={
                    lead.status === "Pending"
                      ? "border-border text-success hover:bg-success-container hover:text-success h-9 w-full rounded-lg text-xs font-medium"
                      : "border-border text-warning hover:bg-warning-container hover:text-warning h-9 w-full rounded-lg text-xs font-medium"
                  }
                >
                  {lead.status === "Pending"
                    ? "Mark Completed"
                    : "Mark Pending"}
                </Button>
              </div>
            ))}

          {!loading && leads.length === 0 && (
            <p className="text-text-secondary px-4 py-8 text-center text-sm">
              No leads assigned to you yet.
            </p>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Assigned On</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-52" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-28 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface-muted/40">
                    <td className="text-text-primary px-4 py-3.5 text-sm">
                      {lead.description || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={
                          lead.status === "Completed"
                            ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                            : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium"
                        }
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatDate(lead.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleStatus(lead)}
                        className={
                          lead.status === "Pending"
                            ? "border-border text-success hover:bg-success-container hover:text-success h-8 rounded-lg px-3 text-xs font-medium"
                            : "border-border text-warning hover:bg-warning-container hover:text-warning h-8 rounded-lg px-3 text-xs font-medium"
                        }
                      >
                        {lead.status === "Pending"
                          ? "Mark Completed"
                          : "Mark Pending"}
                      </Button>
                    </td>
                  </tr>
                ))}

              {!loading && leads.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No leads assigned to you yet.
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

export default EmployeeDashboard
