import { useState, type FormEvent } from "react"
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react"
import axios from "axios"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface LoginFormProps {
  onSubmit?: () => void
  onForgotPassword?: () => void
  onSwitchToRegister?: () => void
}

export function LoginForm({
  onSubmit,
  onForgotPassword,
  onSwitchToRegister,
}: LoginFormProps) {
  const [data, setData] = useState({ email: "", password: "" })
  const [loginAs, setLoginAs] = useState<"ADMIN" | "EMPLOYEE">("ADMIN")
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await axios.post("/api/auth/login", data)
      const user = res.data.user

      // Verify selected role matches the account's actual role from the database
      if (loginAs === "EMPLOYEE" && user.role !== "EMPLOYEE") {
        setError("This account is not an Employee account. Select Admin instead.")
        return
      }
      if (
        loginAs === "ADMIN" &&
        user.role !== "ORG_ADMIN" &&
        user.role !== "SUPER_ADMIN"
      ) {
        setError("This account is not an Admin account. Select Employee instead.")
        return
      }

      localStorage.setItem("token", res.data.token)
      localStorage.setItem("user", JSON.stringify(user))
      onSubmit?.()
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-7">
        <h1 className="text-text-primary text-3xl font-bold tracking-tight">
          Welcome back
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed">
          Sign in to manage customers, track sales pipelines, and issue GST
          invoices.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-role"
            className="text-text-primary block text-sm font-medium"
          >
            Login As
          </label>
          <div className="relative">
            <ShieldCheck className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <select
              id="login-role"
              value={loginAs}
              onChange={(e) => {
                setLoginAs(e.target.value as "ADMIN" | "EMPLOYEE")
                if (error) setError("")
              }}
              className="border-border bg-surface text-text-primary focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border pr-3 pl-9 text-sm outline-none focus-visible:ring-[3px]"
            >
              <option value="ADMIN">Admin</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="text-text-primary block text-sm font-medium"
          >
            Work Email
          </label>
          <div className="relative">
            <Mail className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="login-email"
              type="email"
              required
              placeholder="vikram@apexretail.in"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="text-text-primary block text-sm font-medium"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="text-text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••••"
              value={data.password}
              onChange={(e) => setData({ ...data, password: e.target.value })}
              className="border-border bg-surface text-text-primary placeholder:text-text-secondary/70 h-11 rounded-lg pr-10 pl-9"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-text-secondary hover:text-text-primary absolute top-1/2 right-3 -translate-y-1/2"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <label className="text-text-secondary flex cursor-pointer items-center gap-2 text-sm select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="peer sr-only"
            />
            <span className="border-border-strong bg-surface peer-checked:border-primary peer-checked:bg-primary flex size-4 items-center justify-center rounded border text-white">
              {rememberMe && <Check className="size-3 stroke-[3]" />}
            </span>
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={onForgotPassword}
            className="text-primary hover:text-primary-dark text-sm font-medium"
          >
            Forgot password?
          </button>
        </div>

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
          <span>{loading ? "Signing in..." : "Sign In to BharatCRM"}</span>
          {!loading && <ArrowRight className="size-4" />}
        </Button>
      </form>

      {onSwitchToRegister && (
        <p className="text-text-secondary mt-6 text-center text-sm">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-primary hover:text-primary-dark font-medium"
          >
            Create account
          </button>
        </p>
      )}
    </div>
  )
}

export default LoginForm
