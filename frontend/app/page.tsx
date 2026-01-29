"use client"

import Link from "next/link"
import { ArrowRight, MessageCircle, ImageIcon, Leaf, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function Home() {
  const router = useRouter()

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col">
      <header className="border-b border-border bg-background/40 backdrop-blur-md sticky top-0 z-40 w-full">
        <div className="h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent"></div>
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" width={35} height={35} alt="logo" className="rounded-full" />
            <h1 className="text-lg font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
              AgriGuard
            </h1>
          </div>
          <Link
            href="/login"
            className="px-4 py-2 bg-gradient-to-r from-primary to-accent text-foreground rounded-lg font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all"
          >
            Login
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 md:px-6 py-16 flex flex-col items-center justify-center text-center relative">
        <div className="relative z-10 animate-fade-in w-full">
          <div className="inline-flex items-center gap-2 mb-6 bg-accent/10 border border-accent/30 px-4 py-2 rounded-full">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-semibold text-accent">AI-Powered Plant Disease Detection</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-accent to-primary bg-clip-text text-transparent mb-6 leading-tight">
            Protect Your Crops with <span className="block">Advanced AI Detection</span>
          </h2>

          <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            AgriGuard uses cutting-edge artificial intelligence to detect plant diseases instantly. Upload images, ask
            questions, or chat with our AI expert for personalized agricultural guidance.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/login"
              className="px-8 py-3 btn-premium rounded-lg font-semibold flex items-center justify-center gap-2 hover:shadow-lg"
            >
              Start Chatting <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 glass border border-accent/40 text-foreground rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-accent/10"
            >
              Upload Image <ImageIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6 w-full max-w-4xl mx-auto">
            {[
              {
                icon: MessageCircle,
                title: "AI Chat Assistant",
                desc: "Get instant answers about crop diseases and treatments",
              },
              { icon: ImageIcon, title: "Image Analysis", desc: "Upload photos for instant disease identification" },
              { icon: Leaf, title: "Expert Guidance", desc: "Receive personalized agricultural recommendations" },
            ].map((feature, i) => {
              const Icon = feature.icon
              return (
                <div
                  key={i}
                  className="glass border border-accent/20 rounded-xl p-6 hover:border-accent/40 hover:bg-accent/5 transition-all group"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-accent/30 to-primary/30 mb-4 group-hover:shadow-lg group-hover:shadow-accent/15 transition-all">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
