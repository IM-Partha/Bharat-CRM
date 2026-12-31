import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import {
  Building2,
  CheckCircle2,
  Eye,
  Pencil,
  Search,
  Trash2,
  XCircle,
} from "lucide-react"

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
import { OnboardOrganizationForm } from "@/components/super-admin/OnboardOrganizationForm"

interface Organization {
  id: string | number
  name: string
  email: string
  phone?: string | null
  business_category?: string | null
  gstin?: string | null
  pan?: string | null
  street?: string | null
  state?: string | null
  city?: string | null
  pin_code?: string | null
  status: "ACTIVE" | "INACTIVE"
  created_at?: string
}

export function OrganizationsTable() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL")

  const [viewOrg, setViewOrg] = useState<Organization | null>(null)
  const [editOrg, setEditOrg] = useState<Organization | null>(null)

  const token = localStorage.getItem("token")
  const headers = { Authorization: `Bearer ${token}` }

  const fetchOrganizations = async () => {
    try {
      setLoading(true)
      const res = await axios.get("/api/organizations", { headers })
      setOrganizations(res.data.organizations || [])
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load organizations")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrganizations()
  }, [])

  const toggleStatus = async (org: Organization) => {
    const newStatus = org.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
    try {
      await axios.patch(
        `/api/organizations/${org.id}/status`,
        { status: newStatus },
        { headers }
      )
      setOrganizations((prev) =>
        prev.map((item) =>
          item.id === org.id ? { ...item, status: newStatus } : item
        )
      )
      toast.success("Organization status updated successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update status")
    }
  }

  const handleDelete = async (org: Organization) => {
    if (!window.confirm(`Delete "${org.name}"?`)) return

    try {
      await axios.delete(`/api/organizations/${org.id}`, { headers })
      setOrganizations((prev) => prev.filter((item) => item.id !== org.id))
      toast.success("Organization deleted successfully")
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete organization")
    }
  }

  if (editOrg) {
    return (
      <OnboardOrganizationForm
        organization={editOrg}
        onCancel={() => setEditOrg(null)}
        onSuccess={(updated) => {
          if (updated) {
            setOrganizations((prev) =>
              prev.map((item) =>
                item.id === updated.id ? (updated as Organization) : item
              )
            )
          } else {
            fetchOrganizations()
          }
          toast.success("Organization updated successfully")
        }}
      />
    )
  }

  const filtered = organizations.filter((org) => {
    const q = search.toLowerCase()
    const matchSearch =
      org.name.toLowerCase().includes(q) ||
      (org.email || "").toLowerCase().includes(q)
    const matchStatus = statusFilter === "ALL" || org.status === statusFilter
    return matchSearch && matchStatus
  })

  const totalCount = organizations.length
  const activeCount = organizations.filter((o) => o.status === "ACTIVE").length
  const inactiveCount = totalCount - activeCount

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-text-primary text-2xl font-bold tracking-tight">
          Organizations
        </h2>
        <p className="text-text-secondary text-sm">
          Manage all registered organizations on BharatCRM.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">
              Total Organizations
            </p>
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Building2 className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? <Skeleton className="h-9 w-12" /> : totalCount}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">Active</p>
            <span className="bg-success-container text-success flex size-9 items-center justify-center rounded-lg">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? <Skeleton className="h-9 w-12" /> : activeCount}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-text-secondary text-sm font-medium">Inactive</p>
            <span className="bg-danger-container text-danger flex size-9 items-center justify-center rounded-lg">
              <XCircle className="size-4" />
            </span>
          </div>
          <p className="text-text-primary mt-3 text-3xl font-bold tracking-tight">
            {loading ? <Skeleton className="h-9 w-12" /> : inactiveCount}
          </p>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-xs">
        <div className="border-border flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={
                  statusFilter === status
                    ? "bg-primary rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                    : "bg-surface-muted text-text-secondary hover:text-text-primary rounded-full px-3 py-1.5 text-xs font-medium"
                }
              >
                {status === "ALL"
                  ? `All (${totalCount})`
                  : status === "ACTIVE"
                    ? `Active (${activeCount})`
                    : `Inactive (${inactiveCount})`}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              type="search"
              placeholder="Search organization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border bg-surface-muted/50 h-9 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-text-secondary text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Email</th>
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
                      <Skeleton className="h-4 w-36" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-44" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-56 rounded-lg" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                filtered.map((org) => (
                  <tr key={org.id} className="hover:bg-surface-muted/40">
                    <td className="text-text-primary px-4 py-3.5 font-semibold">
                      {org.name}
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs">
                      {org.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={
                          org.status === "ACTIVE"
                            ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                            : "bg-danger-container text-danger rounded-full px-2.5 py-0.5 text-xs font-medium"
                        }
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="text-text-secondary px-4 py-3.5 text-xs">
                      {org.created_at
                        ? new Date(org.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewOrg(org)}
                          className="border-border text-text-primary h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                        >
                          <Eye className="size-3.5" />
                          <span>View</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditOrg(org)}
                          className="border-border text-primary hover:text-primary-dark h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                        >
                          <Pencil className="size-3.5" />
                          <span>Update</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(org)}
                          className="border-border text-danger hover:bg-danger-container hover:text-danger h-8 gap-1 rounded-lg px-2.5 text-xs font-medium"
                        >
                          <Trash2 className="size-3.5" />
                          <span>Delete</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleStatus(org)}
                          className={
                            org.status === "ACTIVE"
                              ? "border-border text-danger hover:bg-danger-container hover:text-danger h-8 rounded-lg px-2.5 text-xs font-medium"
                              : "border-border text-success hover:bg-success-container hover:text-success h-8 rounded-lg px-2.5 text-xs font-medium"
                          }
                        >
                          {org.status === "ACTIVE" ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-text-secondary px-4 py-8 text-center"
                  >
                    No organizations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Company Details Modal (shadcn Dialog) */}
      <Dialog
        open={!!viewOrg}
        onOpenChange={(open) => !open && setViewOrg(null)}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <div className="flex items-center gap-2.5 pr-6">
              <DialogTitle>{viewOrg?.name}</DialogTitle>
              {viewOrg && (
                <span
                  className={
                    viewOrg.status === "ACTIVE"
                      ? "bg-success-container text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                      : "bg-danger-container text-danger rounded-full px-2.5 py-0.5 text-xs font-medium"
                  }
                >
                  {viewOrg.status}
                </span>
              )}
            </div>
            <DialogDescription>
              Company profile and tax details
            </DialogDescription>
          </DialogHeader>

          {viewOrg && (
            <div className="grid gap-3 py-2 text-sm sm:grid-cols-2">
              <DetailItem label="Email" value={viewOrg.email} />
              <DetailItem label="Phone" value={viewOrg.phone} />
              <DetailItem
                label="Business Category"
                value={viewOrg.business_category}
              />
              <DetailItem
                label="Created"
                value={
                  viewOrg.created_at
                    ? new Date(viewOrg.created_at).toLocaleDateString("en-IN")
                    : null
                }
              />
              <DetailItem label="GSTIN" value={viewOrg.gstin} mono />
              <DetailItem label="PAN Number" value={viewOrg.pan} mono />
              <DetailItem
                label="Street / Area"
                value={viewOrg.street}
                className="sm:col-span-2"
              />
              <DetailItem label="City / District" value={viewOrg.city} />
              <DetailItem
                label="State & PIN"
                value={
                  [viewOrg.state, viewOrg.pin_code].filter(Boolean).join(" - ") ||
                  null
                }
              />
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setViewOrg(null)}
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
  mono,
  className = "",
}: {
  label: string
  value?: string | null
  mono?: boolean
  className?: string
}) {
  return (
    <div
      className={`bg-surface-muted/50 border-border rounded-lg border px-3 py-2 ${className}`}
    >
      <p className="text-text-secondary text-[11px] font-medium">{label}</p>
      <p
        className={`text-text-primary mt-0.5 truncate font-medium ${mono ? "font-mono text-xs" : "text-sm"}`}
      >
        {value || "—"}
      </p>
    </div>
  )
}

export default OrganizationsTable
