"use client"

import type React from "react"

import { useState } from "react"
import { FormInput } from "./form-input"
import { FormButton } from "./form-button"
import { SocialButton } from "./social-button"

interface SignupFormProps {
  onBackToLogin: () => void
}

export default function SignupForm({ onBackToLogin }: SignupFormProps) {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [role, setRole] = useState("staff")
  const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (!strongPasswordRegex.test(password)) {
      alert(
        "Password must be 8+ characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,       
          email: email,
          password: password,
          role: role
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
      } else {
        alert("Account created successfully!");
        onBackToLogin();
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }

    setIsLoading(false);
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-semibold text-slate-200">Full Name</label>
        <FormInput
          type="text"
          placeholder="John Doe"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-200">Email Address</label>
        <FormInput
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-200">Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full px-3 py-2.5 border border-slate-700/50 rounded-lg bg-slate-800/50 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all backdrop-blur-sm"
        >
          <option value="staff">Warehouse Staff</option>
          <option value="manager">Inventory Manager</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-200">Password</label>
        <FormInput
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <p className="text-xs text-slate-500 mt-1.5">At least 8 characters with uppercase, lowercase, and numbers</p>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-200">Confirm Password</label>
        <FormInput
          type="password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
      </div>

      <FormButton isLoading={isLoading}>Create Account</FormButton>

      <div className="relative py-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-700/50"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-gradient-to-br from-slate-800/50 to-slate-900/50 text-slate-400">
            Or sign up with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SocialButton provider="google" />
        <SocialButton provider="github" />
      </div>

      <p className="text-center text-xs text-slate-400">
        By creating an account, you agree to our{" "}
        <a href="#" className="text-cyan-400 hover:text-cyan-300 font-semibold">
          Terms of Service
        </a>
      </p>
    </form>
  )
}
