"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import AppNavbar from "@/components/layout/app-navbar"
import { sendTextMessage } from "@/utils/api"
import { ArrowUp, Sparkles } from "lucide-react"
import ChatSidebar from "@/components/chat/chat-sidebar"
import { useSearchParams } from "next/navigation"

interface Message {
  id: number
  type: "user" | "bot"
  content: string
  timestamp: Date
}

const formatMessage = (text: string) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/(?:\r\n|\r|\n)/g, "<br>")
    .trim()
}

const suggestiveQuestions = [
  {
    title: "Identify plant diseases",
    question: "How do I identify tomato leaf blight?",
    icon: "🌱",
  },
  {
    title: "Crop rotation advice",
    question: "What's the best crop rotation for rice fields?",
    icon: "🌾",
  },
  {
    title: "Disease prevention",
    question: "How can I prevent fungal infections?",
    icon: "🛡️",
  },
  {
    title: "Weather insights",
    question: "What weather conditions favor plant diseases?",
    icon: "⛅",
  },
]

export default function ChatPage({ params }: { params: { chatid: string } }) {
  const searchParams = useSearchParams()
  const initialQuestion = searchParams.get("initial")

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: "bot",
      content: formatMessage("Hello! I'm **AgriGuard AI**, your agricultural companion.\n\nHow can I help you today?"),
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [hasUserMessaged, setHasUserMessaged] = useState(false)

  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages])

  useEffect(() => {
    localStorage.setItem(`chat_${params.chatid}`, JSON.stringify(messages))
    if (hasUserMessaged) {
      window.dispatchEvent(new Event("chatUpdated"))
    }
  }, [messages, params.chatid, hasUserMessaged])

  useEffect(() => {
    if (initialQuestion && messages.length === 1) {
      handleSend(initialQuestion)
    }
  }, [initialQuestion])

  const handleSend = async (messageToSend?: string) => {
    const textToSend = messageToSend || input
    if (!textToSend.trim() || loading) return

    const userMessage: Message = {
      id: messages.length + 1,
      type: "user",
      content: textToSend,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    if (!messageToSend) setInput("")
    setLoading(true)
    setHasUserMessaged(true)

    try {
      const response = await sendTextMessage(textToSend)
      const botMessage: Message = {
        id: messages.length + 2,
        type: "bot",
        content: formatMessage(response.response || response.answer || "Unable to process your request."),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      const errorMessage: Message = {
        id: messages.length + 2,
        type: "bot",
        content: "An error occurred while processing your request. Please try again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dark h-screen w-full bg-background flex flex-col overflow-hidden">
      <AppNavbar />

      <div className="flex flex-1 overflow-hidden">
        <ChatSidebar />

        <main className="flex-1 flex flex-col overflow-hidden">
          <div ref={chatRef} className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 pb-32 w-full">
              {messages.map((msg) => (
                <div key={msg.id} className="flex justify-start animate-slide-up">
                  {msg.type === "bot" && (
                    <div className="flex gap-4 w-full">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold shadow-lg">
                        AG
                      </div>
                      <div className="flex-1 pt-1">
                        <div
                          className="prose prose-invert max-w-none text-[15px] leading-7 text-white"
                          dangerouslySetInnerHTML={{ __html: msg.content }}
                        />
                        <p className="text-xs mt-2 text-muted-foreground/60">
                          {msg.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  )}

                  {msg.type === "user" && (
                    <div className="flex gap-4 w-full">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                        You
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="text-[15px] leading-7 text-foreground break-words whitespace-pre-wrap">
                          {msg.content}
                        </div>
                        <p className="text-xs mt-2 text-muted-foreground/60">
                          {msg.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex justify-start animate-slide-up">
                  <div className="flex gap-4 w-full">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold shadow-lg">
                      AG
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Spinner className="w-4 h-4 text-accent" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              {!hasUserMessaged && messages.length === 1 && (
                <div className="mt-12 space-y-4">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Try asking about:</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {suggestiveQuestions.map((suggestion, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(suggestion.question)}
                        disabled={loading}
                        className="group p-4 rounded-lg border border-border/50 hover:border-primary/50 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all text-left hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xl group-hover:scale-110 transition-transform duration-300">
                            {suggestion.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">
                              {suggestion.title}
                            </p>
                            <p className="text-xs text-muted-foreground group-hover:text-foreground/80 transition-colors line-clamp-2">
                              {suggestion.question}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-t from-background via-background/95 to-background/80 backdrop-blur-xl">
            <div className="w-full px-4 py-4 flex justify-center">
              <div className="w-full max-w-3xl">
                <div className="relative flex items-center gap-3 bg-card/40 backdrop-blur-md rounded-4xl border border-border/50 hover:border-primary/30 focus-within:border-primary/50 transition-all px-5 shadow-2xl shadow-black/10">
                  <Input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                    placeholder="Message AgriGuard AI..."
                    className="flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground py-8 px-2 text-[15px]"
                    disabled={loading}
                  />
                  <Button
                    onClick={() => handleSend()}
                    disabled={loading || !input.trim()}
                    size="icon"
                    className={`rounded-full w-10 h-10 flex-shrink-0 transition-all ${
                      input.trim()
                        ? "bg-gradient-to-br from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/20"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <ArrowUp className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
