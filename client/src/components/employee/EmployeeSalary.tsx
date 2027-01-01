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

interface PaymentRecord {
  id: string
  month: string
  amount: number | string
  payment_mode: string
  status: "Paid" | "Pending"
  paid_at?: string | null
  updated_at?: string | null
}

const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—"

const formatMonth = (month?: string | null) => {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return month || "—"
  const [year, m] = month.split("-")
  return new Date(Number(year), Number(m) - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  })
}

export function EmployeeSalary() {
  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const [details, setDetails] = useState<SalaryDetails | null>(null)
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSalaryData = async () => {
      try {
        setLoading(true)
        const [salaryRes, paymentsRes] = await Promise.all([
          axios.get("/api/employees/my-salary", { headers }),
          axios.get("/api/payroll/my-payments", { headers }),
        ])
        setDetails(salaryRes.data.salary || null)
        setPayments(paymentsRes.data.payments || [])
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load salary details"
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSalaryData()
  }, [])

  const monthlySalary = Number(details?.salary) || 0
  const annualSalary = monthlySalary * 12

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary truncate text-xs font-medium">
              Monthly Salary
            </span>
            <span className="bg-primary-tint text-primary hidden size-8 items-center justify-center rounded-lg sm:flex">
              <IndianRupee className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-1 text-lg font-bold tracking-tight sm:mt-2 sm:text-2xl">
            {loading ? (
              <Skeleton className="h-7 w-24 sm:h-8 sm:w-28" />
            ) : monthlySalary > 0 ? (
              formatINR(monthlySalary)
            ) : (
              "—"
            )}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-3 shadow-xs sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary truncate text-xs font-medium">
              Annual Package
            </span>
            <span className="bg-success-container text-success hidden size-8 items-center justify-center rounded-lg sm:flex">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-1 text-lg font-bold tracking-tight sm:mt-2 sm:text-2xl">
            {loading ? (
              <Skeleton className="h-7 w-24 sm:h-8 sm:w-32" />
            ) : annualSalary > 0 ? (
              formatINR(annualSalary)
            ) : (
              "—"
            )}
          </p>
        </div>

        <div className="bg-surface border-border col-span-2 flex items-center justify-between rounded-xl border p-3 shadow-xs sm:col-span-1 sm:block sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary text-xs font-medium">
              Joining Date
            </span>
            <span className="bg-warning-container text-warning hidden size-8 items-center justify-center rounded-lg sm:flex">
              <Calendar className="size-4" />
            </span>
          </div>
          <p className="text-text-primary text-sm font-bold tracking-tight sm:mt-2 sm:text-2xl">
            {loading ? (
              <Skeleton className="h-5 w-24 sm:h-8 sm:w-28" />
            ) : (
              formatDate(details?.joining_date)
            )}
          </p>
        </div>
      </div>

      {/* Compensation Details */}
      <div className="bg-surface border-border rounded-xl border p-3.5 shadow-xs sm:p-5">
        <h3 className="text-text-primary text-sm font-semibold sm:text-base">
          Salary Details
        </h3>

        {loading ? (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg sm:h-16" />
            ))}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
            <div className="border-border bg-surface-muted/40 rounded-lg border p-2.5 sm:p-3">
              <p className="text-text-secondary text-[11px] sm:text-xs">
                Employee Name
              </p>
              <p className="text-text-primary mt-0.5 truncate text-xs font-semibold sm:mt-1 sm:text-sm">
                {details?.name || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-2.5 sm:p-3">
              <p className="text-text-secondary text-[11px] sm:text-xs">
                Employment Type
              </p>
              <p className="text-text-primary mt-0.5 truncate text-xs font-semibold sm:mt-1 sm:text-sm">
                {details?.employment_type || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-2.5 sm:p-3">
              <p className="text-text-secondary text-[11px] sm:text-xs">
                Department
              </p>
              <p className="text-text-primary mt-0.5 truncate text-xs font-semibold sm:mt-1 sm:text-sm">
                {details?.department || "—"}
              </p>
            </div>
            <div className="border-border bg-surface-muted/40 rounded-lg border p-2.5 sm:p-3">
              <p className="text-text-secondary text-[11px] sm:text-xs">
                Designation
              </p>
              <p className="text-text-primary mt-0.5 truncate text-xs font-semibold sm:mt-1 sm:text-sm">
                {details?.designation || "—"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border border-b p-4">
          <h3 className="text-text-primary text-base font-semibold">
            Salary Payment History
          </h3>
        </div>

        {/* Mobile Card List */}
        <div className="divide-border divide-y sm:hidden">
          {loading &&
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="space-y-2 p-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3.5 w-44" />
              </div>
            ))}

          {!loading &&
            payments.map((payment) => {
              const isPaid = payment.status === "Paid"
              const amount = Number(payment.amount) || 0
              return (
                <div key={payment.id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-text-primary text-sm font-semibold">
                        {formatINR(amount)}
                      </p>
                      <p className="text-text-secondary text-xs">
                        {payment.paid_at
                          ? formatDate(payment.paid_at)
                          : formatMonth(payment.month)}
                      </p>
                    </div>
                    <span
                      className={
                        isPaid
                          ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                          : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium"
                      }
                    >
                      {payment.status}
                    </span>
                  </div>
                  <div className="text-text-secondary flex items-center justify-between text-xs">
                    <span>Month: {formatMonth(payment.month)}</span>
                    <span>Mode: {payment.payment_mode}</span>
                  </div>
                </div>
              )
            })}

          {!loading && payments.length === 0 && (
            <p className="text-text-secondary px-4 py-8 text-center text-sm">
              No salary payments recorded yet.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Payment Mode</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 2 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-16" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                payments.map((payment) => {
                  const isPaid = payment.status === "Paid"
                  const amount = Number(payment.amount) || 0
                  return (
                    <tr key={payment.id} className="hover:bg-surface-muted/40">
                      <td className="text-text-primary px-4 py-3.5 text-xs font-medium whitespace-nowrap">
                        {payment.paid_at
                          ? formatDate(payment.paid_at)
                          : formatMonth(payment.month)}
                      </td>
                      <td className="text-text-primary px-4 py-3.5 font-semibold whitespace-nowrap">
                        {formatINR(amount)}
                      </td>
                      <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                        {payment.payment_mode}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={
                            isPaid
                              ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                              : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium"
                          }
                        >
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}

              {!loading && payments.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No salary payments recorded yet.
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

export default EmployeeSalary
