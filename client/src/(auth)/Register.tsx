import { useNavigate } from "react-router-dom"

import { RegisterForm } from "@/components/comon/auth/register"

export function RegisterPage() {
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
        <RegisterForm
          onSubmit={() => navigate("/login")}
          onSwitchToLogin={() => navigate("/login")}
        />
      </div>
    </main>
  )
}

export default RegisterPage
