import { useState, type FormEvent } from "react"
import axios from "axios"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export interface OrganizationRecord {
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
  status?: "ACTIVE" | "INACTIVE"
  created_at?: string
}

interface OnboardOrganizationFormProps {
  organization?: OrganizationRecord | null
  onCancel: () => void
  onSuccess?: (updatedOrg?: OrganizationRecord) => void
}

const initialForm = {
  // 1. Organization & Tax Details
  legalName: "",
  businessCategory: "Wholesaler & Distribution",
  businessPhone: "",
  gstin: "",
  pan: "",
  // 2. Registered Office Address
  street: "",
  state: "Maharashtra",
  city: "",
  pinCode: "",
  // 3. Primary Organization Admin
  adminName: "",
  adminEmail: "",
  adminMobile: "",
}

const businessCategories = [
  "Wholesaler & Distribution",
  "Retail & E-Commerce",
  "Manufacturing",
  "Logistics & Supply Chain",
  "IT & Digital Services",
  "Healthcare & Pharma",
  "Other",
]

const indianStates = [
  "Maharashtra",
  "Gujarat",
  "Karnataka",
  "Madhya Pradesh",
  "Delhi",
  "Tamil Nadu",
  "West Bengal",
  "Uttar Pradesh",
  "Rajasthan",
  "Telangana",
  "Kerala",
  "Punjab",
  "Other",
]

export function OnboardOrganizationForm({
  organization,
  onCancel,
  onSuccess,
}: OnboardOrganizationFormProps) {
  const isEditMode = !!organization

  const [form, setForm] = useState({
    legalName: organization?.name || "",
    businessCategory:
      organization?.business_category || "Wholesaler & Distribution",
    businessPhone: organization?.phone || "",
    gstin: organization?.gstin || "",
    pan: organization?.pan || "",
    street: organization?.street || "",
    state: organization?.state || "Maharashtra",
    city: organization?.city || "",
    pinCode: organization?.pin_code || "",
    adminName: "",
    adminEmail: organization?.email || "",
    adminMobile: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleChange = (field: keyof typeof initialForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const token = localStorage.getItem("token")
      const headers = { Authorization: `Bearer ${token}` }

      if (isEditMode && organization) {
        const res = await axios.put(
          `/api/organizations/${organization.id}`,
          {
            name: form.legalName,
            email: form.adminEmail,
            phone: form.businessPhone,
            business_category: form.businessCategory,
            gstin: form.gstin,
            pan: form.pan,
            street: form.street,
            state: form.state,
            city: form.city,
            pin_code: form.pinCode,
          },
          { headers }
        )
        onSuccess?.(res.data.organization)
      } else {
        const res = await axios.post("/api/organizations", form, { headers })
        onSuccess?.(res.data.organization)
      }
      onCancel()
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          (isEditMode
            ? "Failed to update organization"
            : "Failed to onboard organization")
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="text-text-secondary hover:text-text-primary mb-2 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>
              {isEditMode
                ? "Back to Organizations"
                : "Back to Platform Overview"}
            </span>
          </button>
          <h2 className="text-text-primary text-2xl font-bold tracking-tight">
            {isEditMode ? "Update Organization" : "Onboard New Organization"}
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1: Organization & Tax Details */}
        <section className="bg-surface border-border rounded-xl border p-5 shadow-xs sm:p-6">
          <div className="border-border mb-5 border-b pb-4">
            <h3 className="text-text-primary text-base font-semibold">
              1. Organization &amp; Tax Details
            </h3>
            <p className="text-text-secondary mt-0.5 text-xs">
              Legal entity name and Indian GSTIN / PAN identifiers for billing.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="legalName"
                className="text-text-primary block text-xs font-medium"
              >
                Organization Legal Name <span className="text-danger">*</span>
              </label>
              <Input
                id="legalName"
                required
                placeholder="e.g. Kaveri Agro Exports Pvt. Ltd."
                value={form.legalName}
                onChange={(e) => handleChange("legalName", e.target.value)}
                className="border-border h-10 rounded-lg"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="businessCategory"
                  className="text-text-primary block text-xs font-medium"
                >
                  Business Category
                </label>
                <select
                  id="businessCategory"
                  value={form.businessCategory}
                  onChange={(e) =>
                    handleChange("businessCategory", e.target.value)
                  }
                  className="border-border bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-10 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-[3px]"
                >
                  {businessCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="businessPhone"
                  className="text-text-primary block text-xs font-medium"
                >
                  Business Phone (+91)
                </label>
                <Input
                  id="businessPhone"
                  type="tel"
                  placeholder="+91 98201 44512"
                  value={form.businessPhone}
                  onChange={(e) =>
                    handleChange("businessPhone", e.target.value)
                  }
                  className="border-border h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="gstin"
                  className="text-text-primary block text-xs font-medium"
                >
                  GSTIN (15-Character)
                </label>
                <Input
                  id="gstin"
                  maxLength={15}
                  placeholder="27AABCK4521R1Z9"
                  value={form.gstin}
                  onChange={(e) =>
                    handleChange("gstin", e.target.value.toUpperCase())
                  }
                  className="border-border h-10 rounded-lg font-mono text-xs"
                />
                <p className="text-text-secondary text-[11px]">
                  Used for CGST, SGST, and IGST invoice generation
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pan"
                  className="text-text-primary block text-xs font-medium"
                >
                  PAN Number
                </label>
                <Input
                  id="pan"
                  maxLength={10}
                  placeholder="AABCK4521R"
                  value={form.pan}
                  onChange={(e) =>
                    handleChange("pan", e.target.value.toUpperCase())
                  }
                  className="border-border h-10 rounded-lg font-mono text-xs"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Registered Office Address */}
        <section className="bg-surface border-border rounded-xl border p-5 shadow-xs sm:p-6">
          <div className="border-border mb-5 border-b pb-4">
            <h3 className="text-text-primary text-base font-semibold">
              2. Registered Office Address
            </h3>
            <p className="text-text-secondary mt-0.5 text-xs">
              Determines intra-state (CGST/SGST) vs inter-state (IGST) tax
              rules.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="street"
                className="text-text-primary block text-xs font-medium"
              >
                Street / Industrial Area
              </label>
              <Input
                id="street"
                placeholder="Plot 42, MIDC Industrial Estate, Chakan"
                value={form.street}
                onChange={(e) => handleChange("street", e.target.value)}
                className="border-border h-10 rounded-lg"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="state"
                  className="text-text-primary block text-xs font-medium"
                >
                  State
                </label>
                <select
                  id="state"
                  value={form.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  className="border-border bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-10 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-[3px]"
                >
                  {indianStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="city"
                  className="text-text-primary block text-xs font-medium"
                >
                  District / City
                </label>
                <Input
                  id="city"
                  placeholder="Pune"
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  className="border-border h-10 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pinCode"
                  className="text-text-primary block text-xs font-medium"
                >
                  PIN Code
                </label>
                <Input
                  id="pinCode"
                  maxLength={6}
                  placeholder="410501"
                  value={form.pinCode}
                  onChange={(e) => handleChange("pinCode", e.target.value)}
                  className="border-border h-10 rounded-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Primary Organization Admin */}
        <section className="bg-surface border-border rounded-xl border p-5 shadow-xs sm:p-6">
          <div className="border-border mb-5 border-b pb-4">
            <h3 className="text-text-primary text-base font-semibold">
              3. Primary Organization Admin (ORG_ADMIN)
            </h3>
            <p className="text-text-secondary mt-0.5 text-xs">
              This user receives full company workspace permissions and invites
              team members.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="adminName"
                className="text-text-primary block text-xs font-medium"
              >
                Admin Full Name{" "}
                {!isEditMode && <span className="text-danger">*</span>}
              </label>
              <Input
                id="adminName"
                required={!isEditMode}
                placeholder="Rajeshwari Deshpande"
                value={form.adminName}
                onChange={(e) => handleChange("adminName", e.target.value)}
                className="border-border h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="adminEmail"
                className="text-text-primary block text-xs font-medium"
              >
                Admin Work Email <span className="text-danger">*</span>
              </label>
              <Input
                id="adminEmail"
                type="email"
                required
                placeholder="rajeshwari@kaveriagro.in"
                value={form.adminEmail}
                onChange={(e) => handleChange("adminEmail", e.target.value)}
                className="border-border h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="adminMobile"
                className="text-text-primary block text-xs font-medium"
              >
                Admin Mobile (+91)
              </label>
              <Input
                id="adminMobile"
                type="tel"
                placeholder="+91 98230 11224"
                value={form.adminMobile}
                onChange={(e) => handleChange("adminMobile", e.target.value)}
                className="border-border h-10 rounded-lg"
              />
            </div>
          </div>
        </section>

        {error && (
          <p className="bg-danger-container text-danger rounded-lg px-4 py-2.5 text-sm font-medium">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary-dark rounded-lg text-white"
          >
            {loading
              ? isEditMode
                ? "Saving..."
                : "Onboarding..."
              : isEditMode
                ? "Save Changes"
                : "Onboard Organization"}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default OnboardOrganizationForm
