"use client"

import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

interface Coordinate {
  lat: number
  lng: number
}

interface MapComponentProps {
  onPointSelected: (point: Coordinate) => void
  selectedPoints: Coordinate[]
}

const defaultIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
})

const selectedIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [30, 46],
  iconAnchor: [15, 46],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
  className: "selected-marker",
})

export default function MapComponent({ onPointSelected, selectedPoints }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const [pointCount, setPointCount] = useState(0)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    const map = mapInstanceRef.current

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (selectedPoints.length < 3) {
        const { lat, lng } = e.latlng
        const newPoint = { lat, lng }

        console.log("[v0] Map clicked at:", newPoint)
        console.log("[v0] Current point count:", selectedPoints.length + 1)

        const marker = L.marker([lat, lng], { icon: defaultIcon }).addTo(map)
        marker.bindPopup(
          `<div><strong>Point ${selectedPoints.length + 1}</strong><br>Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}</div>`,
        )
        marker.openPopup()

        markersRef.current.push(marker)
        onPointSelected(newPoint)
      }
    }

    map.on("click", handleMapClick)

    return () => {
      map.off("click", handleMapClick)
    }
  }, [selectedPoints, onPointSelected])

  useEffect(() => {
    markersRef.current.forEach((marker, index) => {
      if (index === selectedPoints.length - 1) {
        marker.setIcon(selectedIcon)
      }
    })
  }, [selectedPoints])

  useEffect(() => {
    if (selectedPoints.length === 0) {
      markersRef.current.forEach((marker) => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.removeLayer(marker)
        }
      })
      markersRef.current = []
      console.log("[v0] All markers cleared from map")
    }
  }, [selectedPoints.length])

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        markersRef.current.forEach((marker) => mapInstanceRef.current?.removeLayer(marker))
        markersRef.current = []
      }
    }
  }, [])

  return <div ref={mapRef} className="w-full h-full rounded-lg" style={{ minHeight: "400px" }} />
}
