import { useEffect, useState, type FormEvent } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Bell, Building2, Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function SettingsPage() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}")
  const isOrgAdmin = storedUser.role === "ORG_ADMIN"
  const isEmployee = storedUser.role === "EMPLOYEE"
  const token = localStorage.getItem("token")

  // Organization Settings (ORG_ADMIN)
  const [orgForm, setOrgForm] = useState({
    name: "",
    email: "",
    phone: "",
  })
  const [savingOrg, setSavingOrg] = useState(false)

  // Security / Password Settings
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  })

  // Notification Preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    leadReminders: true,
    weeklySummary: false,
  })

  useEffect(() => {
    if (!isOrgAdmin || !token) return

    axios
      .get("/api/organizations/my-organization", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const org = res.data.organization
        if (org) {
          setOrgForm({
            name: org.name || "",
            email: org.email || "",
            phone: org.phone || "",
          })
        }
      })
      .catch(() => {})
  }, [isOrgAdmin, token])

  const handleSaveOrg = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      setSavingOrg(true)
      await axios.put("/api/organizations/my-organization", orgForm, {
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Organization settings updated successfully")
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to update organization settings"
      )
    } finally {
      setSavingOrg(false)
    }
  }

  const handlePasswordSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (passwords.next !== passwords.confirm) {
      toast.error("New passwords do not match")
      return
    }
    setPasswords({ current: "", next: "", confirm: "" })
    toast.success("Password preferences updated")
  }

  const handleSaveNotifications = () => {
    toast.success("Notification preferences saved")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Organization Settings (ORG_ADMIN only) */}
      {isOrgAdmin && (
        <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
          <div className="border-border mb-5 flex items-center gap-2.5 border-b pb-4">
            <span className="bg-primary-tint text-primary flex size-9 items-center justify-center rounded-lg">
              <Building2 className="size-4" />
            </span>
            <div>
              <h3 className="text-text-primary text-base font-semibold">
                Organization Settings
              </h3>
              <p className="text-text-secondary text-xs">
                Update your company contact details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveOrg} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Organization Name <span className="text-danger">*</span>
              </label>
              <Input
                required
                value={orgForm.name}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, name: e.target.value })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-text-primary block text-xs font-medium">
                  Company Email <span className="text-danger">*</span>
                </label>
                <Input
                  type="email"
                  required
                  value={orgForm.email}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, email: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-primary block text-xs font-medium">
                  Company Phone
                </label>
                <Input
                  type="tel"
                  placeholder="+91 98201 44512"
                  value={orgForm.phone}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, phone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={savingOrg}
                className="bg-primary hover:bg-primary-dark rounded-lg text-white"
              >
                {savingOrg ? "Saving..." : "Save Organization"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Security / Change Password */}
      <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
        <div className="border-border mb-5 flex items-center gap-2.5 border-b pb-4">
          <span className="bg-warning-container text-warning flex size-9 items-center justify-center rounded-lg">
            <Lock className="size-4" />
          </span>
          <div>
            <h3 className="text-text-primary text-base font-semibold">
              Security &amp; Password
            </h3>
            <p className="text-text-secondary text-xs">
              {isEmployee
                ? "Password can only be changed by your Organization Admin."
                : "Keep your account secure with a strong password."}
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-text-primary block text-xs font-medium">
              Current Password
            </label>
            <Input
              type="password"
              required
              disabled={isEmployee}
              placeholder="••••••••"
              value={passwords.current}
              onChange={(e) =>
                setPasswords({ ...passwords, current: e.target.value })
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                New Password
              </label>
              <Input
                type="password"
                required
                minLength={6}
                disabled={isEmployee}
                placeholder="Min. 6 characters"
                value={passwords.next}
                onChange={(e) =>
                  setPasswords({ ...passwords, next: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-text-primary block text-xs font-medium">
                Confirm New Password
              </label>
              <Input
                type="password"
                required
                minLength={6}
                disabled={isEmployee}
                placeholder="Repeat new password"
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirm: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isEmployee}
              className="bg-primary hover:bg-primary-dark rounded-lg text-white"
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
        <div className="border-border mb-5 flex items-center gap-2.5 border-b pb-4">
          <span className="bg-success-container text-success flex size-9 items-center justify-center rounded-lg">
            <Bell className="size-4" />
          </span>
          <div>
            <h3 className="text-text-primary text-base font-semibold">
              Notification Preferences
            </h3>
            <p className="text-text-secondary text-xs">
              Choose how you want to receive updates.
            </p>
          </div>
        </div>

        <div className="divide-border divide-y">
          {[
            {
              key: "emailAlerts" as const,
              title: "Email Notifications",
              description: "Receive important account and security emails.",
            },
            {
              key: "leadReminders" as const,
              title: "Lead Follow-up Reminders",
              description: "Get notified about pending leads and follow-ups.",
            },
            {
              key: "weeklySummary" as const,
              title: "Weekly Summary Report",
              description: "Receive a weekly overview of workspace activity.",
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-text-primary text-sm font-medium">
                  {item.title}
                </p>
                <p className="text-text-secondary text-xs">
                  {item.description}
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifications[item.key]}
                onChange={(e) =>
                  setNotifications({
                    ...notifications,
                    [item.key]: e.target.checked,
                  })
                }
                className="accent-primary size-4 cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            type="button"
            onClick={handleSaveNotifications}
            className="bg-primary hover:bg-primary-dark rounded-lg text-white"
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
