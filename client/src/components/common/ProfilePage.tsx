import { useEffect, useState, type FormEvent } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Building2, Mail, Shield, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function ProfilePage() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}")
  const isSuperAdmin = storedUser.role === "SUPER_ADMIN"
  const isEmployee = storedUser.role === "EMPLOYEE"

  const [name, setName] = useState(storedUser.name || "")
  const [email, setEmail] = useState(storedUser.email || "")
  const [companyName, setCompanyName] = useState("")

  useEffect(() => {
    if (isSuperAdmin) return
    const token = localStorage.getItem("token")
    if (!token) return

    axios
      .get("/api/organizations/my-organization", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setCompanyName(res.data.organization?.name || "")
      })
      .catch(() => {})
  }, [isSuperAdmin])

  const initials = (name || "U")
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const updatedUser = {
      ...storedUser,
      name: name.trim(),
      email: email.trim(),
    }
    localStorage.setItem("user", JSON.stringify(updatedUser))
    toast.success("Profile updated successfully")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Profile Summary Card */}
      <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="bg-primary text-primary-foreground flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-bold">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-text-primary text-xl font-bold">
                {name || "User"}
              </h2>
              <span className="bg-primary-tint text-primary rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold">
                {storedUser.role || "USER"}
              </span>
            </div>
            <p className="text-text-secondary mt-0.5 text-sm">
              {email || "No email"}
            </p>
            {!isSuperAdmin && companyName && (
              <p className="text-text-secondary mt-1 inline-flex items-center gap-1.5 text-xs">
                <Building2 className="text-primary size-3.5" />
                <span>{companyName}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Account Details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="text-text-secondary flex items-center gap-2 text-xs font-medium">
            <User className="size-4" />
            <span>Full Name</span>
          </div>
          <p className="text-text-primary mt-1.5 text-sm font-semibold">
            {name || "—"}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="text-text-secondary flex items-center gap-2 text-xs font-medium">
            <Mail className="size-4" />
            <span>Email Address</span>
          </div>
          <p className="text-text-primary mt-1.5 truncate text-sm font-semibold">
            {email || "—"}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="text-text-secondary flex items-center gap-2 text-xs font-medium">
            <Shield className="size-4" />
            <span>Role</span>
          </div>
          <p className="text-text-primary mt-1.5 font-mono text-sm font-semibold">
            {storedUser.role || "—"}
          </p>
        </div>

        <div className="bg-surface border-border rounded-xl border p-4 shadow-xs">
          <div className="text-text-secondary flex items-center gap-2 text-xs font-medium">
            <Building2 className="size-4" />
            <span>Organization</span>
          </div>
          <p className="text-text-primary mt-1.5 text-sm font-semibold">
            {isSuperAdmin ? "BharatCRM Platform" : companyName || "—"}
          </p>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
        <div className="border-border mb-5 border-b pb-4">
          <h3 className="text-text-primary text-base font-semibold">
            Personal Information
          </h3>
          <p className="text-text-secondary mt-0.5 text-xs">
            {isEmployee
              ? "View-only. Contact your Organization Admin to update your profile details."
              : "Update your display name and email address."}
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Full Name <span className="text-danger">*</span>
              </label>
              <Input
                required
                disabled={isEmployee}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Email Address <span className="text-danger">*</span>
              </label>
              <Input
                type="email"
                required
                disabled={isEmployee}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isEmployee}
              className="bg-primary hover:bg-primary-dark rounded-lg text-white"
            >
              Save Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProfilePage
