import { useEffect, useState, type FormEvent } from "react"
import axios from "axios"
import { toast } from "sonner"
import { CalendarPlus, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

type LeaveStatus = "Pending" | "Approved" | "Rejected"

interface LeaveItem {
  id: string
  reason: string
  from_date: string
  to_date: string
  status: LeaveStatus
  created_at?: string
}

const statusBadgeClass: Record<LeaveStatus, string> = {
  Pending: "bg-warning-container text-warning",
  Approved: "bg-success-container text-success",
  Rejected: "bg-danger-container text-danger",
}

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—"

const emptyForm = {
  reason: "",
  fromDate: "",
  toDate: "",
}

export function EmployeeLeave() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [leaves, setLeaves] = useState<LeaveItem[]>([])
  const [loading, setLoading] = useState(true)
  const [openModal, setOpenModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    const fetchMyLeaves = async () => {
      try {
        setLoading(true)
        const res = await axios.get("/api/leaves/my-leaves", { headers })
        setLeaves(res.data.leaves || [])
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to load leaves")
      } finally {
        setLoading(false)
      }
    }

    fetchMyLeaves()
  }, [])

  const openAddModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setOpenModal(true)
  }

  const openEditModal = (leave: LeaveItem) => {
    setEditingId(leave.id)
    setForm({
      reason: leave.reason,
      fromDate: leave.from_date ? leave.from_date.slice(0, 10) : "",
      toDate: leave.to_date ? leave.to_date.slice(0, 10) : "",
    })
    setOpenModal(true)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      if (editingId) {
        const res = await axios.put(`/api/leaves/${editingId}`, form, {
          headers,
        })
        const updated = res.data.leave
        setLeaves((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        )
        toast.success("Leave request updated")
      } else {
        const res = await axios.post("/api/leaves", form, { headers })
        setLeaves((prev) => [res.data.leave, ...prev])
        toast.success("Leave request submitted")
      }
      setForm(emptyForm)
      setEditingId(null)
      setOpenModal(false)
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save leave request")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (leave: LeaveItem) => {
    if (!window.confirm("Delete this leave request?")) return
    try {
      await axios.delete(`/api/leaves/${leave.id}`, { headers })
      setLeaves((prev) => prev.filter((item) => item.id !== leave.id))
      toast.success("Leave request deleted")
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to delete leave request"
      )
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex items-center justify-between gap-3 border-b p-4">
          <div>
            <h3 className="text-text-primary text-base font-semibold">
              My Leave Requests
            </h3>
            <p className="text-text-secondary text-xs">
              Apply for leave and track approval status.
            </p>
          </div>
          <Button
            onClick={openAddModal}
            className="bg-primary hover:bg-primary-dark h-9 shrink-0 rounded-lg text-white"
          >
            <CalendarPlus className="size-4" />
            <span>Apply Leave</span>
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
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
                      <Skeleton className="h-4 w-48" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-20 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                leaves.map((leave) => {
                  const isPending = leave.status === "Pending"
                  return (
                    <tr key={leave.id} className="hover:bg-surface-muted/40">
                      <td className="text-text-primary px-4 py-3.5 text-sm">
                        {leave.reason}
                      </td>
                      <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                        {formatDate(leave.from_date)}
                      </td>
                      <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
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
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={!isPending}
                            onClick={() => openEditModal(leave)}
                            aria-label="Edit leave"
                            title={
                              isPending ? "Edit" : "Cannot edit processed leave"
                            }
                            className="text-primary hover:bg-primary-tint hover:text-primary size-8 rounded-lg"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={!isPending}
                            onClick={() => handleDelete(leave)}
                            aria-label="Delete leave"
                            title={
                              isPending
                                ? "Delete"
                                : "Cannot delete processed leave"
                            }
                            className="text-danger hover:bg-danger-container hover:text-danger size-8 rounded-lg"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

              {!loading && leaves.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No leave requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply / Edit Leave Modal */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Leave Request" : "Apply for Leave"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update your pending leave request."
                : "Submit a leave request for your organization admin to review."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-text-primary block text-xs font-medium">
                  From Date <span className="text-danger">*</span>
                </label>
                <Input
                  type="date"
                  required
                  value={form.fromDate}
                  onChange={(e) =>
                    setForm({ ...form, fromDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-text-primary block text-xs font-medium">
                  To Date <span className="text-danger">*</span>
                </label>
                <Input
                  type="date"
                  required
                  min={form.fromDate || undefined}
                  value={form.toDate}
                  onChange={(e) => setForm({ ...form, toDate: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Reason <span className="text-danger">*</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="Reason for leave..."
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="border-input bg-surface text-text-primary placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary-dark text-white"
              >
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EmployeeLeave
