import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  LeadModal,
  type LeadFormData,
  type LeadStatus,
} from "@/components/modal/Lead/LeadModal"

interface Lead {
  id: string
  assigned_to: string | null
  assigned_to_name?: string | null
  description?: string | null
  status: LeadStatus
  created_at?: string
}

const statusFilters: ("All" | LeadStatus)[] = ["All", "Completed", "Pending"]

const statusBadgeClass: Record<LeadStatus, string> = {
  Completed: "bg-success-container text-success",
  Pending: "bg-warning-container text-warning",
}

export function LeadsTable() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<"All" | LeadStatus>("All")
  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)

  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const fetchLeads = async () => {
    try {
      setLoading(true)
      const res = await axios.get("/api/leads", { headers })
      setLeads(res.data.leads || [])
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load leads")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const handleOpenAdd = () => {
    setEditingLead(null)
    setOpenModal(true)
  }

  const handleOpenEdit = (lead: Lead) => {
    setEditingLead(lead)
    setOpenModal(true)
  }

  const handleSave = async (data: LeadFormData) => {
    try {
      if (editingLead) {
        const res = await axios.put(`/api/leads/${editingLead.id}`, data, {
          headers,
        })
        const updated = res.data.lead
        setLeads((prev) =>
          prev.map((lead) => (lead.id === updated.id ? updated : lead))
        )
        toast.success("Lead updated successfully")
      } else {
        const res = await axios.post("/api/leads", data, { headers })
        setLeads((prev) => [res.data.lead, ...prev])
        toast.success("Lead created successfully")
      }
      setEditingLead(null)
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save lead")
    }
  }

  const handleDelete = async (lead: Lead) => {
    if (!window.confirm("Delete this lead?")) return
    try {
      await axios.delete(`/api/leads/${lead.id}`, { headers })
      setLeads((prev) => prev.filter((item) => item.id !== lead.id))
      toast.success("Lead deleted successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete lead")
    }
  }

  const filtered = leads.filter((lead) => {
    const q = search.toLowerCase()
    const matchSearch =
      (lead.assigned_to_name || "").toLowerCase().includes(q) ||
      (lead.description || "").toLowerCase().includes(q)
    const matchStatus = statusFilter === "All" || lead.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-4">
      {/* Filters + Table Card */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {statusFilters.map((status) => {
              const isActive = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={
                    isActive
                      ? "bg-primary rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      : "bg-surface-muted text-text-secondary hover:text-text-primary rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                  }
                >
                  {status === "All" ? `All (${leads.length})` : status}
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              type="search"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border bg-surface-muted/40 h-9 w-full rounded-lg sm:w-56"
            />
            <Button
              onClick={handleOpenAdd}
              className="bg-primary hover:bg-primary-dark h-9 shrink-0 rounded-lg text-white"
            >
              <Plus className="size-4" />
              <span>Add Lead</span>
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Assigned To</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {loading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-48" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-20 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface-muted/40">
                    <td className="text-text-primary px-4 py-3.5 font-semibold">
                      {lead.assigned_to_name || "Unassigned"}
                    </td>
                    <td className="text-text-secondary max-w-sm px-4 py-3.5 text-xs">
                      {lead.description || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass[lead.status] || "bg-warning-container text-warning"}`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs whitespace-nowrap">
                      {lead.created_at
                        ? new Date(lead.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(lead)}
                          aria-label="Update lead"
                          className="text-primary hover:bg-primary-tint hover:text-primary size-8 rounded-lg"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(lead)}
                          aria-label="Delete lead"
                          className="text-text-secondary hover:bg-danger-container hover:text-danger size-8 rounded-lg"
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
                    colSpan={5}
                    className="text-text-secondary px-4 py-8 text-center text-sm"
                  >
                    No leads match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-border flex items-center justify-between border-t px-4 py-3 text-xs">
          <p className="text-text-secondary">
            Showing {filtered.length} of {leads.length} leads
          </p>
        </div>
      </div>

      <LeadModal
        open={openModal}
        onOpenChange={setOpenModal}
        isEdit={!!editingLead}
        initialData={
          editingLead
            ? {
                assignedTo: editingLead.assigned_to || "",
                status: editingLead.status,
                description: editingLead.description || "",
              }
            : null
        }
        onSubmit={handleSave}
      />
    </div>
  )
}

export default LeadsTable
