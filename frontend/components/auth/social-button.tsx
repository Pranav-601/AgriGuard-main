"use client";

import { useState } from "react";
import axios from "axios";

interface SocialButtonProps {
  provider: "google" | "github";
}

export function SocialButton({ provider }: SocialButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (provider !== "google") {
      alert("Only Google sign-in is enabled.");
      return;
    }

    try {
      setIsLoading(true);

      // Get Google OAuth URL from backend
      const res = await axios.get("http://127.0.0.1:5000/auth/login", { withCredentials: true });

      const authUrl = res.data.auth_url;
      if (!authUrl) return alert("Backend did not return an auth URL.");

      window.location.href = authUrl; // Redirect to Google OAuth
    } catch (error) {
      console.error("Google OAuth Error", error);
      alert("Google sign-in failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      className="w-full px-3 py-2.5 border border-slate-700/50 rounded-lg bg-slate-800/30 hover:bg-slate-800/60 text-slate-200 text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
    >
      {isLoading ? "Connecting..." : provider === "google" ? "Google" : "GitHub"}
    </button>
  );
}
