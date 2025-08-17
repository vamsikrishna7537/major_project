"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Bell, Phone, MapPin, AlertTriangle, CheckCircle, Loader2, Globe } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Add import for the MobileConfirmationDialog
import MobileConfirmationDialog from "@/components/mobile-confirmation-dialog"

// Define the alert type
type SmsAlert = {
  id: string
  phoneNumber: string
  countryCode: string
  location: string
  message: string
  timestamp: Date
  status: "sent" | "failed" | "pending"
}

// Country codes for international phone numbers
const countryCodes = [
  { code: "+1", country: "United States/Canada" },
  { code: "+44", country: "United Kingdom" },
  { code: "+91", country: "India" },
  { code: "+61", country: "Australia" },
  { code: "+33", country: "France" },
  { code: "+49", country: "Germany" },
  { code: "+81", country: "Japan" },
  { code: "+86", country: "China" },
  { code: "+7", country: "Russia" },
  { code: "+55", country: "Brazil" },
  { code: "+52", country: "Mexico" },
  { code: "+27", country: "South Africa" },
  { code: "+234", country: "Nigeria" },
  { code: "+82", country: "South Korea" },
  { code: "+39", country: "Italy" },
  { code: "+34", country: "Spain" },
  { code: "+31", country: "Netherlands" },
  { code: "+46", country: "Sweden" },
  { code: "+41", country: "Switzerland" },
  { code: "+971", country: "United Arab Emirates" },
  { code: "+966", country: "Saudi Arabia" },
  { code: "+65", country: "Singapore" },
  { code: "+64", country: "New Zealand" },
  { code: "+60", country: "Malaysia" },
  { code: "+62", country: "Indonesia" },
  { code: "+63", country: "Philippines" },
  { code: "+66", country: "Thailand" },
  { code: "+84", country: "Vietnam" },
  { code: "+20", country: "Egypt" },
  { code: "+90", country: "Turkey" },
  { code: "+351", country: "Portugal" },
  { code: "+30", country: "Greece" },
  { code: "+48", country: "Poland" },
  { code: "+380", country: "Ukraine" },
  { code: "+40", country: "Romania" },
  { code: "+36", country: "Hungary" },
  { code: "+420", country: "Czech Republic" },
  { code: "+43", country: "Austria" },
  { code: "+32", country: "Belgium" },
  { code: "+45", country: "Denmark" },
  { code: "+358", country: "Finland" },
  { code: "+47", country: "Norway" },
  { code: "+353", country: "Ireland" },
  { code: "+972", country: "Israel" },
  { code: "+852", country: "Hong Kong" },
  { code: "+886", country: "Taiwan" },
  { code: "+54", country: "Argentina" },
  { code: "+56", country: "Chile" },
  { code: "+57", country: "Colombia" },
  { code: "+51", country: "Peru" },
  { code: "+58", country: "Venezuela" },
]

// Update the formatPhoneForDisplay function to handle international formats better
const formatPhoneForDisplay = (phone: string, code: string) => {
  // Remove the country code if it's at the beginning of the phone number
  let displayNumber = phone
  if (phone.startsWith(code)) {
    displayNumber = phone.substring(code.length)
  }

  // Format based on country code
  switch (code) {
    case "+1": // US/Canada
      if (displayNumber.length === 10) {
        return `${code} (${displayNumber.substring(0, 3)}) ${displayNumber.substring(3, 6)}-${displayNumber.substring(6)}`
      }
      break
    case "+44": // UK
      if (displayNumber.length >= 10) {
        return `${code} ${displayNumber.substring(0, 4)} ${displayNumber.substring(4, 7)} ${displayNumber.substring(7)}`
      }
      break
    case "+91": // India
      if (displayNumber.length === 10) {
        return `${code} ${displayNumber.substring(0, 5)} ${displayNumber.substring(5)}`
      }
      break
    case "+61": // Australia
      if (displayNumber.length === 9) {
        return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 6)} ${displayNumber.substring(6)}`
      }
      break
    case "+33": // France
      if (displayNumber.length === 9) {
        return `${code} ${displayNumber.substring(0, 1)} ${displayNumber.substring(1, 3)} ${displayNumber.substring(3, 5)} ${displayNumber.substring(5, 7)} ${displayNumber.substring(7, 9)}`
      }
      break
    case "+49": // Germany
      if (displayNumber.length >= 10) {
        return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 7)} ${displayNumber.substring(7)}`
      }
      break
    case "+86": // China
      if (displayNumber.length === 11) {
        return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 7)} ${displayNumber.substring(7)}`
      }
      break
  }

  // Default formatting for other country codes
  if (displayNumber.length > 6) {
    return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 6)} ${displayNumber.substring(6)}`
  }

  // If no specific formatting applies, return with country code
  return `${code} ${displayNumber}`
}

