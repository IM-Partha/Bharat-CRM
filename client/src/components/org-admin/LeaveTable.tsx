import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Check, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type LeaveStatus = "Pending" | "Approved" | "Rejected"

interface LeaveRequest {
  id: string
  employee_name: string
  reason: string
  from_date: string
  to_date: string
  status: LeaveStatus
}

const statusFilters: ("All" | LeaveStatus)[] = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
]

const statusBadgeClass: Record<LeaveStatus, string> = {
  Pending: "bg-warning-container text-warning",
  Approved: "bg-success-container text-success",
  Rejected: "bg-danger-container text-danger",
}

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—"

export function LeaveTable() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"All" | LeaveStatus>("All")

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        setLoading(true)
        const res = await axios.get("/api/leaves", { headers })
        setLeaves(res.data.leaves || [])
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load leave requests"
        )
      } finally {
        setLoading(false)
      }
    }

    fetchLeaves()
  }, [])

  const updateStatus = async (id: string, status: "Approved" | "Rejected") => {
    try {
      await axios.patch(`/api/leaves/${id}/status`, { status }, { headers })
      setLeaves((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      )
      toast.success(`Leave request ${status.toLowerCase()}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update leave status")
    }
  }

  const filtered = leaves.filter(
    (item) => filter === "All" || item.status === filter
  )

  return (
    <div className="space-y-4">
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        {/* Filter Pills */}
        <div className="border-border flex flex-wrap items-center gap-2 border-b p-4">
          {statusFilters.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={
                filter === status
                  ? "bg-primary rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                  : "bg-surface-muted text-text-secondary hover:text-text-primary rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              }
            >
              {status === "All" ? `All (${leaves.length})` : status}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee Name</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold">From Date</th>
                <th className="px-4 py-3 font-semibold">To Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-44" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-36 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                filtered.map((leave) => (
                  <tr key={leave.id} className="hover:bg-surface-muted/40">
                    <td className="text-text-primary px-4 py-3.5 font-semibold">
                      {leave.employee_name}
                    </td>
                    <td className="text-text-secondary max-w-xs px-4 py-3.5 text-xs">
                      {leave.reason}
                    </td>
                    <td className="text-text-primary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatDate(leave.from_date)}
                    </td>
                    <td className="text-text-primary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatDate(leave.to_date)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass[leave.status]}`}
                      >
                        {leave.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={leave.status === "Approved"}
                          onClick={() => updateStatus(leave.id, "Approved")}
                          className="border-border text-success hover:bg-success-container hover:text-success h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                        >
                          <Check className="size-3.5" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={leave.status === "Rejected"}
                          onClick={() => updateStatus(leave.id, "Rejected")}
                          className="border-border text-danger hover:bg-danger-container hover:text-danger h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                        >
                          <X className="size-3.5" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No leave requests found.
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

export default LeaveTable
