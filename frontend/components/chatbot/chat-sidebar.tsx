"use client"

import { useState } from "react"

interface ChatSession {
  id: string
  title: string
  timestamp: string
}

export default function ChatSidebar() {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    { id: "1", title: "Leaf Disease Analysis", timestamp: "Today" },
    { id: "2", title: "Crop Health Assessment", timestamp: "Yesterday" },
    { id: "3", title: "Pest Identification", timestamp: "2 days ago" },
    { id: "4", title: "Fertilizer Recommendations", timestamp: "1 week ago" },
  ])

  const [activeSession, setActiveSession] = useState("1")

  return (
    <div className="h-full flex flex-col p-4 bg-gradient-to-b from-slate-900/40 via-slate-900/30 to-slate-950/50 backdrop-blur-2xl">
      <button className="w-full mb-4 px-4 py-3 rounded-xl btn-premium text-white font-semibold flex items-center justify-center gap-2 group text-sm md:text-base">
        <svg
          className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        New Chat
      </button>

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-500 mb-3 px-2 uppercase tracking-wider">History</p>
        <div className="space-y-2">
          {chatSessions.map((session) => (
            <button
              key={session.id}
              onClick={() => setActiveSession(session.id)}
              className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-300 ${
                activeSession === session.id
                  ? "glass-card bg-blue-500/15 border-blue-500/30 shadow-lg shadow-blue-500/20"
                  : "text-slate-300 hover:bg-slate-800/40 hover:text-slate-100"
              }`}
            >
              <p className="text-sm font-medium truncate">{session.title}</p>
              <p className="text-xs text-slate-500 mt-1">{session.timestamp}</p>
            </button>
          ))}
        </div>
      </div>

      {/* User section at bottom */}
      <div className="mt-4 pt-4 border-t border-slate-700/40">
        <button className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-slate-800/40 transition-colors duration-300 group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
            A
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-slate-100">Farmer Admin</p>
            <p className="text-xs text-slate-500">View profile</p>
          </div>
        </button>
      </div>
    </div>
  )
}
