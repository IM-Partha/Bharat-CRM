import { useNavigate } from "react-router-dom"

import { LoginForm } from "@/components/comon/auth/Login"

export function LoginPage() {
  const navigate = useNavigate()

  return (
    <main className="bg-background flex min-h-svh w-full items-center justify-center p-4 sm:p-6">
      <div className="bg-surface border-border w-full max-w-[468px] rounded-2xl border p-6 shadow-sm sm:p-9">
        <div className="mb-4">
          <img
            src="/logo-full.jpg"
            alt="BharatCRM"
            className="h-10 w-auto object-contain"
          />
        </div>
        <LoginForm
          onSubmit={() => navigate("/")}
          onSwitchToRegister={() => navigate("/register")}
        />
      </div>
    </main>
  )
}

export default LoginPage
