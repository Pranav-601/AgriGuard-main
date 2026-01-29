"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import AppNavbar from "@/components/layout/app-navbar"
import { sendImageMessage } from "@/utils/api"
import { ImageIcon, Upload, CheckCircle, AlertCircle, Sparkles, FileDown } from "lucide-react"

const formatMessage = (text: string) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/(?:\r\n|\r|\n)/g, "<br>")
    .trim()
}

export default function ImagePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>("")
  const [question, setQuestion] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [analysisData, setAnalysisData] = useState<unknown>(null) // Store full analysis response
  const [annotatedImage, setAnnotatedImage] = useState<string>("") // State for annotated image
  const [generatingReport, setGeneratingReport] = useState(false) // Track PDF generation state
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setError("")
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select an image")
      return
    }

    setLoading(true)
    setError("")
    setResult("")
    setAnnotatedImage("") // Reset annotated image when analyzing

    try {
      const response = await sendImageMessage(selectedFile, question)

      setAnalysisData(response)

      const classification = response.classification
      const contextual = response.contextualized_response
      const annotated = response.annotated_image // Extract annotated image URL if available

      const disease = classification?.disease_condition || "Unknown Disease"
      const plant = classification?.plant_type || "Unknown Plant"
      const confidence = classification?.confidence ? (classification.confidence * 100).toFixed(2) : "N/A"

      const answer = contextual?.answer || "No detailed explanation available."

      const formattedResult = `
<strong>Plant:</strong> ${plant}<br>
<strong>Disease:</strong> ${disease}<br>
<strong>Confidence:</strong> ${confidence}%<br><br>
${answer}
      `

      setResult(formatMessage(formattedResult))

      // Set annotated image if available
      if (annotated?.image_url) {
        setAnnotatedImage(annotated.image_url)
      }
    } catch (err) {
      console.error("Error:", err)
      setError("Failed to analyze image. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateReport = async () => {
    if (!analysisData) {
      setError("No analysis data available. Please analyze an image first.")
      return
    }

    setGeneratingReport(true)
    setError("")

    try {
      const response = await fetch("http://127.0.0.1:5000/image/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(analysisData),
      })

      if (!response.ok) {
        throw new Error("Failed to generate report")
      }

      // Get the PDF blob from the response
      const blob = await response.blob()

      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob)

      // Create a temporary link and trigger download
      const link = document.createElement("a")
      link.href = url
      link.download = `crop-report-${new Date().getTime()}.pdf`
      document.body.appendChild(link)
      link.click()

      // Clean up
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Error generating report:", err)
      setError("Failed to generate report. Please try again.")
    } finally {
      setGeneratingReport(false)
    }
  }

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      <div className="relative border-b border-border bg-gradient-to-b from-background to-secondary/20 py-6 px-4 md:px-8 overflow-hidden w-full">
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-br from-accent/30 to-primary/30 rounded-lg mb-2">
            <ImageIcon className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Plant Disease Detector</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Upload leaf images for instant AI-powered analysis
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-auto w-full">
        <div className="max-w-2xl mx-auto w-full px-4 md:px-8 py-8">
          <Card
            className="border-2 border-dashed border-accent/30 bg-accent/5 rounded-xl p-8 mb-6 hover:border-accent/60 hover:bg-accent/10 transition-all cursor-pointer shadow-lg shadow-accent/5"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-gradient-to-br from-accent/20 to-primary/20 mb-4">
                <Upload className="w-8 h-8 text-accent" />
              </div>
              <p className="text-foreground font-semibold mb-2">Drop your plant image here or click to select</p>
              <p className="text-sm text-muted-foreground">PNG, JPG or JPEG up to 10MB</p>
              <Input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
            </div>
          </Card>

          {preview && (
            <Card className="glass border border-accent/20 rounded-xl p-4 mb-6 shadow-lg shadow-accent/5 animate-slide-up">
              <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide font-semibold">Selected Image</p>
              <img
                src={preview || "/placeholder.svg"}
                alt="Selected"
                className="w-full max-h-64 object-cover rounded-lg border border-accent/20"
              />
            </Card>
          )}

          {selectedFile && (
            <Card className="glass border border-accent/20 rounded-xl p-4 mb-6 shadow-lg shadow-accent/5 animate-slide-up">
              <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide font-semibold">
                Specific Question (Optional)
              </p>
              <Input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="E.g., What disease is this? How can I treat it?"
                className="glass bg-card/50 border-accent/20 text-foreground placeholder:text-muted-foreground focus:border-accent/40"
              />
            </Card>
          )}

          {error && (
            <Card className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl p-4 mb-6 flex items-start gap-3 animate-slide-up">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </Card>
          )}

          {annotatedImage && (
            <Card className="glass border border-accent/20 rounded-xl p-6 mb-6 shadow-lg shadow-accent/5 animate-slide-up">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-accent" />
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
                  Annotated Analysis
                </p>
              </div>
              <img
                src={annotatedImage || "/placeholder.svg"}
                alt="Annotated disease regions"
                className="w-full rounded-lg border border-accent/20"
              />
            </Card>
          )}

          {result && (
            <Card className="glass border border-accent/20 rounded-xl p-6 mb-6 shadow-lg shadow-accent/5 animate-slide-up">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-accent" />
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Analysis Result</p>
              </div>

              <div
                className="prose prose-invert max-w-none text-sm whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: result }}
              />
            </Card>
          )}

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleAnalyze}
              disabled={loading || !selectedFile}
              className="w-full py-6 btn-premium rounded-xl font-semibold shadow-lg shadow-accent/20"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Spinner className="w-4 h-4" />
                  Analyzing Image...
                </div>
              ) : (
                "Analyze Image"
              )}
            </Button>

            {result && (
              <Button
                onClick={handleGenerateReport}
                disabled={generatingReport}
                className="w-full py-6 btn-premium rounded-xl font-semibold shadow-lg shadow-accent/20 bg-green-600 hover:bg-green-700"
              >
                {generatingReport ? (
                  <div className="flex items-center gap-2">
                    <Spinner className="w-4 h-4" />
                    Generating Report...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <FileDown className="w-4 h-4" />
                    Generate & Download Report
                  </div>
                )}
              </Button>
            )}

            {selectedFile && (
              <Button
                onClick={() => {
                  setSelectedFile(null)
                  setPreview("")
                  setQuestion("")
                  setResult("")
                  setAnnotatedImage("") // Reset annotated image on clear
                  setAnalysisData(null)
                }}
                variant="outline"
                className="w-full border-accent/20 text-foreground hover:bg-accent/10 hover:border-accent/40"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
