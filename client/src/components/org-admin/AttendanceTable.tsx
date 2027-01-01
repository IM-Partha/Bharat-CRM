import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { CheckCircle2, Clock, LogOut, Search, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

interface AttendanceRow {
  id: string
  employee_name: string
  employee_email: string
  department?: string | null
  designation?: string | null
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

export function AttendanceTable() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [records, setRecords] = useState<AttendanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState("")

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true)
        const query = dateFilter ? `?date=${dateFilter}` : ""
        const res = await axios.get(`/api/attendance${query}`, { headers })
        setRecords(res.data.records || [])
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load attendance records"
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAttendance()
  }, [dateFilter])

  const filtered = records.filter((item) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      item.employee_name.toLowerCase().includes(q) ||
      item.employee_email.toLowerCase().includes(q) ||
      (item.department || "").toLowerCase().includes(q)
    )
  })

  const checkedOutCount = records.filter((r) => Boolean(r.check_out)).length
  const activeCount = records.length - checkedOutCount

  return (
    <div className="space-y-4">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary truncate text-xs font-medium">
              Total
            </span>
            <div className="bg-primary-tint text-primary hidden size-8 items-center justify-center rounded-lg sm:flex">
              <Users className="size-4" />
            </div>
          </div>
          <p className="text-text-primary mt-1 text-xl font-bold sm:mt-2 sm:text-2xl">
            {loading ? "—" : records.length}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary truncate text-xs font-medium">
              Active
            </span>
            <div className="bg-success-container text-success hidden size-8 items-center justify-center rounded-lg sm:flex">
              <Clock className="size-4" />
            </div>
          </div>
          <p className="text-text-primary mt-1 text-xl font-bold sm:mt-2 sm:text-2xl">
            {loading ? "—" : activeCount}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary truncate text-xs font-medium">
              Checked Out
            </span>
            <div className="bg-surface-muted text-text-secondary hidden size-8 items-center justify-center rounded-lg sm:flex">
              <LogOut className="size-4" />
            </div>
          </div>
          <p className="text-text-primary mt-1 text-xl font-bold sm:mt-2 sm:text-2xl">
            {loading ? "—" : checkedOutCount}
          </p>
        </div>
      </div>

      {/* Filters + Table */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-auto"
            />
            {dateFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDateFilter("")}
                className="h-9 rounded-lg text-xs"
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="divide-border divide-y sm:hidden">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2 p-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-48" />
              </div>
            ))}

          {!loading &&
            filtered.map((row) => (
              <div key={row.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-text-primary text-sm font-semibold">
                      {row.employee_name}
                    </p>
                    <p className="text-text-secondary text-xs">
                      {formatDate(row.date)}
                    </p>
                  </div>
                  <span className="bg-success-container text-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    <CheckCircle2 className="size-3" />
                    {row.status}
                  </span>
                </div>
                <div className="text-text-secondary flex items-center justify-between text-xs">
                  <span>In: {formatTime(row.check_in)}</span>
                  <span>Out: {formatTime(row.check_out)}</span>
                </div>
              </div>
            ))}

          {!loading && filtered.length === 0 && (
            <p className="text-text-secondary px-4 py-8 text-center text-sm">
              No attendance records found.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee</th>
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
                      <Skeleton className="h-4 w-32" />
                    </td>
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
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-surface-muted/40">
                    <td className="px-4 py-3.5">
                      <p className="text-text-primary font-semibold">
                        {row.employee_name}
                      </p>
                      <p className="text-text-secondary text-xs">
                        {row.department || row.employee_email}
                      </p>
                    </td>
                    <td className="text-text-primary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatDate(row.date)}
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatTime(row.check_in)}
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatTime(row.check_out)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No attendance records found.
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

export default AttendanceTable
