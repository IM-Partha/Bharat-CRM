import { useEffect, useState, type FormEvent } from "react"
import axios from "axios"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export type LeadStatus = "Completed" | "Pending"

export interface LeadFormData {
  assignedTo: string
  status: LeadStatus
  description: string
}

interface LeadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: LeadFormData | null
  isEdit?: boolean
  onSubmit: (data: LeadFormData) => void
}

const emptyForm: LeadFormData = {
  assignedTo: "",
  status: "Pending",
  description: "",
}

export function LeadModal({
  open,
  onOpenChange,
  initialData,
  isEdit = false,
  onSubmit,
}: LeadModalProps) {
  const [form, setForm] = useState<LeadFormData>(emptyForm)
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    if (!open) return

    setForm(initialData || emptyForm)

    const token = localStorage.getItem("token")
    if (!token) return

    axios
      .get("/api/employees", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setEmployees(res.data.employees || [])
      })
      .catch((err) => {
        console.error(err.response?.data?.message || err.message)
      })
  }, [open, initialData])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit(form)
    onOpenChange(false)
    setForm(emptyForm)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Update Lead" : "Add New Lead"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Edit lead details and save changes."
              : "Assign a lead to an employee with status and description."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-text-primary block text-xs font-medium">
              Assigned To <span className="text-danger">*</span>
            </label>
            <select
              required
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              className="border-input bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-text-primary block text-xs font-medium">
              Status <span className="text-text-secondary font-normal">(optional)</span>
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as LeadStatus })
              }
              className="border-input bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-text-primary block text-xs font-medium">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Notes or requirements..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="border-input bg-surface text-text-primary placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
            />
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
              {isEdit ? "Save Changes" : "Add Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default LeadModal
