import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { CheckCircle2, Clock, LogIn, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

interface AttendanceRecord {
  id: string
  date: string
  check_in: string | null
  check_out: string | null
  status: string
}

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—"

const formatTime = (timestamp?: string | null) =>
  timestamp
    ? new Date(timestamp).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "—"

const todayLabel = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
})

export function EmployeeAttendance() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [today, setToday] = useState<AttendanceRecord | null>(null)
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [confirmCheckOutOpen, setConfirmCheckOutOpen] = useState(false)

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true)
        const res = await axios.get("/api/attendance/my-attendance", {
          headers,
        })
        setToday(res.data.today || null)
        setRecords(res.data.records || [])
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to load attendance")
      } finally {
        setLoading(false)
      }
    }

    fetchAttendance()
  }, [])

  const handleCheckIn = async () => {
    try {
      setSubmitting(true)
      const res = await axios.post("/api/attendance/check-in", {}, { headers })
      const newRecord: AttendanceRecord = res.data.record
      setToday(newRecord)
      setRecords((prev) => [newRecord, ...prev])
      toast.success("Checked in successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to check in")
    } finally {
      setSubmitting(false)
    }
  }

  const handleCheckOut = async () => {
    try {
      setSubmitting(true)
      const res = await axios.post("/api/attendance/check-out", {}, { headers })
      const updated: AttendanceRecord = res.data.record
      setToday(updated)
      setRecords((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      setConfirmCheckOutOpen(false)
      toast.success("Checked out successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to check out")
    } finally {
      setSubmitting(false)
    }
  }

  const hasCheckedIn = Boolean(today?.check_in)
  const hasCheckedOut = Boolean(today?.check_out)

  return (
    <div className="space-y-4">
      {/* Today's Check-In / Check-Out Card */}
      <div className="bg-surface border-border rounded-xl border p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="bg-primary-tint text-primary flex size-8 items-center justify-center rounded-lg">
                <Clock className="size-4" />
              </div>
              <div>
                <h3 className="text-text-primary text-base font-semibold">
                  Today&apos;s Attendance
                </h3>
                <p className="text-text-secondary text-xs">{todayLabel}</p>
              </div>
            </div>

            {!loading && (
              <div className="text-text-secondary mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span>
                  Check In:{" "}
                  <strong className="text-text-primary">
                    {formatTime(today?.check_in)}
                  </strong>
                </span>
                <span>
                  Check Out:{" "}
                  <strong className="text-text-primary">
                    {formatTime(today?.check_out)}
                  </strong>
                </span>
                {hasCheckedIn && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${
                      hasCheckedOut
                        ? "bg-success-container text-success"
                        : "bg-primary-tint text-primary"
                    }`}
                  >
                    {hasCheckedOut ? "Completed" : "Present"}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              disabled={loading || submitting || hasCheckedIn}
              onClick={handleCheckIn}
              className="bg-primary hover:bg-primary-dark h-9 flex-1 rounded-lg text-white sm:flex-none"
            >
              <LogIn className="size-4" />
              <span>{hasCheckedIn ? "Checked In" : "Check In"}</span>
            </Button>
            <Button
              variant="outline"
              disabled={loading || submitting || !hasCheckedIn || hasCheckedOut}
              onClick={() => setConfirmCheckOutOpen(true)}
              className="border-border text-text-primary hover:bg-surface-muted h-9 flex-1 rounded-lg sm:flex-none"
            >
              <LogOut className="size-4" />
              <span>{hasCheckedOut ? "Checked Out" : "Check Out"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border border-b p-4">
          <h3 className="text-text-primary text-base font-semibold">
            Attendance History
          </h3>
          <p className="text-text-secondary text-xs">
            Your daily check-in and check-out records.
          </p>
        </div>

        {/* Mobile Card List */}
        <div className="divide-border divide-y sm:hidden">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2 p-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3.5 w-44" />
              </div>
            ))}

          {!loading &&
            records.map((record) => (
              <div key={record.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-primary text-sm font-semibold">
                    {formatDate(record.date)}
                  </span>
                  <span className="bg-success-container text-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    <CheckCircle2 className="size-3" />
                    {record.status}
                  </span>
                </div>
                <div className="text-text-secondary flex items-center justify-between text-xs">
                  <span>In: {formatTime(record.check_in)}</span>
                  <span>Out: {formatTime(record.check_out)}</span>
                </div>
              </div>
            ))}

          {!loading && records.length === 0 && (
            <p className="text-text-secondary px-4 py-8 text-center text-sm">
              No attendance records yet.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Check In</th>
                <th className="px-4 py-3 font-semibold">Check Out</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-24" />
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
                  </tr>
                ))}

              {!loading &&
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-surface-muted/40">
                    <td className="text-text-primary px-4 py-3.5 font-medium whitespace-nowrap">
                      {formatDate(record.date)}
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatTime(record.check_in)}
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatTime(record.check_out)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium">
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}

              {!loading && records.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No attendance records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Check Out Modal */}
      <Dialog open={confirmCheckOutOpen} onOpenChange={setConfirmCheckOutOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Check Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to check out for today? You won&apos;t be
              able to check in again until tomorrow.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmCheckOutOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={handleCheckOut}
              className="bg-primary hover:bg-primary-dark text-white"
            >
              {submitting ? "Checking Out..." : "Yes, Check Out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EmployeeAttendance
