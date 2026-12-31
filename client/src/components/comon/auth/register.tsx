import { useState, type FormEvent } from "react"
import {
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react"
import axios from "axios"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface RegisterFormProps {
  onSubmit?: () => void
  onSwitchToLogin?: () => void
}

export function RegisterForm({ onSubmit, onSwitchToLogin }: RegisterFormProps) {
  const [data, setData] = useState({
    name: "",
    organizationName: "",
    email: "",
    password: "",
  })
  const [confirmPassword, setConfirmPassword] = useState("")
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (data.password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    if (!agreeTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.")
      return
    }

    setError("")
    setLoading(true)

    try {
      await axios.post("/api/auth/register", data)
      onSubmit?.()
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-7">
        <h1 className="text-text-primary text-3xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed">
          Set up your workspace to manage customers, track sales pipelines, and
          issue GST invoices.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="text-text-primary block text-sm font-medium"
          >
            Full Name
          </label>
          <div className="relative">
            <User className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="register-name"
              type="text"
              required
              placeholder="e.g. Rohan Kulkarni"
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
              className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-org"
            className="text-text-primary block text-sm font-medium"
          >
            Company / Organization
          </label>
          <div className="relative">
            <Building2 className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="register-org"
              type="text"
              required
              placeholder="e.g. Apex Retail Pvt. Ltd."
              value={data.organizationName}
              onChange={(e) =>
                setData({ ...data, organizationName: e.target.value })
              }
              className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="text-text-primary block text-sm font-medium"
          >
            Work Email
          </label>
          <div className="relative">
            <Mail className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="register-email"
              type="email"
              required
              placeholder="rohan@apexretail.in"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="text-text-primary block text-sm font-medium"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="Min. 8 chars"
                value={data.password}
                onChange={(e) => setData({ ...data, password: e.target.value })}
                className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pr-9 pl-9"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-text-secondary hover:text-text-primary absolute top-1/2 right-2.5 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-confirm-password"
              className="text-text-primary block text-sm font-medium"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pr-9 pl-9"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-text-secondary hover:text-text-primary absolute top-1/2 right-2.5 -translate-y-1/2"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        <label className="text-text-secondary flex cursor-pointer items-start gap-2 pt-0.5 text-sm select-none">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="peer sr-only"
          />
          <span className="border-border-strong bg-surface peer-checked:border-primary peer-checked:bg-primary mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border text-white">
            {agreeTerms && <Check className="size-3 stroke-[3]" />}
          </span>
          <span className="leading-snug">
            I agree to the{" "}
            <a
              href="#terms"
              className="text-primary hover:text-primary-dark font-medium"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="#privacy"
              className="text-primary hover:text-primary-dark font-medium"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        {error && (
          <p className="bg-danger-container text-danger rounded-lg px-3 py-2 text-xs font-medium">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="bg-primary hover:bg-primary-dark mt-1 h-11 w-full rounded-lg text-sm font-medium text-white shadow-xs"
        >
          <span>{loading ? "Creating account..." : "Create BharatCRM Account"}</span>
          {!loading && <ArrowRight className="size-4" />}
        </Button>
      </form>

      {onSwitchToLogin && (
        <p className="text-text-secondary mt-6 text-center text-sm">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-primary hover:text-primary-dark font-medium"
          >
            Sign in
          </button>
        </p>
      )}
    </div>
  )
}

export default RegisterForm
