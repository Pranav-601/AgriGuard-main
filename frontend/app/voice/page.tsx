"use client"

import { Input } from "@/components/ui/input"
import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import AppNavbar from "@/components/layout/app-navbar"
import { sendVoiceMessage } from "@/utils/api"
import { Mic, Upload, StopCircle, Sparkles, AlertCircle, CheckCircle } from "lucide-react"

const formatMessage = (text: string) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/(?:\r\n|\r|\n)/g, "<br>")
    .trim()
}

export default function VoicePage() {
  const [recording, setRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" })
        setAudioBlob(blob)
        stream.getTracks().forEach((t) => t.stop())
      }

      mediaRecorder.start()
      setRecording(true)
      setError("")
    } catch {
      setError("Microphone access denied. Please check permissions.")
    }
  }

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return
    mediaRecorderRef.current.stop()
    setRecording(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      setAudioBlob(file)
      setError("")
      setResult("")
    } else {
      setError("Select a valid audio file")
    }
  }

  const handleAnalyze = async () => {
    if (!audioBlob) return setError("Record or upload a file first")

    setLoading(true)
    setResult("")
    setError("")

    try {
      const audioFile = new File([audioBlob], "audio_query.webm", { type: audioBlob.type })
      const response = await sendVoiceMessage(audioFile)

      const file = response?.file_info
      const rag = response?.rag_response

      const filename = file?.filename || "Audio Query"
      const question = rag?.question || "Speech not recognized."
      const answer = rag?.answer || "No useful answer returned."

      const formatted = `
<strong>Audio Query Processed</strong><br>
• <strong>File:</strong> ${filename}<br><br>

<strong>Recognized Question:</strong><br>
${question}<br><br>

<hr style="border-color: rgba(255,255,255,0.25); margin: 10px 0;">

<strong>AI Response:</strong><br>
${answer}
      `

      setResult(formatMessage(formatted))
    } catch (err) {
      console.error(err)
      setError("Something went wrong. Please try again.")
    }

    setLoading(false)
  }

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      <div className="relative border-b border-border bg-gradient-to-b from-background to-secondary/20 py-6 px-4 md:px-8 overflow-hidden w-full">
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-br from-accent/30 to-primary/30 rounded-lg mb-2">
            <Mic className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Voice Assistant</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Describe symptoms and get instant help
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto w-full px-4 md:px-8 py-8">
        <Card className="glass border border-accent/20 rounded-lg p-8 mb-6 text-center">
          <button
            onClick={recording ? stopRecording : startRecording}
            disabled={loading}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all mx-auto ${
              recording ? "bg-destructive/20 border-2 border-destructive/40" : "bg-accent/10 border-2 border-accent/40"
            }`}
          >
            {recording ? (
              <StopCircle className="w-10 h-10 text-destructive" />
            ) : (
              <Mic className="w-10 h-10 text-accent" />
            )}
          </button>

          <p className="text-foreground font-semibold mt-3">{recording ? "Listening..." : "Tap to Record"}</p>

          <div className="mt-6 pt-6 border-t border-border">
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              disabled={loading || recording}
              className="w-full border-accent/20 text-foreground hover:text-gray-400 hover:bg-accent/10 hover:border-accent/40"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Audio File
            </Button>
            <Input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileSelect} className="hidden" />
          </div>
        </Card>

        {error && (
          <Card className="bg-destructive/10 border border-destructive/30 text-destructive p-4 mb-6 flex items-start gap-3 rounded-xl animate-slide-up">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </Card>
        )}

        {result && (
          <Card className="glass border border-accent/20 rounded-xl p-6 mb-6 shadow-lg shadow-accent/5 animate-slide-up">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-accent" />
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Analysis Result</p>
            </div>
            <div
              className="prose prose-invert max-w-none text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: result }}
            />
          </Card>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={recording ? stopRecording : startRecording}
            disabled={loading || audioBlob !== null}
            className={`flex-1 py-6 font-semibold rounded-lg ${
              recording ? "bg-destructive/80 text-foreground hover:bg-destructive/90" : "btn-premium"
            }`}
          >
            {recording ? "Stop Recording" : "Record Again"}
          </Button>

          <Button
            onClick={handleAnalyze}
            disabled={loading || !audioBlob}
            className="flex-1 py-6 btn-premium rounded-lg font-semibold"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Spinner className="w-4 h-4" />
                Analyzing...
              </div>
            ) : (
              "Analyze Audio"
            )}
          </Button>
        </div>

        {audioBlob && (
          <Button
            onClick={() => {
              setAudioBlob(null)
              setResult("")
            }}
            variant="outline"
            className="w-full mt-3 border-accent/20 text-foreground hover:bg-accent/10 hover:border-accent/40"
          >
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}
