"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FormInput } from "./form-input";
import { FormButton } from "./form-button";
import { SocialButton } from "./social-button";

interface LoginFormProps {
  onForgotPassword: () => void;
}

export default function LoginForm({ onForgotPassword }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ⭐ Secure Google OAuth callback handling

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Only Google sign-in is enabled.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="text-sm font-semibold text-slate-200">
          Email Address
        </label>
        <FormInput
          type="email"
          placeholder="you@company.com"
          value={email}
          disabled
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-200">
          Password
        </label>
        <FormInput
          type="password"
          placeholder="••••••••"
          value={password}
          disabled
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button
        type="button"
        onClick={onForgotPassword}
        className="text-sm text-cyan-400 hover:text-cyan-300 font-semibold"
      >
        Forgot password?
      </button>

      <FormButton isLoading={isLoading}>Sign In</FormButton>

      <div className="relative py-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-700/50"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-gradient-to-br from-slate-800/50 to-slate-900/50 text-slate-400">
            Or continue with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SocialButton provider="google" />
        <SocialButton provider="github" />
      </div>
    </form>
  );
}
