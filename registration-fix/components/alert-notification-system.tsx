"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, X, AlertTriangle, Info, AlertCircle, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { sendSmsAlert } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"

export type AlertSeverity = "critical" | "moderate" | "slight"

export interface Alert {
  id: string
  title: string
  message: string
  timestamp: Date
  severity: AlertSeverity
  location: string
  read: boolean
  type: string
}

// Mock alerts data with international locations
const mockAlerts: Alert[] = [
  {
    id: "1",
    title: "Hurricane Warning",
    message:
      "Category 4 hurricane approaching Florida coast. Expected landfall in 24 hours. Evacuate immediately if in affected areas.",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    severity: "critical",
    location: "Florida Coast, USA",
    read: false,
    type: "hurricane",
  },
  {
    id: "2",
    title: "Earthquake Detected",
    message: "Magnitude 5.7 earthquake detected near San Francisco. Aftershocks expected. Check structures for damage.",
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    severity: "moderate",
    location: "San Francisco, CA, USA",
    read: false,
    type: "earthquake",
  },
  {
    id: "3",
    title: "Flood Advisory",
    message:
      "Rising water levels in Mississippi River. Minor flooding expected in low-lying areas over the next 48 hours.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    severity: "slight",
    location: "Mississippi River Basin, USA",
    read: true,
    type: "flood",
  },
  {
    id: "4",
    title: "Wildfire Alert",
    message: "Rapidly spreading wildfire in Northern California. Air quality deteriorating. Stay indoors if possible.",
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    severity: "critical",
    location: "Northern California, USA",
    read: false,
    type: "fire",
  },
  {
    id: "5",
    title: "Tsunami Watch",
    message: "Potential tsunami following 7.2 magnitude earthquake in Pacific Ocean. Coastal areas should be on alert.",
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 90 minutes ago
    severity: "moderate",
    location: "Pacific Coast, USA",
    read: false,
    type: "tsunami",
  },
  {
    id: "6",
    title: "Tornado Possibility",
    message:
      "Weather conditions favorable for tornado formation in the next 6-12 hours. Stay tuned to local weather updates.",
    timestamp: new Date(Date.now() - 1000 * 60 * 180), // 3 hours ago
    severity: "slight",
    location: "Midwest, USA",
    read: true,
    type: "tornado",
  },
  // International alerts
  {
    id: "7",
    title: "Cyclone Warning",
    message: "Severe cyclone approaching eastern coast. Prepare for heavy rainfall and strong winds.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
    severity: "critical",
    location: "Bay of Bengal, India",
    read: false,
    type: "hurricane",
  },
  {
    id: "8",
    title: "Volcanic Activity",
    message: "Increased activity detected at Mount Fuji. Authorities monitoring situation closely.",
    timestamp: new Date(Date.now() - 1000 * 60 * 150), // 2.5 hours ago
    severity: "moderate",
    location: "Honshu, Japan",
    read: false,
    type: "earthquake",
  },
]

