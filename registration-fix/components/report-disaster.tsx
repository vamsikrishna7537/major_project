"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { AlertCircle, Camera, Send, MapPin, Loader2, Clock, X, Upload } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"

// Define the report type
export type DisasterReport = {
  id: string
  type: string
  location: string
  description: string
  timestamp: Date
  status: "pending" | "verified" | "rejected"
  userName: string
  userInitials: string
  photos: string[] // Array of base64 encoded images
}

export default function ReportDisaster() {
  const [loading, setLoading] = useState(false)
  const [disasterType, setDisasterType] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [gettingLocation, setGettingLocation] = useState(false)
  const [reports, setReports] = useState<DisasterReport[]>([])
  const [photos, setPhotos] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  // Add these lines after the existing state declarations:
  const [filterType, setFilterType] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  // Load reports from localStorage on component mount
  useEffect(() => {
    const savedReports = localStorage.getItem("disasterReports")
    if (savedReports) {
      try {
        // Parse the JSON string and convert timestamp strings back to Date objects
        const parsedReports = JSON.parse(savedReports).map((report: any) => ({
          ...report,
          timestamp: new Date(report.timestamp),
          photos: report.photos || [],
        }))
        setReports(parsedReports)
      } catch (error) {
        console.error("Error parsing saved reports:", error)
      }
    }
  }, [])

  // Save reports to localStorage whenever they change
  useEffect(() => {
    if (reports.length > 0) {
      localStorage.setItem("disasterReports", JSON.stringify(reports))
    }
  }, [reports])

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser does not support geolocation",
        variant: "destructive",
      })
      return
    }

    setGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        setGettingLocation(false)
      },
      (error) => {
        toast({
          title: "Location error",
          description: error.message || "Failed to get your location",
          variant: "destructive",
        })
        setGettingLocation(false)
      },
    )
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // Limit to 5 photos
    if (photos.length + files.length > 5) {
      toast({
        title: "Too many photos",
        description: "You can upload a maximum of 5 photos per report",
        variant: "destructive",
      })
      return
    }

    // Convert each file to base64
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          setPhotos((prev) => [...prev, e.target!.result as string])
        }
      }
      reader.readAsDataURL(file)
    })

    // Clear the input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!disasterType || !location) {
      toast({
        title: "Missing information",
        description: "Please select a disaster type and provide a location",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      // Get user info from localStorage or use a default
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}")

      // Generate random user initials for demo purposes if not logged in
      let userName = userInfo.name || ""
      let userInitials = userInfo.initials || ""

      if (!userName) {
        const firstNames = ["John", "Jane", "Alex", "Sarah", "Michael", "Emma"]
        const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Miller"]
        const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)]
        const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)]
        userInitials = `${randomFirstName.charAt(0)}${randomLastName.charAt(0)}`
        userName = `${randomFirstName} ${randomLastName}`
      }

      // Create a new report
      const newReport: DisasterReport = {
        id: Date.now().toString(),
        type: disasterType,
        location,
        description,
        timestamp: new Date(),
        status: "pending",
        userName,
        userInitials,
        photos: photos,
      }

      // Add the new report to the state
      setReports((prevReports) => [newReport, ...prevReports])

      toast({
        title: "Report submitted",
        description: "Thank you for contributing to our disaster monitoring system",
      })

      // Reset form
      setDisasterType("")
      setLocation("")
      setDescription("")
      setPhotos([])
    } catch (error) {
      toast({
        title: "Error submitting report",
        description: "Please try again later",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-500">Verified</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return (
          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
            Pending
          </Badge>
        )
    }
  }

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60)
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`
    }

    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`
    }

    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`
  }

  // Add this computed value before the return statement:
  const filteredReports = reports
    .filter((report) => (filterType ? report.type === filterType : true))
    .filter((report) => (statusFilter ? report.status === statusFilter : true))

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <AlertCircle className="mr-2 h-5 w-5 text-destructive" />
          Disaster Reporting System
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="submit">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="submit">Submit Report</TabsTrigger>
            <TabsTrigger value="view">
              View Reports
              {reports.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {reports.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="submit">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disaster-type">Disaster Type</Label>
                <Select value={disasterType} onValueChange={setDisasterType}>
                  <SelectTrigger id="disaster-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="earthquake">Earthquake</SelectItem>
                    <SelectItem value="flood">Flood</SelectItem>
                    <SelectItem value="fire">Fire</SelectItem>
                    <SelectItem value="hurricane">Hurricane/Cyclone</SelectItem>
                    <SelectItem value="landslide">Landslide</SelectItem>
                    <SelectItem value="tornado">Tornado</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="flex gap-2">
                  <Input
                    id="location"
                    placeholder="Enter location (e.g., city, state, country)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" onClick={handleGetLocation} disabled={gettingLocation}>
                    {gettingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide details about the disaster"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Photos</Label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  multiple
                  className="hidden"
                />

                {photos.length > 0 ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {photos.map((photo, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photo || "/placeholder.svg"}
                            alt={`Uploaded photo ${index + 1}`}
                            className="h-24 w-full object-cover rounded-md border"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 5 && (
                        <button
                          type="button"
                          onClick={triggerFileInput}
                          className="h-24 w-full border border-dashed rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Upload className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {photos.length}/5 photos added. Click on a photo to remove it.
                    </p>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center justify-center"
                    onClick={triggerFileInput}
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Add Photos (Max 5)
                  </Button>
                )}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={loading} className="flex items-center">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Report
                    </>
                  )}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="view">
            {reports.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="mx-auto h-12 w-12 mb-4 opacity-20" />
                <p>No disaster reports have been submitted yet.</p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap gap-2">
                  <Button
                    variant={filterType === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterType(null)}
                    className="bg-card/80 backdrop-blur-sm shadow-md"
                  >
                    All Types
                  </Button>
                  {Array.from(new Set(reports.map((r) => r.type))).map((type) => (
                    <Button
                      key={type}
                      variant={filterType === type ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterType(type)}
                      className="bg-card/80 backdrop-blur-sm shadow-md capitalize"
                    >
                      {type}
                    </Button>
                  ))}
                </div>
                <div className="mb-4 flex justify-between items-center">
                  <p className="text-sm font-medium">Filter by status:</p>
                  <div className="flex gap-2">
                    <Button
                      variant={statusFilter === null ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter(null)}
                    >
                      All
                    </Button>
                    <Button
                      variant={statusFilter === "pending" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter("pending")}
                      className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/20"
                    >
                      Pending
                    </Button>
                    <Button
                      variant={statusFilter === "verified" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter("verified")}
                      className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20"
                    >
                      Verified
                    </Button>
                  </div>
                </div>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-4">
                    {filteredReports.map((report) => (
                      <div key={report.id} className="border rounded-lg p-4 bg-card">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center">
                            <Avatar className="h-8 w-8 mr-2">
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {report.userInitials}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{report.userName}</p>
                              <p className="text-xs text-muted-foreground flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatTimeAgo(report.timestamp)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="capitalize">{report.type}</Badge>
                            {getStatusBadge(report.status)}
                          </div>
                        </div>
                        <p className="text-sm mb-2">{report.description}</p>
                        <p className="text-xs text-muted-foreground flex items-center mb-2">
                          <MapPin className="h-3 w-3 mr-1" />
                          {report.location}
                        </p>

                        {report.photos && report.photos.length > 0 && (
                          <div className="mt-3">
                            <div className="grid grid-cols-3 gap-2">
                              {report.photos.map((photo, index) => (
                                <img
                                  key={index}
                                  src={photo || "/placeholder.svg"}
                                  alt={`Report photo ${index + 1}`}
                                  className="h-20 w-full object-cover rounded-md border"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
