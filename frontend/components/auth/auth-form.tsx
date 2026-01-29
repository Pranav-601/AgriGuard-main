"use client"
import LoginForm from "./login-form"
import SignupForm from "./signup-form"
import PasswordResetForm from "./password-reset-form"

interface AuthFormProps {
  mode: "login" | "signup" | "reset"
  setMode: (mode: "login" | "signup" | "reset") => void
}

export default function AuthForm({ mode, setMode }: AuthFormProps) {
  return (
    <>
      {/* Mode Tabs */}
      {mode !== "reset" && (
        <div className="flex gap-2 mb-6 border-b border-border">
          <button
            onClick={() => setMode("login")}
            className={`pb-3 px-1 font-medium text-sm transition-colors ${
              mode === "login"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`pb-3 px-1 font-medium text-sm transition-colors ${
              mode === "signup"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign Up
          </button>
        </div>
      )}

      {/* Form Content */}
      <div>
        {mode === "login" && <LoginForm onForgotPassword={() => setMode("reset")} />}
        {mode === "signup" && <SignupForm onBackToLogin={() => setMode("login")} />}
        {mode === "reset" && <PasswordResetForm onBackToLogin={() => setMode("login")} />}
      </div>
    </>
  )
}
