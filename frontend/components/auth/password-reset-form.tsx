"use client"

import type React from "react"

import { useState } from "react"
import { FormInput } from "./form-input"
import { FormButton } from "./form-button"

interface PasswordResetFormProps {
  onBackToLogin: () => void
}

type ResetStep = "email" | "otp" | "newpassword" | "success"

export default function PasswordResetForm({ onBackToLogin }: PasswordResetFormProps) {
  const [step, setStep] = useState<ResetStep>("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/request-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert("OTP sent to your email");
      setStep("otp");

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }

    setIsLoading(false);
  };


  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      alert("OTP must be 6 digits");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          otp: otp
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        setIsLoading(false);
        return;
      }

      alert("OTP verified");
      setStep("newpassword");

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }

    setIsLoading(false);
  };



  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (!strongPasswordRegex.test(newPassword)) {
      alert(
        "Password must be 8+ characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          otp: otp,
          new_password: newPassword
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert("Password updated successfully");
      setStep("success");

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }

    setIsLoading(false);
  };


  return (
    <>
      <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-6">
        Reset Your Password
      </h2>

      {step === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <p className="text-sm text-slate-400 mb-4">
            Enter the email address associated with your account. We'll send you an OTP to reset your password.
          </p>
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
          <FormButton isLoading={isLoading}>Send OTP</FormButton>
          <button
            type="button"
            onClick={onBackToLogin}
            className="w-full py-2.5 px-4 border border-slate-700/50 rounded-lg text-sm font-semibold text-slate-200 hover:bg-slate-800/50 transition-all"
          >
            Back to Login
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleOtpSubmit} className="space-y-4">
          <p className="text-sm text-slate-400 mb-4">
            We've sent a 6-digit OTP to <span className="text-cyan-400 font-semibold">{email}</span>. Enter it below to
            continue.
          </p>
          <div>
            <label className="text-sm font-semibold text-slate-200">OTP Code</label>
            <FormInput
              type="text"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              maxLength={6}
              required
            />
            <p className="text-xs text-slate-500 mt-2">
              Didn't receive the code?{" "}
              <button type="button" className="text-cyan-400 hover:text-cyan-300 font-semibold">
                Resend OTP
              </button>
            </p>
          </div>
          <FormButton isLoading={isLoading}>Verify OTP</FormButton>
          <button
            type="button"
            onClick={() => setStep("email")}
            className="w-full py-2.5 px-4 border border-slate-700/50 rounded-lg text-sm font-semibold text-slate-200 hover:bg-slate-800/50 transition-all"
          >
            Back
          </button>
        </form>
      )}

      {step === "newpassword" && (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <p className="text-sm text-slate-400 mb-4">Enter your new password below.</p>
          <div>
            <label className="text-sm font-semibold text-slate-200">New Password</label>
            <FormInput
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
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
          <FormButton isLoading={isLoading}>Reset Password</FormButton>
          <button
            type="button"
            onClick={() => setStep("otp")}
            className="w-full py-2.5 px-4 border border-slate-700/50 rounded-lg text-sm font-semibold text-slate-200 hover:bg-slate-800/50 transition-all"
          >
            Back
          </button>
        </form>
      )}

      {step === "success" && (
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
            <svg className="w-8 h-8 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Password Reset Successful</h3>
            <p className="text-sm text-slate-400 mt-2">
              Your password has been reset. You can now log in with your new password.
            </p>
          </div>
          <FormButton onClick={onBackToLogin}>Back to Login</FormButton>
        </div>
      )}
    </>
  )
}
