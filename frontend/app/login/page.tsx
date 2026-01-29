"use client"

import { useState } from "react"
import AuthForm from "@/components/auth/auth-form"
import { Sparkles } from "lucide-react"
import Image from "next/image"

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login")

  return (
    <div className="dark min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden px-4 py-8">
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Branding */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg mb-4 bg-gradient-to-br from-accent/30 to-primary/30 border border-accent/20">
            <Image src="/logo.png" width={64} height={64} alt="AgriGuard logo" className="rounded-full" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-accent via-foreground to-accent bg-clip-text text-transparent mb-2">
            AgriGuard
          </h1>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-accent" />
            Plant Disease Detection
          </p>
        </div>

        {/* Auth Form Card */}
        <div className="glass-card rounded-2xl shadow-2xl shadow-accent/20 p-8 border border-accent/30 mb-6">
          <AuthForm mode={mode} setMode={setMode} />
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground font-medium">
          © 2025 AgriGuard. Intelligent Plant Disease Detection.
        </p>
      </div>
    </div>
  )
}