export default function AlertNotificationSystem() {
  const [isOpen, setIsOpen] = useState(false)
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [notificationSettings, setNotificationSettings] = useState({
    critical: true,
    moderate: true,
    slight: true,
    sound: true,
    desktop: true,
    email: false,
    international: true,
  })

  const unreadCount = alerts.filter((alert) => !alert.read).length

  const toggleNotificationPanel = () => {
    setIsOpen((prev) => !prev)
  }

  const markAsRead = (id: string) => {
    setAlerts((prev) => prev.map((alert) => (alert.id === id ? { ...alert, read: true } : alert)))
  }

  const markAllAsRead = () => {
    setAlerts((prev) => prev.map((alert) => ({ ...alert, read: true })))
  }

  const deleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id))
  }

  const getSeverityIcon = (severity: AlertSeverity) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "moderate":
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      case "slight":
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getSeverityBadge = (severity: AlertSeverity) => {
    switch (severity) {
      case "critical":
        return <Badge className="bg-gradient-to-r from-red-600 to-red-500">Critical</Badge>
      case "moderate":
        return <Badge className="bg-gradient-to-r from-amber-600 to-amber-500">Moderate</Badge>
      case "slight":
        return <Badge className="bg-gradient-to-r from-blue-600 to-blue-500">Slight</Badge>
    }
  }

  // Update the AlertNotificationSystem to ensure notifications are always sent
  // Modify the sendSmsForCriticalAlert function to always send notifications
  const sendSmsForCriticalAlert = async (alert: Alert) => {
    try {
      // Check if user has registered for SMS alerts
      const savedAlerts = localStorage.getItem("smsAlerts")
      if (!savedAlerts) {
        toast({
          title: "Notification Error",
          description: "No phone number registered. Please register a phone number to receive mandatory alerts.",
          variant: "destructive",
        })
        return
      }

      const parsedAlerts = JSON.parse(savedAlerts)
      if (parsedAlerts.length === 0) {
        toast({
          title: "Notification Error",
          description: "No phone number registered. Please register a phone number to receive mandatory alerts.",
          variant: "destructive",
        })
        return
      }

      // Get the most recent alert registration
      const latestAlert = parsedAlerts[0]

      // Format message based on location
      const isInternational = !alert.location.includes("USA")
      const prefix = isInternational ? "INTERNATIONAL " : ""

      const message = `${prefix}MANDATORY ALERT: ${alert.title} - ${alert.message} in ${alert.location}`
      const result = await sendSmsAlert(latestAlert.phoneNumber, message, latestAlert.location)

      if (result.success) {
        toast({
          title: "Emergency Alert Sent",
          description: `A mandatory alert has been sent to your registered mobile number`,
          variant: "destructive",
        })

        // Send confirmation message
        const confirmationMessage = `Confirmation: DisasterAlert has sent you a mandatory notification about a ${alert.severity} ${alert.type} event in ${alert.location}.`
        await sendSmsAlert(latestAlert.phoneNumber, confirmationMessage, latestAlert.location)
      }
    } catch (error) {
      console.error("Error sending SMS for critical alert:", error)
      toast({
        title: "Notification Error",
        description: "Failed to send mandatory alert. Please check your phone number registration.",
        variant: "destructive",
      })
    }
  }

  // Simulate receiving a new alert
  useEffect(() => {
    const interval = setInterval(() => {
      // 10% chance of receiving a new alert every 30 seconds
      if (Math.random() < 0.1) {
        const severities: AlertSeverity[] = ["critical", "moderate", "slight"]
        const severity = severities[Math.floor(Math.random() * severities.length)]

        // International locations for alerts
        const locations = [
          "New York, USA",
          "London, UK",
          "Tokyo, Japan",
          "Sydney, Australia",
          "Mumbai, India",
          "Rio de Janeiro, Brazil",
          "Cairo, Egypt",
          "Berlin, Germany",
          "Moscow, Russia",
          "Beijing, China",
          "Cape Town, South Africa",
          "Mexico City, Mexico",
          "Paris, France",
          "Rome, Italy",
          "Bangkok, Thailand",
          "Dubai, UAE",
          "Toronto, Canada",
          "Singapore",
          "Seoul, South Korea",
          "Istanbul, Turkey",
        ]

        const location = locations[Math.floor(Math.random() * locations.length)]
        const disasterTypes = ["earthquake", "flood", "fire", "hurricane", "tsunami", "tornado", "landslide"]
        const type = disasterTypes[Math.floor(Math.random() * disasterTypes.length)]

        const newAlert: Alert = {
          id: Date.now().toString(),
          title: `${severity === "critical" ? "URGENT: " : ""}New ${type.charAt(0).toUpperCase() + type.slice(1)} Alert`,
          message: `This is a simulated ${severity} ${type} alert for demonstration purposes.`,
          timestamp: new Date(),
          severity,
          location,
          read: false,
          type,
        }

        setAlerts((prev) => [newAlert, ...prev])

        // Add this line to send SMS for critical alerts
        if (severity === "critical") {
          sendSmsForCriticalAlert(newAlert)
        }
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  return (
    <>
      {/* Notification Bell Button */}
      <div className="relative z-20">
        <Button onClick={toggleNotificationPanel} variant="outline" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
              {unreadCount}
            </span>
          )}
        </Button>
      </div>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 bg-background/50 backdrop-blur-sm z-[9998]"
            onClick={toggleNotificationPanel}
            aria-hidden="true"
          />
        )}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed right-4 top-16 z-[9999] w-80 md:w-96"
            style={{ maxHeight: "calc(100vh - 5rem)" }}
          >
            <Card className="border shadow-lg">
              <CardHeader className="pb-2 pt-4 flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <Bell className="mr-2 h-5 w-5" />
                  Notifications
                  <Badge variant="outline" className="ml-2 bg-primary/10">
                    <Globe className="h-3 w-3 mr-1" />
                    Global
                  </Badge>
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={toggleNotificationPanel}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>

              <Tabs defaultValue="all">
                <div className="px-4 pt-2">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="unread">Unread</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="all" className="m-0">
                  <CardContent className="max-h-[400px] overflow-y-auto p-4 space-y-3">
                    {alerts.length > 0 ? (
                      alerts.map((alert) => (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn(
                            "relative rounded-lg border p-3 transition-colors",
                            alert.read ? "bg-card" : "bg-muted",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              {getSeverityIcon(alert.severity)}
                              <div>
                                <h4 className="font-medium">{alert.title}</h4>
                                <p className="text-xs text-muted-foreground">
                                  {alert.location} •{" "}
                                  {alert.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                              </div>
                            </div>
                            {getSeverityBadge(alert.severity)}
                          </div>
                          <p className="mt-2 text-sm">{alert.message}</p>
                          <div className="mt-2 flex justify-end gap-2">
                            {!alert.read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markAsRead(alert.id)}
                                className="h-7 text-xs"
                              >
                                Mark as read
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteAlert(alert.id)}
                              className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-500/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="flex h-20 items-center justify-center">
                        <p className="text-sm text-muted-foreground">No notifications</p>
                      </div>
                    )}
                  </CardContent>
                </TabsContent>

                <TabsContent value="unread" className="m-0">
                  <CardContent className="max-h-[400px] overflow-y-auto p-4 space-y-3">
                    {alerts.filter((a) => !a.read).length > 0 ? (
                      alerts
                        .filter((a) => !a.read)
                        .map((alert) => (
                          <motion.div
                            key={alert.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative rounded-lg border p-3 bg-muted"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2">
                                {getSeverityIcon(alert.severity)}
                                <div>
                                  <h4 className="font-medium">{alert.title}</h4>
                                  <p className="text-xs text-muted-foreground">
                                    {alert.location} •{" "}
                                    {alert.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </p>
                                </div>
                              </div>
                              {getSeverityBadge(alert.severity)}
                            </div>
                            <p className="mt-2 text-sm">{alert.message}</p>
                            <div className="mt-2 flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markAsRead(alert.id)}
                                className="h-7 text-xs"
                              >
                                Mark as read
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteAlert(alert.id)}
                                className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-500/10"
                              >
                                Delete
                              </Button>
                            </div>
                          </motion.div>
                        ))
                    ) : (
                      <div className="flex h-20 items-center justify-center">
                        <p className="text-sm text-muted-foreground">No unread notifications</p>
                      </div>
                    )}
                  </CardContent>
                </TabsContent>

                <TabsContent value="settings" className="m-0">
                  <CardContent className="p-4 space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-medium">Alert Levels</h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <Label htmlFor="critical-alerts">Critical Alerts</Label>
                        </div>
                        <Switch
                          id="critical-alerts"
                          checked={notificationSettings.critical}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, critical: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          <Label htmlFor="moderate-alerts">Moderate Alerts</Label>
                        </div>
                        <Switch
                          id="moderate-alerts"
                          checked={notificationSettings.moderate}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, moderate: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Info className="h-4 w-4 text-blue-500" />
                          <Label htmlFor="slight-alerts">Slight Alerts</Label>
                        </div>
                        <Switch
                          id="slight-alerts"
                          checked={notificationSettings.slight}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, slight: checked }))
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Notification Methods</h4>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="sound-notifications">Sound Alerts</Label>
                        <Switch
                          id="sound-notifications"
                          checked={notificationSettings.sound}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, sound: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="desktop-notifications">Desktop Notifications</Label>
                        <Switch
                          id="desktop-notifications"
                          checked={notificationSettings.desktop}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, desktop: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="email-notifications">Email Notifications</Label>
                        <Switch
                          id="email-notifications"
                          checked={notificationSettings.email}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, email: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-blue-500" />
                          <Label htmlFor="international-alerts">International Alerts</Label>
                        </div>
                        <Switch
                          id="international-alerts"
                          checked={notificationSettings.international}
                          onCheckedChange={(checked) =>
                            setNotificationSettings((prev) => ({ ...prev, international: checked }))
                          }
                        />
                      </div>
                    </div>
                  </CardContent>
                </TabsContent>
              </Tabs>

              <CardFooter className="flex justify-between p-4 pt-0">
                <Button variant="outline" size="sm" onClick={markAllAsRead} disabled={!alerts.some((a) => !a.read)}>
                  Mark all as read
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Save Settings
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
