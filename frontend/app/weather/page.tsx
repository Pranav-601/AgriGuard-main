"use client"

import { useState, useEffect } from "react"
import { Cloud, AlertTriangle, Package, MapPin, Sparkles, Droplets, Wind, Sun } from "lucide-react"
import AppNavbar from "@/components/layout/app-navbar"
import { Card } from "@/components/ui/card"

interface ForecastDay {
  date: string
  max_temp: number
  min_temp: number
  humidity: number
  wind_speed: number
  uv_index: number
  rain: number
  precip_probability: number
  weather_main: string
  weather_description: string
}

interface Advisory {
  daily_guidance: Array<{
    date: string
    recommended_actions: string[]
    risk_focus: string
  }>
  location: string
  overview: string
  resource_preparation: string[]
}

interface WeatherData {
  advisory: Advisory
  forecast: ForecastDay[]
  data_source: {
    endpoint: string
    mode: string
    note: string
    provider: string
  }
  location: {
    lat: number
    lon: number
    source: string
    units: string
  }
  success: boolean
  user: string
}

export default function WeatherPage() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true)
        const response = await fetch("http://127.0.0.1:5000/weather/forecast-advisory", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (!response.ok) {
          throw new Error(`Weather API error: ${response.status}`)
        }

        const data = await response.json()
        console.log("[v0] Weather data fetched:", data)
        setWeatherData(data)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load weather data"
        setError(errorMessage)
        console.error("[v0] Weather fetch error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchWeatherData()
  }, [])

  if (loading) {
    return (
      <div className="dark min-h-screen w-full bg-background flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Cloud className="w-12 h-12 text-accent animate-pulse mx-auto" />
            <p className="text-muted-foreground">Loading weather forecast...</p>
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

  if (!weatherData || !weatherData.advisory) {
    return (
      <div className="dark min-h-screen w-full bg-background flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">No weather data available</p>
        </div>
      </div>
    )
  }

  const currentAdvisory = weatherData.advisory.daily_guidance[selectedDay]
  const currentForecast = weatherData.forecast[selectedDay]

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      {/* Header Section */}
      <div className="relative border-b border-border bg-gradient-to-b from-background to-secondary/20 py-6 px-4 md:px-8 overflow-hidden w-full">
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-br from-accent/30 to-primary/30 rounded-lg mb-2">
            <Cloud className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Weather Forecast</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            7-day weather advisory and farming guidance
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-auto w-full">
        <div className="max-w-4xl mx-auto w-full px-4 md:px-8 py-8 space-y-6">
          {/* Overview Card */}
          <Card className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold text-foreground">Location</h2>
            </div>
            <p className="text-muted-foreground mb-4">{weatherData.advisory.location}</p>
            <h3 className="text-sm font-semibold text-accent mb-2 uppercase tracking-wide">Overview</h3>
            <p className="text-foreground leading-relaxed">{weatherData.advisory.overview}</p>
          </Card>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left - Guidance & Weather Metrics */}
            <div className="lg:col-span-2 space-y-6">
              {/* Weather Metrics */}
              {currentForecast && (
                <Card className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 animate-slide-up">
                  <h3 className="text-lg font-semibold text-foreground mb-4">
                    Weather Conditions - {currentForecast.date}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-secondary/50 rounded-lg p-4 text-center">
                      <Sun className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">Temperature</p>
                      <p className="text-lg font-semibold text-foreground">{currentForecast.max_temp}°C</p>
                      <p className="text-xs text-muted-foreground">↓ {currentForecast.min_temp}°C</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-4 text-center">
                      <Droplets className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">Humidity</p>
                      <p className="text-lg font-semibold text-foreground">{currentForecast.humidity}%</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-4 text-center">
                      <Wind className="w-5 h-5 text-sky-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">Wind Speed</p>
                      <p className="text-lg font-semibold text-foreground">{currentForecast.wind_speed} m/s</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-4 text-center">
                      <Sun className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">UV Index</p>
                      <p className="text-lg font-semibold text-foreground">{currentForecast.uv_index.toFixed(1)}</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
                    <p className="text-sm text-foreground">
                      <span className="font-semibold">Weather:</span> {currentForecast.weather_description}
                    </p>
                  </div>
                </Card>
              )}

              {/* Daily Guidance */}
              <Card className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 animate-slide-up">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-orange-400" />
                  <h3 className="text-lg font-semibold text-foreground">Daily Guidance</h3>
                </div>
                <div className="mb-4 p-3 bg-orange-400/10 border border-orange-400/20 rounded-lg">
                  <p className="text-sm font-semibold text-orange-400">Risk Focus: {currentAdvisory.risk_focus}</p>
                </div>
                <ul className="space-y-3">
                  {currentAdvisory.recommended_actions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-accent mt-1 flex-shrink-0">•</span>
                      <span className="text-foreground">{action}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Right - Resources & Day Selector */}
            <div className="space-y-6">
              {/* Resource Preparation */}
              <Card className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 animate-slide-up">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-foreground">Resources</h3>
                </div>
                <ul className="space-y-3">
                  {weatherData.advisory.resource_preparation.map((resource, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-accent flex-shrink-0">✓</span>
                      <span className="text-sm text-foreground">{resource}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Day Selector */}
              <Card className="glass border border-accent/20 rounded-xl p-6 shadow-lg shadow-accent/5 animate-slide-up">
                <h3 className="text-lg font-semibold text-foreground mb-4">7-Day Forecast</h3>
                <div className="space-y-2">
                  {weatherData.advisory.daily_guidance.map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedDay(idx)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                        selectedDay === idx
                          ? "bg-accent/20 border border-accent text-accent"
                          : "bg-secondary/50 hover:bg-secondary/70 text-foreground border border-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{day.date}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{day.risk_focus}</p>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
