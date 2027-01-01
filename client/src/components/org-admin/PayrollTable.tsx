import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { CheckCircle2, IndianRupee, Search, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

interface PayrollEmployee {
  id: string
  name: string
  email: string
  department?: string | null
  designation?: string | null
  employment_type?: string | null
  salary?: number | string | null
  payment_mode?: PaymentMethod
  status?: "Paid" | "Pending"
  paid_at?: string | null
  month?: string
}

const paymentMethods = ["UPI", "Cheque", "NEFT"] as const
type PaymentMethod = (typeof paymentMethods)[number]

const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

export function PayrollTable() {
  const token = localStorage.getItem("token")
  const [employees, setEmployees] = useState<PayrollEmployee[]>([])
  const [month, setMonth] = useState("")
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [methods, setMethods] = useState<Record<string, PaymentMethod>>({})

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    axios
      .get("/api/payroll", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const list: PayrollEmployee[] = res.data.employees || []
        setEmployees(list)
        setMonth(res.data.month || "")
        const initialMethods: Record<string, PaymentMethod> = {}
        list.forEach((emp) => {
          initialMethods[emp.id] =
            emp.payment_mode && paymentMethods.includes(emp.payment_mode)
              ? emp.payment_mode
              : "UPI"
        })
        setMethods(initialMethods)
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to load payroll")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [token])

  const togglePaid = async (emp: PayrollEmployee) => {
    const isPaid = emp.status === "Paid"
    const nextStatus: "Paid" | "Pending" = isPaid ? "Pending" : "Paid"
    const paymentMode: PaymentMethod = methods[emp.id] || "UPI"

    try {
      setUpdatingId(emp.id)
      const res = await axios.post(
        "/api/payroll/pay",
        {
          employeeId: emp.id,
          paymentMode,
          status: nextStatus,
          month: month || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const saved = res.data.payment
      setEmployees((prev) =>
        prev.map((item) =>
          item.id === emp.id
            ? {
                ...item,
                status: saved.status,
                payment_mode: saved.payment_mode,
                paid_at: saved.paid_at,
              }
            : item
        )
      )
      toast.success(
        res.data.message ||
          `Marked ${emp.name}'s salary as ${nextStatus}`
      )
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to update salary status"
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = employees.filter((emp) => {
    const q = search.toLowerCase()
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      (emp.department || "").toLowerCase().includes(q)
    )
  })

  const totalPayroll = employees.reduce(
    (sum, emp) => sum + (Number(emp.salary) || 0),
    0
  )
  const paidCount = employees.filter((emp) => emp.status === "Paid").length

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Total Employees
            </p>
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Users className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? <Skeleton className="h-9 w-12" /> : employees.length}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Monthly Payroll
            </p>
            <span className="bg-warning-container text-warning flex size-9 items-center justify-center rounded-lg">
              <IndianRupee className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? (
              <Skeleton className="h-9 w-32" />
            ) : (
              formatINR(totalPayroll)
            )}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">Paid</p>
            <span className="bg-success-container text-success flex size-9 items-center justify-center rounded-lg">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? (
              <Skeleton className="h-9 w-12" />
            ) : (
              `${paidCount} / ${employees.length}`
            )}
          </p>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              type="search"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border bg-surface-muted/40 h-9 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Salary (INR)</th>
                <th className="px-4 py-3 font-semibold">Payment Mode</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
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
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-8 w-24 rounded-md" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-24 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                filtered.map((emp) => {
                  const isPaid = emp.status === "Paid"
                  const isUpdating = updatingId === emp.id
                  const salary = Number(emp.salary) || 0
                  return (
                    <tr key={emp.id} className="hover:bg-surface-muted/40">
                      <td className="px-4 py-3.5">
                        <p className="text-text-primary font-semibold">
                          {emp.name}
                        </p>
                        <p className="text-text-secondary text-xs">
                          {emp.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-text-primary text-xs font-medium">
                          {emp.department || "—"}
                        </p>
                        <p className="text-text-secondary text-[11px]">
                          {emp.designation || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="bg-primary-tint text-primary rounded-full px-2.5 py-0.5 text-xs font-medium">
                          {emp.employment_type || "—"}
                        </span>
                      </td>
                      <td className="text-text-primary px-4 py-3.5 font-semibold whitespace-nowrap">
                        {salary > 0 ? formatINR(salary) : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={methods[emp.id] || "UPI"}
                          onChange={(e) =>
                            setMethods((prev) => ({
                              ...prev,
                              [emp.id]: e.target.value as PaymentMethod,
                            }))
                          }
                          className="border-input bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-8 rounded-md border px-2 text-xs outline-none focus-visible:ring-[3px]"
                        >
                          {paymentMethods.map((method) => (
                            <option key={method} value={method}>
                              {method}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={
                            isPaid
                              ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                              : "bg-warning-container text-warning rounded-full px-2.5 py-0.5 text-xs font-medium"
                          }
                        >
                          {isPaid ? "Paid" : "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isUpdating}
                          onClick={() => togglePaid(emp)}
                          className={
                            isPaid
                              ? "border-border text-warning hover:bg-warning-container hover:text-warning h-8 rounded-lg px-3 text-xs font-medium"
                              : "border-border text-success hover:bg-success-container hover:text-success h-8 rounded-lg px-3 text-xs font-medium"
                          }
                        >
                          {isUpdating
                            ? "Saving..."
                            : isPaid
                              ? "Mark Pending"
                              : "Mark Paid"}
                        </Button>
                      </td>
                    </tr>
                  )
                })}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No employees found.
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

export default PayrollTable
