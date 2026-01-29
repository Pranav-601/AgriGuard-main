"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Plus, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ChatSession {
  id: string
  title: string
  timestamp: number
}

const DUMMY_CHAT_SESSIONS: ChatSession[] = [
  { id: "chat-1", title: "Leaf Disease Analysis", timestamp: Date.now() - 3600000 },
  { id: "chat-2", title: "Crop Health Assessment", timestamp: Date.now() - 86400000 },
  { id: "chat-3", title: "Pest Identification Tips", timestamp: Date.now() - 172800000 },
  { id: "chat-4", title: "Fertilizer Recommendations", timestamp: Date.now() - 604800000 },
  { id: "chat-5", title: "Irrigation Schedule Planning", timestamp: Date.now() - 1209600000 },
  { id: "chat-6", title: "Weather Impact on Crops", timestamp: Date.now() - 1814400000 },
  { id: "chat-7", title: "Market Price Trends Analysis", timestamp: Date.now() - 2419200000 },
]

export default function ChatSidebar() {
  const pathname = usePathname()

  const handleNewChat = () => {
    const newChatId = Date.now().toString() + Math.random().toString(36).substr(2, 9)
    window.location.href = `/chatbot/${newChatId}`
  }

  return (
    <div className="w-64 bg-black/40 backdrop-blur-md border-r border-accent/20 flex flex-col h-screen">
      <div className="p-4 border-b border-accent/20">
        <Button
          onClick={handleNewChat}
          className="w-full btn-premium rounded-lg flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {DUMMY_CHAT_SESSIONS.map((chat) => {
          const isActive = pathname.includes(`/chatbot/${chat.id}`)
          return (
            <Link
              key={chat.id}
              href={`/chatbot/${chat.id}`}
              className={`flex items-center gap-2 p-3 rounded-lg transition-all group ${
                isActive
                  ? "bg-accent/20 text-accent border border-accent/40"
                  : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
              }`}
            >
              <MessageCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm flex-1 truncate">{chat.title}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
