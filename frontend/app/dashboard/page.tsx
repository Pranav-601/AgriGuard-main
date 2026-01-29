"use client"

import Link from "next/link"
import {
  MessageCircle,
  ImageIcon,
  Leaf,
  Cloud,
  Award,
  Mic,
  MessageSquare,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
} from "lucide-react"
import AppNavbar from "@/components/layout/app-navbar"
import { Card } from "@/components/ui/card"

export default function DashboardPage() {
  const features = [
    {
      icon: MessageCircle,
      title: "AI Chat Assistant",
      description:
        "Real-time conversations with AgriGuard AI for instant answers about crop diseases, treatments, and agricultural best practices.",
      href: "/chatbot/chat-1",
      color: "from-blue-500/20 to-blue-600/20",
      borderColor: "border-blue-500/30",
    },
    {
      icon: ImageIcon,
      title: "Plant Disease Detector",
      description:
        "Upload leaf images for instant AI-powered disease identification, get detailed analysis, and download comprehensive reports.",
      href: "/image",
      color: "from-purple-500/20 to-purple-600/20",
      borderColor: "border-purple-500/30",
    },
    {
      icon: Leaf,
      title: "Crop Recommendations",
      description:
        "Mark your farmland on an interactive map to receive AI-generated crop recommendations based on location and soil data.",
      href: "/crop-recommendation",
      color: "from-green-500/20 to-emerald-600/20",
      borderColor: "border-green-500/30",
    },
    {
      icon: Cloud,
      title: "Weather Forecast",
      description:
        "7-day weather forecasts with farming guidance, risk assessments, and resource preparation recommendations for your region.",
      href: "/weather",
      color: "from-cyan-500/20 to-blue-600/20",
      borderColor: "border-cyan-500/30",
    },
    {
      icon: Mic,
      title: "Voice Assistant",
      description:
        "Describe symptoms verbally or upload audio files to receive instant AI responses - perfect for hands-free farming assistance.",
      href: "/voice",
      color: "from-orange-500/20 to-red-600/20",
      borderColor: "border-orange-500/30",
    },
    {
      icon: Award,
      title: "Government Schemes",
      description:
        "Discover and apply for farmer support programs and government assistance schemes available in your region.",
      href: "/schemes",
      color: "from-yellow-500/20 to-amber-600/20",
      borderColor: "border-yellow-500/30",
    },
  ]

  const integrations = [
    {
      icon: MessageSquare,
      title: "WhatsApp AI Integration",
      description:
        "Connect with AgriGuard directly through WhatsApp for seamless, conversational farming support. Get instant responses without leaving your messaging app.",
      badge: "Coming Soon",
      highlight: true,
    },
    {
      icon: TrendingUp,
      title: "Market Price Insights",
      description:
        "Track real-time market trends for your crops and make informed selling decisions based on price analytics and predictions.",
      badge: "Premium",
    },
    {
      icon: AlertCircle,
      title: "Disease Alerts",
      description:
        "Receive proactive notifications about potential disease outbreaks and pest infestations in your area based on weather patterns.",
      badge: "Smart",
    },
  ]

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      {/* Hero Section */}
      <div className="relative border-b border-border bg-background py-12 px-4 md:px-8 overflow-hidden w-full">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col items-start max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-4 bg-accent/10 border border-accent/30 px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold text-accent">Welcome to Your Farming Companion</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">AgriGuard Dashboard</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Access all AI-powered tools and features to optimize your farming operations, detect diseases early, and
              make data-driven decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full px-4 md:px-8 py-12">
        <div className="max-w-6xl mx-auto space-y-16">
          {/* Features Grid */}
          <section>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">Core Features</h2>
              <p className="text-muted-foreground">Explore our AI-powered tools designed for modern farming</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, idx) => {
                const Icon = feature.icon
                return (
                  <Link key={idx} href={feature.href}>
                    <Card
                      className={`glass border rounded-xl p-6 h-full hover:border-accent/50 hover:shadow-lg hover:shadow-accent/10 transition-all cursor-pointer group ${feature.borderColor}`}
                    >
                      <div
                        className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} mb-4 group-hover:shadow-lg transition-all`}
                      >
                        <Icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-accent transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{feature.description}</p>
                      <div className="flex items-center gap-2 text-accent text-sm font-semibold group-hover:gap-3 transition-all">
                        Explore <ArrowRight className="w-4 h-4" />
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </section>

          {/* Integrations Section */}
          <section>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">Integrations & Services</h2>
              <p className="text-muted-foreground">Connect with external platforms and enhanced services</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {integrations.map((integration, idx) => {
                const Icon = integration.icon
                return (
                  <Card
                    key={idx}
                    className={`glass border rounded-xl p-6 h-full relative overflow-hidden group ${
                      integration.highlight ? "border-accent/50 bg-accent/5" : "border-border hover:border-accent/30"
                    }`}
                  >
                    {integration.highlight && (
                      <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div
                          className={`inline-flex items-center justify-center w-12 h-12 rounded-lg transition-all ${
                            integration.highlight
                              ? "bg-accent/20 group-hover:shadow-lg group-hover:shadow-accent/30"
                              : "bg-secondary/50 group-hover:bg-secondary/70"
                          }`}
                        >
                          <Icon className={`w-6 h-6 ${integration.highlight ? "text-accent" : "text-foreground"}`} />
                        </div>
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            integration.highlight ? "bg-accent/20 text-accent" : "bg-secondary/50 text-muted-foreground"
                          }`}
                        >
                          {integration.badge}
                        </span>
                      </div>
                      <h3
                        className={`text-lg font-semibold mb-2 ${integration.highlight ? "text-accent" : "text-foreground"}`}
                      >
                        {integration.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{integration.description}</p>
                    </div>
                  </Card>
                )
              })}
            </div>
          </section>

          {/* Quick Stats */}
          <section>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">Platform Overview</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { label: "Active Features", value: "6+", icon: Sparkles },
                { label: "AI Models", value: "Advanced", icon: TrendingUp },
                { label: "Response Time", value: "&lt;2 seconds", icon: AlertCircle },
                { label: "Uptime", value: "99.9%", icon: Award },
              ].map((stat, idx) => {
                const Icon = stat.icon
                return (
                  <Card key={idx} className="glass border border-accent/20 rounded-xl p-6 text-center">
                    <Icon className="w-8 h-8 text-accent mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  </Card>
                )
              })}
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-8">
            <Card className="glass border border-accent/30 rounded-xl p-8 md:p-12 bg-gradient-to-r from-accent/10 to-primary/10 text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Ready to Transform Your Farming?</h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Start using AgriGuard's AI-powered tools to detect diseases early, optimize crop selection, and increase
                yields.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/chatbot/chat-1"
                  className="px-8 py-3 btn-premium rounded-lg font-semibold flex items-center justify-center gap-2 hover:shadow-lg"
                >
                  Start Chatting <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/image"
                  className="px-8 py-3 glass border border-accent/40 text-foreground rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-accent/10"
                >
                  Analyze Image <ImageIcon className="w-4 h-4" />
                </Link>
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  )
}
