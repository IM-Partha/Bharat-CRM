import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Copy, Eye, KeyRound, Pencil, Search, Trash2, UserPlus } from "lucide-react"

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
import {
  EmployeeModal,
  type EmployeeFormData,
} from "@/components/modal/add new emplyee/EmployeeModal"

interface Employee {
  id: string
  name: string
  email: string
  phone?: string | null
  department?: string | null
  designation?: string | null
  employment_type?: string | null
  joining_date?: string | null
  salary?: number | string | null
}

const formatSalary = (salary?: number | string | null) => {
  if (salary === null || salary === undefined || salary === "") return "—"
  const num = Number(salary)
  if (Number.isNaN(num)) return String(salary)
  return `₹${num.toLocaleString("en-IN")}`
}

const formatDate = (date?: string | null) => {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-IN")
}

export function EmployeesTable() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [viewEmployee, setViewEmployee] = useState<Employee | null>(null)

  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const getInitials = (name: string) =>
    (name || "E")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const res = await axios.get("/api/employees", { headers })
      setEmployees(res.data.employees || [])
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const handleOpenAdd = () => {
    setEditingEmployee(null)
    setOpenModal(true)
  }

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp)
    setOpenModal(true)
  }

  const handleSave = async (data: EmployeeFormData) => {
    try {
      if (editingEmployee) {
        const res = await axios.put(
          `/api/employees/${editingEmployee.id}`,
          data,
          { headers }
        )
        const updated = res.data.employee
        setEmployees((prev) =>
          prev.map((emp) => (emp.id === updated.id ? updated : emp))
        )
        toast.success("Employee updated successfully")
      } else {
        const res = await axios.post("/api/employees", data, { headers })
        setEmployees((prev) => [res.data.employee, ...prev])
        toast.success("Employee added successfully")
      }
      setEditingEmployee(null)
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save employee")
    }
  }

  const handleDelete = async (emp: Employee) => {
    if (!window.confirm(`Delete "${emp.name}"?`)) return
    try {
      await axios.delete(`/api/employees/${emp.id}`, { headers })
      setEmployees((prev) => prev.filter((item) => item.id !== emp.id))
      toast.success("Employee deleted successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete employee")
    }
  }

  const filtered = employees.filter((emp) => {
    const q = search.toLowerCase()
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      (emp.phone || "").toLowerCase().includes(q) ||
      (emp.department || "").toLowerCase().includes(q) ||
      (emp.employment_type || "").toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-4">
      {/* Search + Add Employee + Table Card */}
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

          <Button
            onClick={handleOpenAdd}
            className="bg-primary hover:bg-primary-dark h-9 w-fit shrink-0 rounded-lg text-white"
          >
            <UserPlus className="size-4" />
            <span>Add Employee</span>
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Joining Date</th>
                <th className="px-4 py-3 font-semibold">Salary</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-full" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-40" />
                        </div>
                      </div>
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
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-24 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-surface-muted/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="bg-primary-tint text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                          {getInitials(emp.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-text-primary truncate font-semibold">
                            {emp.name}
                          </p>
                          <p className="text-text-secondary truncate text-xs">
                            {emp.email}
                          </p>
                        </div>
                      </div>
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
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {formatDate(emp.joining_date)}
                    </td>
                    <td className="text-text-primary px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                      {formatSalary(emp.salary)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setViewEmployee(emp)}
                          aria-label="View employee"
                          title="View"
                          className="text-text-secondary hover:bg-surface-muted hover:text-text-primary size-8 rounded-lg"
                        >
                          <Eye className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(emp)}
                          aria-label="Update employee"
                          title="Update"
                          className="text-primary hover:bg-primary-tint hover:text-primary size-8 rounded-lg"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(emp)}
                          aria-label="Delete employee"
                          title="Delete"
                          className="text-danger hover:bg-danger-container hover:text-danger size-8 rounded-lg"
                        >
                          <Trash2 className="size-4" />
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
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-border flex items-center justify-between border-t px-4 py-3 text-xs">
          <p className="text-text-secondary">
            Showing {filtered.length} of {employees.length} employees
          </p>
        </div>
      </div>

      {/* Add / Update Modal */}
      <EmployeeModal
        open={openModal}
        onOpenChange={setOpenModal}
        isEdit={!!editingEmployee}
        initialData={
          editingEmployee
            ? {
                name: editingEmployee.name,
                email: editingEmployee.email,
                mobile: editingEmployee.phone || "",
                department: editingEmployee.department || "",
                designation: editingEmployee.designation || "",
                employmentType: editingEmployee.employment_type || "Full-Time",
                joiningDate: editingEmployee.joining_date
                  ? editingEmployee.joining_date.slice(0, 10)
                  : "",
                salary:
                  editingEmployee.salary != null
                    ? String(editingEmployee.salary)
                    : "",
              }
            : null
        }
        onSubmit={handleSave}
      />

      {/* View Employee Details Modal (shadcn Dialog) */}
      <Dialog
        open={!!viewEmployee}
        onOpenChange={(open) => !open && setViewEmployee(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewEmployee?.name}</DialogTitle>
            <DialogDescription>Employee profile details</DialogDescription>
          </DialogHeader>

          {viewEmployee && (
            <div className="grid gap-3 py-2 text-sm sm:grid-cols-2">
              <DetailItem label="Email" value={viewEmployee.email} />
              <DetailItem label="Mobile (+91)" value={viewEmployee.phone} />
              <DetailItem label="Department" value={viewEmployee.department} />
              <DetailItem
                label="Designation"
                value={viewEmployee.designation}
              />
              <DetailItem label="Type" value={viewEmployee.employment_type} />
              <DetailItem
                label="Joining Date"
                value={formatDate(viewEmployee.joining_date)}
              />
              <DetailItem
                label="Salary (INR)"
                value={formatSalary(viewEmployee.salary)}
                className="sm:col-span-2"
              />

              {/* Login Credentials (safe masked view + quick actions) */}
              <div className="bg-surface-muted/50 border-border flex items-center justify-between gap-2 rounded-lg border px-3 py-2 sm:col-span-2">
                <div className="min-w-0">
                  <p className="text-text-secondary text-[11px] font-medium">
                    Login ID (Email)
                  </p>
                  <p className="text-text-primary mt-0.5 truncate text-sm font-medium">
                    {viewEmployee.email}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(viewEmployee.email)
                    toast.success("Login ID copied")
                  }}
                  className="border-border h-8 shrink-0 gap-1 rounded-lg px-2.5 text-xs"
                >
                  <Copy className="size-3.5" />
                  <span>Copy</span>
                </Button>
              </div>

              <div className="bg-surface-muted/50 border-border flex items-center justify-between gap-2 rounded-lg border px-3 py-2 sm:col-span-2">
                <div className="min-w-0">
                  <p className="text-text-secondary text-[11px] font-medium">
                    Password
                  </p>
                  <p className="text-text-primary mt-0.5 font-mono text-sm font-medium">
                    ••••••••
                  </p>
                  <p className="text-text-secondary text-[10px]">
                    Encrypted (bcrypt) — cannot be viewed, use Reset to set a new one
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const emp = viewEmployee
                    setViewEmployee(null)
                    handleOpenEdit(emp)
                  }}
                  className="border-border text-primary hover:bg-primary-tint hover:text-primary h-8 shrink-0 gap-1 rounded-lg px-2.5 text-xs"
                >
                  <KeyRound className="size-3.5" />
                  <span>Reset</span>
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setViewEmployee(null)}
              className="rounded-lg"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DetailItem({
  label,
  value,
  className = "",
}: {
  label: string
  value?: string | null
  className?: string
}) {
  return (
    <div
      className={`bg-surface-muted/50 border-border rounded-lg border px-3 py-2 ${className}`}
    >
      <p className="text-text-secondary text-[11px] font-medium">{label}</p>
      <p className="text-text-primary mt-0.5 truncate text-sm font-medium">
        {value || "—"}
      </p>
    </div>
  )
}

export default EmployeesTable
