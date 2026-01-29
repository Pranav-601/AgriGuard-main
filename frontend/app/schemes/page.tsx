"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Award, CheckCircle, ExternalLink, BookOpen, Sparkles } from "lucide-react"
import AppNavbar from "@/components/layout/app-navbar"
import { Card } from "@/components/ui/card"

interface Scheme {
  id: string
  title: string
  description: string
  benefits: string
  eligibility: string
  department: string
  apply_link: string
  last_updated: string
}

export default function SchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSchemes = async () => {
      try {
        setLoading(true)
        const response = await fetch("http://127.0.0.1:5000/schemes/", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (!response.ok) {
          throw new Error(`Schemes API error: ${response.status}`)
        }

        const data = await response.json()
        console.log("[v0] Schemes data fetched:", data)
        setSchemes(Array.isArray(data) ? data : data.schemes || [data])
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load schemes"
        setError(errorMessage)
        console.error("[v0] Schemes fetch error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchSchemes()
  }, [])

  if (loading) {
    return (
      <div className="dark min-h-screen w-full bg-background flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Award className="w-12 h-12 text-accent animate-pulse mx-auto" />
            <p className="text-muted-foreground">Loading government schemes...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dark min-h-screen w-full bg-background flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
            <p className="text-destructive">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      {/* Header Section */}
      <div className="relative border-b border-border bg-gradient-to-b from-background to-secondary/20 py-6 px-4 md:px-8 overflow-hidden w-full">
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-br from-accent/30 to-primary/30 rounded-lg mb-2">
            <Award className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Government Schemes</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Farmer support and assistance programs
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-auto w-full">
        <div className="max-w-4xl mx-auto w-full px-4 md:px-8 py-8">
          {schemes.length === 0 ? (
            <Card className="glass border border-accent/20 rounded-xl p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No schemes available at the moment.</p>
            </Card>
          ) : (
            <div className="space-y-6">
              {schemes.map((scheme, idx) => (
                <Card
                  key={scheme.id}
                  className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 hover:shadow-accent/10 transition-all hover:border-accent/40 animate-slide-up"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                        <h2 className="text-xl md:text-2xl font-bold text-foreground break-words">{scheme.title}</h2>
                      </div>
                      <p className="text-sm text-muted-foreground">{scheme.department}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-foreground mb-4 leading-relaxed">{scheme.description}</p>

                  {/* Key Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* Benefits */}
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-accent mb-2 uppercase tracking-wide">Benefits</h3>
                      <p className="text-foreground font-semibold">{scheme.benefits}</p>
                    </div>

                    {/* Eligibility */}
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-accent mb-2 uppercase tracking-wide">Eligibility</h3>
                      <p className="text-foreground">{scheme.eligibility}</p>
                    </div>
                  </div>

                  {/* Last Updated */}
                  <p className="text-xs text-muted-foreground mb-4">
                    Last Updated: {new Date(scheme.last_updated).toLocaleDateString()}
                  </p>

                  {/* Apply Button */}
                  <a
                    href={scheme.apply_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-accent to-green-400 hover:shadow-lg hover:shadow-accent/20 text-black font-semibold rounded-lg transition-all duration-300"
                  >
                    Apply Now
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