export default function SmsNotificationService() {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [countryCode, setCountryCode] = useState("+1")
  const [enableSms, setEnableSms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [location, setLocation] = useState("")
  const [alertType, setAlertType] = useState<"all" | "critical" | "moderate" | "slight">("all")
  const [alerts, setAlerts] = useState<SmsAlert[]>([])
  const [gettingLocation, setGettingLocation] = useState(false)
  const { toast } = useToast()
  // Add a new state for tracking confirmation message status
  const [confirmationSent, setConfirmationSent] = useState(false)
  // Add state for the confirmation dialog
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false)

  // Load alerts from localStorage on component mount
  useEffect(() => {
    const savedAlerts = localStorage.getItem("smsAlerts")
    if (savedAlerts) {
      try {
        // Parse the JSON string and convert timestamp strings back to Date objects
        const parsedAlerts = JSON.parse(savedAlerts).map((alert: any) => ({
          ...alert,
          timestamp: new Date(alert.timestamp),
          countryCode: alert.countryCode || "+1", // Default for backward compatibility
        }))
        setAlerts(parsedAlerts)
      } catch (error) {
        console.error("Error parsing saved alerts:", error)
      }
    }

    // Try to get user's phone number if they're logged in
    const userInfo = localStorage.getItem("userInfo")
    if (userInfo) {
      try {
        const parsedUser = JSON.parse(userInfo)
        if (parsedUser.phoneNumber) {
          // Extract country code and phone number
          const match = parsedUser.phoneNumber.match(/^(\+\d+)(.*)$/)
          if (match) {
            setCountryCode(match[1])
            setPhoneNumber(match[2].trim())
          } else {
            setPhoneNumber(parsedUser.phoneNumber)
          }
        }
      } catch (error) {
        console.error("Error parsing user info:", error)
      }
    }
  }, [])

  // Save alerts to localStorage whenever they change
  useEffect(() => {
    if (alerts.length > 0) {
      localStorage.setItem("smsAlerts", JSON.stringify(alerts))
    }
  }, [alerts])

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

        // Simulate reverse geocoding
        setTimeout(() => {
          // This would normally be a call to a geocoding service
          const locations = [
            "New York, NY, USA",
            "London, UK",
            "Tokyo, Japan",
            "Sydney, Australia",
            "Paris, France",
            "Berlin, Germany",
            "Mumbai, India",
            "São Paulo, Brazil",
            "Cairo, Egypt",
            "Mexico City, Mexico",
            "Cape Town, South Africa",
            "Moscow, Russia",
            "Beijing, China",
            "Dubai, UAE",
            "Toronto, Canada",
            "Singapore",
            "Seoul, South Korea",
            "Bangkok, Thailand",
            "Istanbul, Turkey",
            "Rome, Italy",
          ]
          const randomLocation = locations[Math.floor(Math.random() * locations.length)]
          setLocation(randomLocation)

          toast({
            title: "Location detected",
            description: `Your location has been set to ${randomLocation}`,
          })
        }, 1000)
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

  const validatePhoneNumber = (number: string, code: string) => {
    // Remove any non-digit characters except for the leading +
    const cleanNumber = number.replace(/[^\d]/g, "")

    // Different validation rules based on country code
    switch (code) {
      case "+1": // US/Canada
        return /^\d{10}$/.test(cleanNumber) // 10 digits
      case "+44": // UK
        return /^\d{10,11}$/.test(cleanNumber) // 10-11 digits
      case "+91": // India
        return /^\d{10}$/.test(cleanNumber) // 10 digits
      default:
        // Generic validation for other countries (5-15 digits)
        return /^\d{5,15}$/.test(cleanNumber)
    }
  }

  // Update the SMS notification service to make it clear that notifications are mandatory
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!phoneNumber) {
      toast({
        title: "Phone number required",
        description: "Please enter your phone number to enable mandatory SMS alerts",
        variant: "destructive",
      })
      return
    }

    if (!validatePhoneNumber(phoneNumber, countryCode)) {
      toast({
        title: "Invalid phone number",
        description: "Please enter a valid phone number for the selected country",
        variant: "destructive",
      })
      return
    }

    if (!location) {
      toast({
        title: "Location required",
        description: "Please enter your location to receive relevant alerts",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    setConfirmationSent(false)

    // Format the full phone number with country code
    const fullPhoneNumber = `${countryCode}${phoneNumber.replace(/[^\d]/g, "")}`

    // Create a new alert
    const newAlert: SmsAlert = {
      id: Date.now().toString(),
      phoneNumber: fullPhoneNumber,
      countryCode,
      location,
      message: `You will now receive ${alertType === "all" ? "all" : alertType} disaster alerts for ${location}. These alerts are mandatory for your safety.`,
      timestamp: new Date(),
      status: "pending",
    }

    // Add the alert to the state
    setAlerts((prevAlerts) => [newAlert, ...prevAlerts])

    // Simulate API call to register phone number and location
    setTimeout(() => {
      // Update the alert status to sent
      setAlerts((prevAlerts) =>
        prevAlerts.map((alert) => (alert.id === newAlert.id ? { ...alert, status: "sent" } : alert)),
      )

      // Save the phone number to user info if logged in
      const userInfo = localStorage.getItem("userInfo")
      if (userInfo) {
        try {
          const parsedUser = JSON.parse(userInfo)
          parsedUser.phoneNumber = fullPhoneNumber
          localStorage.setItem("userInfo", JSON.stringify(parsedUser))
        } catch (error) {
          console.error("Error updating user info:", error)
        }
      }

      // Send confirmation message to the user's mobile
      const confirmationAlert: SmsAlert = {
        id: Date.now().toString(),
        phoneNumber: fullPhoneNumber,
        countryCode,
        location,
        message: `CONFIRMATION: You have successfully registered for mandatory DisasterAlert SMS notifications. These alerts are critical for your safety.`,
        timestamp: new Date(),
        status: "sent",
      }

      setAlerts((prevAlerts) => [confirmationAlert, ...prevAlerts])
      setConfirmationSent(true)

      // Show the confirmation dialog
      setShowConfirmationDialog(true)

      toast({
        title: "Registration successful",
        description: "A confirmation message has been sent to your mobile phone",
      })

      // Simulate sending a test alert after a delay
      setTimeout(() => {
        const testAlert: SmsAlert = {
          id: Date.now().toString(),
          phoneNumber: fullPhoneNumber,
          countryCode,
          location,
          message: `TEST ALERT: This is a test message to confirm your mandatory SMS alerts are working.`,
          timestamp: new Date(),
          status: "sent",
        }

        setAlerts((prevAlerts) => [testAlert, ...prevAlerts])

        toast({
          title: "Test alert sent",
          description: "A test alert has been sent to your phone number",
        })
      }, 3000)

      setLoading(false)
      setEnableSms(true)
    }, 1500)
  }

  const formatPhoneNumber = (number: string, code: string) => {
    // Extract the number without the country code
    let nationalNumber = number
    if (number.startsWith(code)) {
      nationalNumber = number.substring(code.length)
    }

    // Format based on country code
    switch (code) {
      case "+1": // US/Canada
        return `${code} (${nationalNumber.substring(0, 3)}) ***-${nationalNumber.substring(nationalNumber.length - 4)}`
      case "+44": // UK
        return `${code} ${nationalNumber.substring(0, 4)} *** ${nationalNumber.substring(nationalNumber.length - 4)}`
      case "+91": // India
        return `${code} ${nationalNumber.substring(0, 3)} *** ${nationalNumber.substring(nationalNumber.length - 4)}`
      default:
        // Generic formatting for other countries
        const lastFour = nationalNumber.substring(nationalNumber.length - 4)
        const firstThree = nationalNumber.substring(0, 3)
        return `${code} ${firstThree} *** ${lastFour}`
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return <Badge className="bg-green-500">Sent</Badge>
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bell className="mr-2 h-5 w-5 text-primary" />
          SMS Alert Service
        </CardTitle>
        <CardDescription>Receive instant SMS alerts about disasters in your area</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="register">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="register">Register</TabsTrigger>
            <TabsTrigger value="history">
              Alert History
              {alerts.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {alerts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="register">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone-number">Phone Number</Label>
                <div className="flex">
                  <div className="w-[120px] mr-2">
                    <Select value={countryCode} onValueChange={setCountryCode}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Country" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        <SelectGroup>
                          <SelectLabel>Countries</SelectLabel>
                          {countryCodes.map((country) => (
                            <SelectItem key={country.code} value={country.code}>
                              <div className="flex items-center">
                                <span>{country.code}</span>
                                <span className="ml-2 text-muted-foreground text-xs truncate max-w-[150px]">
                                  {country.country}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-1">
                    <div className="bg-muted flex items-center px-3 rounded-l-md border border-r-0">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      id="phone-number"
                      placeholder="Phone number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="rounded-l-none"
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  <Globe className="inline-block h-3 w-3 mr-1" />
                  International format supported for all countries
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="flex gap-2">
                  <div className="bg-muted flex items-center px-3 rounded-l-md border border-r-0">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    id="location"
                    placeholder="Enter your city, state, or country"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="rounded-l-none flex-1"
                  />
                  <Button type="button" variant="outline" onClick={handleGetLocation} disabled={gettingLocation}>
                    {gettingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alert-type">Alert Types</Label>
                <select
                  id="alert-type"
                  value={alertType}
                  onChange={(e) => setAlertType(e.target.value as any)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="all">All Alerts</option>
                  <option value="critical">Critical Alerts Only</option>
                  <option value="moderate">Moderate & Critical Alerts</option>
                  <option value="slight">Slight Alerts Only</option>
                </select>
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="enable-sms" className="flex items-center cursor-pointer">
                  Enable SMS alerts
                </Label>
                <Switch id="enable-sms" checked={enableSms} onCheckedChange={setEnableSms} />
              </div>

              <div className="bg-muted p-3 rounded-md flex items-start space-x-2">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Standard message rates may apply. You can unsubscribe at any time by replying STOP to any alert
                  message. International SMS rates may vary by country.
                </p>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="history">
            {alerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Bell className="mx-auto h-12 w-12 mb-4 opacity-20" />
                <p>No SMS alerts have been sent yet.</p>
              </div>
            ) : (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {alerts.map((alert) => (
                    <div key={alert.id} className="border rounded-lg p-4 bg-card">
                      <div className="flex justify-between items-start mb-2">
                        {alert.phoneNumber && (
                          <p className="font-medium">
                            {formatPhoneForDisplay(alert.phoneNumber, alert.countryCode || "+1")}
                          </p>
                        )}
                        <div className="flex items-center gap-2">{getStatusBadge(alert.status)}</div>
                      </div>
                      <p className="text-sm mb-2">{alert.message}</p>
                      <p className="text-xs text-muted-foreground flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {alert.location}
                      </p>
                      {alert.status === "sent" && (
                        <div className="flex items-center mt-2 text-xs text-green-500">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Delivered to mobile
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        {confirmationSent ? (
          <div className="w-full bg-green-500/10 border border-green-500/30 rounded-md p-3 text-center">
            <CheckCircle className="h-6 w-6 text-green-500 mx-auto mb-2" />
            <p className="text-green-500 font-medium">Registration Successful!</p>
            <p className="text-sm text-muted-foreground mt-1">
              A confirmation message has been sent to your mobile phone
            </p>
          </div>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading || !phoneNumber || !location || !enableSms}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registering...
              </>
            ) : (
              "Register for SMS Alerts"
            )}
          </Button>
        )}
      </CardFooter>
      {/* Mobile confirmation dialog */}
      <MobileConfirmationDialog
        open={showConfirmationDialog}
        onClose={() => setShowConfirmationDialog(false)}
        phoneNumber={`${countryCode}${phoneNumber.replace(/[^\d]/g, "")}`}
        countryCode={countryCode}
      />
    </Card>
  )
}
