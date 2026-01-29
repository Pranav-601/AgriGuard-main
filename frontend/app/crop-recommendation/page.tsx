"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import AppNavbar from "@/components/layout/app-navbar"
import MapComponent from "@/components/crop-recommendation/map-component"
import RecommendationCard from "@/components/crop-recommendation/recommendation-card"
import { MapPin, Sparkles, AlertCircle, Globe } from "lucide-react"

interface Coordinate {
  lat: number
  lng: number
}

interface Crop {
  name: string
  rationale: string
  risk_notes: string
  sowing_window: string
}

interface BackendResponse {
  success: boolean
  centroid: Coordinate
  location: {
    reverse_geocode: {
      address_line1: string
      address_line2: string
      city: string
      state: string
      country: string
    }
    summary: string
  }
  recommendations: {
    region: string
    crops: Crop[]
  }
  polygon_id: string
  selected_polygon_name: string
  user: string
}

export default function CropRecommendationPage() {
  const [selectedPoints, setSelectedPoints] = useState<Coordinate[]>([])
  const [recommendationData, setRecommendationData] = useState<BackendResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handlePointSelected = (point: Coordinate) => {
    if (selectedPoints.length < 3) {
      setSelectedPoints([...selectedPoints, point])
      console.log(`[v0] Point ${selectedPoints.length + 1} added:`, point)
    }
  }

  const handleClearPoints = () => {
    setSelectedPoints([])
    setRecommendationData(null)
    setError("")
    console.log("[v0] All points cleared")
  }

  const handleGetRecommendations = async () => {
    if (selectedPoints.length !== 3) {
      setError("Please select exactly 3 points on the map")
      return
    }

    setLoading(true)
    setError("")
    setRecommendationData(null)

    try {
      const payload = {
        points: selectedPoints,
        name: "My Farm Plot",
        description: "Primary area for crop monitoring and field analysis",
      }

      // Step 1: Save polygon
      const saveRes = await fetch("http://127.0.0.1:5000/geometry/save-polygon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      })

      if (!saveRes.ok) {
        throw new Error("Failed to save polygon")
      }

      console.log("[v0] Polygon saved!")

      // Step 2: Fetch crop recommendations
      const recRes = await fetch("http://127.0.0.1:5000/crop-recommendation/recommendations", {
        method: "GET",
        credentials: "include",
      })

      if (!recRes.ok) {
        const errResp = await recRes.json().catch(() => ({}))
        console.error("[v0] Backend error response:", errResp)
        throw new Error(errResp.details || errResp.error || "Unknown server error")
      }

      const recData: BackendResponse = await recRes.json()
      console.log("[v0] Recommendations received:", recData)

      setRecommendationData(recData)
    } catch (err: any) {
      console.error("[v0] Error:", err)
      setError(err.message || "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dark min-h-screen w-full bg-background flex flex-col overflow-x-hidden">
      <AppNavbar />

      {/* Header Section */}
      <div className="relative border-b border-border bg-gradient-to-b from-background to-secondary/20 py-6 px-4 md:px-8 overflow-hidden w-full">
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-br from-accent/30 to-primary/30 rounded-lg mb-2">
            <MapPin className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Crop Recommendation</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Mark your farmland to get AI-powered crop recommendations
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 w-full overflow-hidden px-4 md:px-8 py-8">
        {/* Map Section */}
        <div className="flex-1 flex flex-col min-h-0 lg:min-h-screen">
          <Card className="glass border border-accent/20 rounded-xl overflow-hidden shadow-lg shadow-accent/5 flex-1 flex flex-col">
            <div className="p-4 border-b border-accent/10 bg-background/50">
              <h2 className="text-lg font-semibold text-foreground mb-2">Select 3 Points on Your Farmland</h2>
              <p className="text-sm text-muted-foreground">Click on the map to mark each corner of your farm</p>
            </div>

            <div className="flex-1 min-h-0 relative">
              <MapComponent onPointSelected={handlePointSelected} selectedPoints={selectedPoints} />

              {/* Points Counter */}
              <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm border border-accent/20 rounded-lg px-4 py-2 shadow-lg z-10">
                <p className="text-sm font-semibold text-foreground">
                  Points: <span className="text-accent">{selectedPoints.length}</span>/3
                </p>
              </div>
            </div>

            {/* Map Controls */}
            <div className="p-4 border-t border-accent/10 bg-background/50 flex gap-3">
              <Button
                onClick={handleClearPoints}
                variant="outline"
                className="flex-1 border-accent/20 text-foreground hover:bg-accent/10 hover:border-accent/40 bg-transparent"
              >
                Clear Points
              </Button>
              <Button
                onClick={handleGetRecommendations}
                disabled={selectedPoints.length !== 3 || loading}
                className="flex-1 btn-premium rounded-lg font-semibold"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Spinner className="w-4 h-4" />
                    Getting Recommendations...
                  </div>
                ) : (
                  "Get Recommendations"
                )}
              </Button>
            </div>
          </Card>
        </div>

        {/* Recommendations Section */}
        <div className="w-full lg:w-96 flex flex-col gap-4 max-h-screen overflow-y-auto">
          {error && (
            <Card className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{error}</p>
            </Card>
          )}

          {selectedPoints.length > 0 && (
            <Card className="glass border border-accent/20 rounded-xl p-4 shadow-lg shadow-accent/5">
              <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
                Selected Coordinates
              </h3>
              <div className="space-y-2">
                {selectedPoints.map((point, index) => (
                  <div
                    key={index}
                    className="bg-background/50 border border-accent/10 rounded-lg px-3 py-2 text-xs text-muted-foreground"
                  >
                    <p className="font-semibold text-foreground mb-1">Point {index + 1}</p>
                    <p>Lat: {point.lat.toFixed(6)}</p>
                    <p>Lng: {point.lng.toFixed(6)}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {recommendationData && (
            <>
              <Card className="glass border border-accent/20 rounded-xl p-4 shadow-lg shadow-accent/5">
                <div className="flex items-start gap-3 mb-3">
                  <Globe className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-2">
                      Location Details
                    </h3>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p>
                        <span className="font-semibold text-foreground">
                          {recommendationData.location.reverse_geocode.address_line1}
                        </span>
                      </p>
                      <p>{recommendationData.location.reverse_geocode.address_line2}</p>
                      <p className="text-accent font-semibold mt-2">
                        Region: {recommendationData.recommendations.region}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="glass border border-accent/20 rounded-xl p-4 shadow-lg shadow-accent/5">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-3">Farm Information</h3>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">Plot Name:</span>{" "}
                    {recommendationData.selected_polygon_name}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Plot ID:</span> {recommendationData.polygon_id}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Centroid:</span>{" "}
                    {recommendationData.centroid.lat.toFixed(6)}, {recommendationData.centroid.lng.toFixed(6)}
                  </p>
                </div>
              </Card>
            </>
          )}

          {recommendationData?.recommendations.crops && recommendationData.recommendations.crops.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide px-1">Recommended Crops</h3>
              {recommendationData.recommendations.crops.map((crop, index) => (
                <RecommendationCard key={index} crop={crop} index={index} />
              ))}
            </div>
          )}

          {recommendationData === null && selectedPoints.length === 3 && !loading && (
            <Card className="glass border border-accent/20 rounded-xl p-6 text-center shadow-lg shadow-accent/5">
              <p className="text-sm text-muted-foreground">
                Click "Get Recommendations" to analyze your farmland and receive crop suggestions
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
