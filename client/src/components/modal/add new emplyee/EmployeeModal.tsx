import { useEffect, useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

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

export interface EmployeeFormData {
  name: string
  email: string
  password?: string
  mobile: string
  department: string
  designation: string
  employmentType: string
  joiningDate: string
  salary: string
}

interface EmployeeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: EmployeeFormData | null
  isEdit?: boolean
  onSubmit: (data: EmployeeFormData) => void
}

const emptyForm: EmployeeFormData = {
  name: "",
  email: "",
  password: "",
  mobile: "",
  department: "",
  designation: "",
  employmentType: "Full-Time",
  joiningDate: "",
  salary: "",
}

const employmentTypes = ["Full-Time", "Part-Time", "Contract", "Intern"]

export function EmployeeModal({
  open,
  onOpenChange,
  initialData,
  isEdit = false,
  onSubmit,
}: EmployeeModalProps) {
  const [form, setForm] = useState<EmployeeFormData>(emptyForm)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...initialData, password: "" } : emptyForm)
      setShowPassword(false)
    }
  }, [open, initialData])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit(form)
    onOpenChange(false)
    setForm(emptyForm)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Update Employee" : "Add Employee"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Edit employee details and save changes."
              : "Enter details to add a new team member."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Full Name <span className="text-danger">*</span>
              </label>
              <Input
                required
                placeholder="e.g. Priya Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Email <span className="text-danger">*</span>
              </label>
              <Input
                type="email"
                required
                placeholder="priya@company.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Mobile (+91)
              </label>
              <Input
                type="tel"
                placeholder="+91 98230 11224"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Type
              </label>
              <select
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value })
                }
                className="border-input bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
              >
                {employmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Department
              </label>
              <Input
                placeholder="e.g. Enterprise Sales"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Designation
              </label>
              <Input
                placeholder="e.g. Sales Executive"
                value={form.designation}
                onChange={(e) =>
                  setForm({ ...form, designation: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Joining Date
              </label>
              <Input
                type="date"
                value={form.joiningDate}
                onChange={(e) =>
                  setForm({ ...form, joiningDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Salary (INR)
              </label>
              <Input
                type="number"
                min="0"
                placeholder="e.g. 35000"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-text-primary block text-xs font-medium">
              Login Password{" "}
              {!isEdit && <span className="text-danger">*</span>}
              {isEdit && (
                <span className="text-text-secondary font-normal">
                  (leave blank to keep current)
                </span>
              )}
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                required={!isEdit}
                minLength={6}
                placeholder={
                  isEdit
                    ? "Enter new password to change"
                    : "Min. 6 characters (login password)"
                }
                value={form.password || ""}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-text-secondary hover:text-text-primary absolute top-1/2 right-3 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary-dark text-white"
            >
              {isEdit ? "Save Changes" : "Add Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default EmployeeModal
