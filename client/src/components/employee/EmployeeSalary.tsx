import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Calendar, IndianRupee, Wallet } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

interface SalaryDetails {
  id: string
  name: string
  email: string
  department?: string | null
  designation?: string | null
  employment_type?: string | null
  joining_date?: string | null
  salary?: number | string | null
}

const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—"

export function EmployeeSalary() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [details, setDetails] = useState<SalaryDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSalary = async () => {
      try {
        setLoading(true)
        const res = await axios.get("/api/employees/my-salary", { headers })
        setDetails(res.data.salary || null)
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load salary details"
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSalary()
  }, [])

  const monthlySalary = Number(details?.salary) || 0
  const annualSalary = monthlySalary * 12

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary text-xs font-medium">
              Monthly Salary
            </span>
            <span className="bg-primary-tint text-primary flex size-8 items-center justify-center rounded-lg">
              <IndianRupee className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-2 text-2xl font-bold tracking-tight">
            {loading ? (
              <Skeleton className="h-8 w-28" />
            ) : monthlySalary > 0 ? (
              formatINR(monthlySalary)
            ) : (
              "—"
            )}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary text-xs font-medium">
              Annual Package
            </span>
            <span className="bg-success-container text-success flex size-8 items-center justify-center rounded-lg">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-2 text-2xl font-bold tracking-tight">
            {loading ? (
              <Skeleton className="h-8 w-32" />
            ) : annualSalary > 0 ? (
              formatINR(annualSalary)
            ) : (
              "—"
            )}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary text-xs font-medium">
              Joining Date
            </span>
            <span className="bg-warning-container text-warning flex size-8 items-center justify-center rounded-lg">
              <Calendar className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-2 text-2xl font-bold tracking-tight">
            {loading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              formatDate(details?.joining_date)
            )}
          </p>
        </div>
      </div>

      {/* Compensation Details */}
      <div className="bg-surface border-border rounded-xl border p-4 shadow-xs sm:p-5">
        <h3 className="text-text-primary text-base font-semibold">
          Salary Details
        </h3>
        <p className="text-text-secondary mt-0.5 text-xs">
          Your current employment and compensation information.
        </p>

        {loading ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="border-border bg-surface-muted/40 rounded-lg border p-3">
              <p className="text-text-secondary text-xs">Employee Name</p>
              <p className="text-text-primary mt-1 text-sm font-semibold">
                {details?.name || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-3">
              <p className="text-text-secondary text-xs">Employment Type</p>
              <p className="text-text-primary mt-1 text-sm font-semibold">
                {details?.employment_type || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-3">
              <p className="text-text-secondary text-xs">Department</p>
              <p className="text-text-primary mt-1 text-sm font-semibold">
                {details?.department || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-3">
              <p className="text-text-secondary text-xs">Designation</p>
              <p className="text-text-primary mt-1 text-sm font-semibold">
                {details?.designation || "—"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeSalary
