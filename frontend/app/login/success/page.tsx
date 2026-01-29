"use client";

import { useEffect } from "react";
import axios from "axios";

export default function Success() {
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await axios.get("http://127.0.0.1:5000/auth/me", {
          withCredentials: true,
        });

        console.log("Logged in:", res.data);

        // Redirect to dashboard or home
        window.location.href = "/chatbot";
      } catch (err) {
        console.error(err);
        alert("Login failed. Please try again.");
        window.location.href = "/login";
      }
    }

    fetchUser();
  }, []);

  return (
    <div className="text-white text-center p-8">
      Logging you in...
    </div>
  );
}
