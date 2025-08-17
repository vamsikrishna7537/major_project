"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { MapPin, AlertTriangle, AlertCircle, Info, ZoomIn, ZoomOut, Layers } from "lucide-react"
import { fetchDisasters, sendSmsAlert } from "@/lib/api"
import type { Disaster } from "@/types/disaster"
import { useToast } from "@/components/ui/use-toast"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DisasterMap() {
  const [disasters, setDisasters] = useState<Disaster[]>([])
  const [loading, setLoading] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [activeDisaster, setActiveDisaster] = useState<Disaster | null>(null)
  const [mapType, setMapType] = useState<"standard" | "satellite" | "heatmap">("standard")
  const [filterType, setFilterType] = useState<string | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    const loadDisasters = async () => {
      try {
        setLoading(true)
        const data = await fetchDisasters()

        // Add a small delay to ensure smooth loading transition
        setTimeout(() => {
          setDisasters(data)

          // Check for user-submitted reports in localStorage
          const savedReports = localStorage.getItem("disasterReports")
          if (savedReports) {
            try {
              // Parse the JSON string and convert timestamp strings back to Date objects
              const userReports = JSON.parse(savedReports).map((report: any) => ({
                id: report.id,
                type: report.type,
                location: report.location,
                coordinates: {
                  // Generate random coordinates near the center of the map for demo purposes
                  lat: 35 + (Math.random() * 10 - 5),
                  lng: -95 + (Math.random() * 10 - 5),
                },
                severity: report.status === "verified" ? "moderate" : "slight",
                timestamp: new Date(report.timestamp),
                verified: report.status === "verified",
                reports: 1,
                description: report.description,
                userSubmitted: true,
              }))

              // Combine API disasters with user-submitted reports
              setDisasters((prevDisasters) => [...prevDisasters, ...userReports])
            } catch (error) {
              console.error("Error parsing saved reports:", error)
            }
          }
          setLoading(false)
        }, 800)
      } catch (error) {
        console.error("Failed to fetch disasters:", error)
        toast({
          title: "Error loading disaster data",
          description: "Please try again later. Using cached data if available.",
          variant: "destructive",
        })

        // Try to use cached data if available
        const cachedData = localStorage.getItem("cachedDisasterData")
        if (cachedData) {
          try {
            const parsedData = JSON.parse(cachedData)
            setDisasters(
              parsedData.map((d: any) => ({
                ...d,
                timestamp: new Date(d.timestamp),
              })),
            )
          } catch (e) {
            console.error("Error parsing cached data:", e)
          }
        }

        setLoading(false)
      }
    }

    loadDisasters()

    // Cache disaster data for offline use
    return () => {
      if (disasters.length > 0) {
        localStorage.setItem("cachedDisasterData", JSON.stringify(disasters))
      }
    }
  }, [toast])

  const enableLocationAlerts = () => {
    toast({
      title: "Location alerts",
      description: "Please use the SMS Notification Service to set up location-based alerts.",
    })
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "moderate":
        return <AlertCircle className="h-4 w-4 text-amber-500" />
      case "slight":
        return <Info className="h-4 w-4 text-blue-500" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge className="bg-gradient-to-r from-red-600 to-red-500">Critical</Badge>
      case "moderate":
        return <Badge className="bg-gradient-to-r from-amber-600 to-amber-500">Moderate</Badge>
      case "slight":
        return <Badge className="bg-gradient-to-r from-blue-600 to-blue-500">Slight</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  const getDisasterColor = (type: string) => {
    switch (type) {
      case "earthquake":
        return "#FFA500" // Orange
      case "flood":
        return "#1E90FF" // Blue
      case "fire":
        return "#FF4500" // Red-Orange
      case "hurricane":
        return "#8A2BE2" // Blue-Violet
      case "landslide":
        return "#8B4513" // Brown
      case "tornado":
        return "#20B2AA" // Light Sea Green
      default:
        return "#808080" // Gray
    }
  }

  const getDisasterMarkerSize = (severity: string) => {
    switch (severity) {
      case "critical":
        return 24
      case "moderate":
        return 18
      case "slight":
        return 12
      default:
        return 16
    }
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.2, 2))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.2, 0.6))
  }

  const sendEmergencyAlert = async (disaster: Disaster) => {
    try {
      // Check if user has registered for SMS alerts
      const savedAlerts = localStorage.getItem("smsAlerts")
      if (!savedAlerts) return

      const parsedAlerts = JSON.parse(savedAlerts)
      if (parsedAlerts.length === 0) return

      // Get the most recent alert registration
      const latestAlert = parsedAlerts[0]

      if (disaster.severity === "critical") {
        const message = `EMERGENCY ALERT: ${disaster.type.toUpperCase()} detected in ${disaster.location}. Take immediate precautions.`
        await sendSmsAlert(latestAlert.phoneNumber, message, latestAlert.location)

        toast({
          title: "Emergency SMS Alert Sent",
          description: "A critical alert has been sent to your registered mobile number.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error sending emergency SMS alert:", error)
    }
  }

  const handleDisasterClick = (disaster: Disaster) => {
    setActiveDisaster(disaster)

    // Send SMS alert for critical disasters
    if (disaster.severity === "critical") {
      sendEmergencyAlert(disaster)
    }
  }

  const filteredDisasters = filterType ? disasters.filter((d) => d.type === filterType) : disasters

  return (
    <div className="relative h-full">
      {loading ? (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="relative w-16 h-16 mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-4 border-t-transparent border-r-primary border-b-transparent border-l-transparent animate-spin animation-delay-150"></div>
            <div className="absolute inset-4 rounded-full border-4 border-t-transparent border-r-transparent border-b-primary border-l-transparent animate-spin animation-delay-300"></div>
          </div>
          <div className="text-center">
            <p className="font-medium mb-1">Loading disaster data...</p>
            <p className="text-sm text-muted-foreground">Fetching real-time information from global sources</p>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={mapRef}
            className="h-full bg-muted relative overflow-hidden"
            style={{
              backgroundImage: mapType === "satellite" ? "url('/placeholder.svg?height=600&width=800')" : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
              transform: `scale(${zoom})`,
              transition: "transform 0.3s ease-out",
            }}
          >
            {/* Map visualization */}
            <div className="absolute inset-0 disaster-map-container">
              {mapType === "standard" && (
                <svg width="100%" height="100%" className="absolute inset-0">
                  {/* Grid lines for map */}
                  <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
                    <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Continent outlines - simplified for demo */}
                  <path
                    d="M 100,100 C 120,80 200,90 250,110 C 300,130 320,180 310,220 C 300,260 250,280 200,270 C 150,260 120,220 100,180 Z"
                    fill="rgba(255,255,255,0.05)"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  />
                  <path
                    d="M 400,150 C 420,130 480,140 520,160 C 560,180 580,230 570,270 C 560,310 510,330 460,320 C 410,310 380,270 380,230 Z"
                    fill="rgba(255,255,255,0.05)"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  />
                </svg>
              )}

              {mapType === "heatmap" && (
                <div className="absolute inset-0 bg-black opacity-80">
                  {filteredDisasters.map((disaster, index) => (
                    <div
                      key={index}
                      className="absolute rounded-full blur-xl"
                      style={{
                        backgroundColor: getDisasterColor(disaster.type),
                        width:
                          disaster.severity === "critical"
                            ? "150px"
                            : disaster.severity === "moderate"
                              ? "100px"
                              : "60px",
                        height:
                          disaster.severity === "critical"
                            ? "150px"
                            : disaster.severity === "moderate"
                              ? "100px"
                              : "60px",
                        opacity: disaster.severity === "critical" ? 0.7 : disaster.severity === "moderate" ? 0.5 : 0.3,
                        left: `${((disaster.coordinates.lng + 180) / 360) * 100}%`,
                        top: `${((90 - disaster.coordinates.lat) / 180) * 100}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Disaster markers */}
              {filteredDisasters.map((disaster, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="absolute cursor-pointer"
                  style={{
                    left: `${((disaster.coordinates.lng + 180) / 360) * 100}%`,
                    top: `${((90 - disaster.coordinates.lat) / 180) * 100}%`,
                    transform: "translate(-50%, -50%)",
                    zIndex: disaster.severity === "critical" ? 30 : disaster.severity === "moderate" ? 20 : 10,
                  }}
                  onClick={() => handleDisasterClick(disaster)}
                >
                  <div
                    className="rounded-full flex items-center justify-center border-2 border-white shadow-lg"
                    style={{
                      backgroundColor: getDisasterColor(disaster.type),
                      width: `${getDisasterMarkerSize(disaster.severity)}px`,
                      height: `${getDisasterMarkerSize(disaster.severity)}px`,
                    }}
                  >
                    {disaster.severity === "critical" && (
                      <div className="absolute w-full h-full rounded-full animate-ping bg-red-500 opacity-75" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Disaster info popup */}
            <AnimatePresence>
              {activeDisaster && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-card rounded-lg shadow-lg border p-4 max-w-xs w-full z-20"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      {getSeverityIcon(activeDisaster.severity)}
                      <h3 className="ml-2 font-semibold capitalize">{activeDisaster.type}</h3>
                    </div>
                    {getSeverityBadge(activeDisaster.severity)}
                  </div>
                  <p className="text-sm mt-2">{activeDisaster.location}</p>
                  <p className="text-xs text-muted-foreground mt-1">{activeDisaster.timestamp.toLocaleString()}</p>
                  <p className="text-sm mt-2">{activeDisaster.description}</p>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-xs bg-secondary px-2 py-1 rounded-full">
                      {activeDisaster.reports} reports
                    </span>
                    <Button size="sm" variant="outline" onClick={() => setActiveDisaster(null)}>
                      Close
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Map controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <Button
                variant="secondary"
                size="icon"
                onClick={handleZoomIn}
                className="bg-card/80 backdrop-blur-sm shadow-md"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={handleZoomOut}
                className="bg-card/80 backdrop-blur-sm shadow-md"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" className="bg-card/80 backdrop-blur-sm shadow-md">
                    <Layers className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Map Type</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setMapType("standard")}>Standard</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setMapType("satellite")}>Satellite</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setMapType("heatmap")}>Heatmap</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Filter controls */}
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              <Button
                variant={filterType === null ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType(null)}
                className="bg-card/80 backdrop-blur-sm shadow-md"
              >
                All
              </Button>
              {Array.from(new Set(disasters.map((d) => d.type))).map((type) => (
                <Button
                  key={type}
                  variant={filterType === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterType(type)}
                  className="bg-card/80 backdrop-blur-sm shadow-md"
                  style={{
                    borderColor: getDisasterColor(type),
                    color: filterType === type ? "white" : getDisasterColor(type),
                    backgroundColor: filterType === type ? getDisasterColor(type) : "transparent",
                  }}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="absolute bottom-4 right-4 z-10">
            <Button
              onClick={enableLocationAlerts}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
            >
              <MapPin className="mr-2 h-4 w-4" />
              Set Up Alerts
            </Button>
          </div>

          {/* Legend */}
          <div className="absolute top-4 left-4 bg-card/80 backdrop-blur-sm p-3 rounded-lg border shadow-md">
            <h4 className="text-xs font-semibold mb-2">Disaster Legend</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-xs">Critical</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-xs">Moderate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs">Slight</span>
              </div>
            </div>
          </div>

          {/* Stats overlay */}
          <div className="absolute bottom-16 right-4 bg-card/80 backdrop-blur-sm p-3 rounded-lg border shadow-md">
            <div className="text-xs space-y-1">
              <div className="flex justify-between gap-4">
                <span>Critical:</span>
                <span className="font-medium">{disasters.filter((d) => d.severity === "critical").length}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Moderate:</span>
                <span className="font-medium">{disasters.filter((d) => d.severity === "moderate").length}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Slight:</span>
                <span className="font-medium">{disasters.filter((d) => d.severity === "slight").length}</span>
              </div>
              <div className="border-t border-border pt-1 mt-1">
                <div className="flex justify-between gap-4">
                  <span>Total:</span>
                  <span className="font-medium">{disasters.length}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
