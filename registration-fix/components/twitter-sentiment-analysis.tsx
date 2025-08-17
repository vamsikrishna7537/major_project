"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { BarChart, LineChart, ChartContainer } from "@/components/ui/chart"
import { motion } from "framer-motion"
import {
  Twitter,
  TrendingUp,
  Search,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  AlertTriangle,
  MessageCircle,
  Hash,
  AlertCircle,
  Phone,
  AlertOctagon,
  Mail,
  BellRing,
} from "lucide-react"

// Add these imports at the top of the file
import { sendSmsAlert } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

// Mock Twitter data with sentiment analysis
const mockTweets = [
  {
    id: "1",
    username: "EmergencyAlerts",
    handle: "@emergency_alerts",
    content:
      "BREAKING: 5.2 magnitude earthquake reported near San Francisco. Stay safe and follow official guidance. #earthquake #SanFrancisco",
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    sentiment: "neutral",
    sentimentScore: 0.1,
    likes: 245,
    retweets: 532,
    verified: true,
    location: "San Francisco, CA",
    disasterType: "earthquake",
  },
  {
    id: "2",
    username: "WeatherChannel",
    handle: "@weatherchannel",
    content:
      "Hurricane Florence intensifying as it approaches the coast. Evacuations underway in coastal areas. This could be devastating. #HurricaneFlorence #StaySafe",
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    sentiment: "negative",
    sentimentScore: -0.7,
    likes: 876,
    retweets: 1243,
    verified: true,
    location: "Miami, FL",
    disasterType: "hurricane",
  },
  {
    id: "3",
    username: "LocalNewsLive",
    handle: "@localnewslive",
    content:
      "Firefighters making progress containing the wildfire north of Los Angeles. Thank you to all first responders for their heroic efforts! #LAFire #Firefighters",
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    sentiment: "positive",
    sentimentScore: 0.8,
    likes: 543,
    retweets: 287,
    verified: true,
    location: "Los Angeles, CA",
    disasterType: "fire",
  },
  {
    id: "4",
    username: "CommunityHelp",
    handle: "@community_help",
    content:
      "Volunteers needed for flood relief efforts in New Orleans. Supplies and donations also welcome at the community center. #FloodRelief #NewOrleans",
    timestamp: new Date(Date.now() - 1000 * 60 * 180), // 3 hours ago
    sentiment: "neutral",
    sentimentScore: 0.2,
    likes: 321,
    retweets: 189,
    verified: false,
    location: "New Orleans, LA",
    disasterType: "flood",
  },
  {
    id: "5",
    username: "StormChaser",
    handle: "@storm_chaser",
    content:
      "Tornado warning issued for Oklahoma City and surrounding areas. Take shelter immediately! This is not a drill. #Tornado #OKC #Emergency",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    sentiment: "negative",
    sentimentScore: -0.9,
    likes: 1024,
    retweets: 2156,
    verified: true,
    location: "Oklahoma City, OK",
    disasterType: "tornado",
  },
  {
    id: "6",
    username: "ResidentUpdate",
    handle: "@resident_update",
    content:
      "Power restored to most areas affected by the storm. Crews working around the clock to help remaining neighborhoods. #PowerOutage #Recovery",
    timestamp: new Date(Date.now() - 1000 * 60 * 240), // 4 hours ago
    sentiment: "positive",
    sentimentScore: 0.6,
    likes: 187,
    retweets: 92,
    verified: false,
    location: "Dallas, TX",
    disasterType: "hurricane",
  },
  {
    id: "7",
    username: "EarthquakeMonitor",
    handle: "@quake_monitor",
    content:
      "Aftershocks continue following yesterday's earthquake. No major damage reported from these smaller tremors. Stay vigilant. #Aftershock #Earthquake",
    timestamp: new Date(Date.now() - 1000 * 60 * 360), // 6 hours ago
    sentiment: "neutral",
    sentimentScore: -0.1,
    likes: 412,
    retweets: 276,
    verified: true,
    location: "Tokyo, Japan",
    disasterType: "earthquake",
  },
  {
    id: "8",
    username: "FloodWatch",
    handle: "@flood_watch",
    content:
      "Water levels rising rapidly in Mumbai due to monsoon rains. Multiple neighborhoods evacuated. Situation critical. #MumbaiFloods #Monsoon",
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 90 minutes ago
    sentiment: "negative",
    sentimentScore: -0.8,
    likes: 732,
    retweets: 1105,
    verified: true,
    location: "Mumbai, India",
    disasterType: "flood",
  },
  {
    id: "9",
    username: "WildfireAlert",
    handle: "@wildfire_alert",
    content:
      "Containment of the forest fire has increased to 65%. Weather conditions improving, helping firefighting efforts. #ForestFire #Containment",
    timestamp: new Date(Date.now() - 1000 * 60 * 150), // 2.5 hours ago
    sentiment: "positive",
    sentimentScore: 0.7,
    likes: 298,
    retweets: 176,
    verified: true,
    location: "Portland, OR",
    disasterType: "fire",
  },
  {
    id: "10",
    username: "DisasterResponse",
    handle: "@disaster_response",
    content:
      "Emergency shelters open at the following locations for those affected by the landslide. Food, water, and medical aid available. #EmergencyShelter #Landslide",
    timestamp: new Date(Date.now() - 1000 * 60 * 210), // 3.5 hours ago
    sentiment: "neutral",
    sentimentScore: 0.3,
    likes: 521,
    retweets: 412,
    verified: true,
    location: "Seattle, WA",
    disasterType: "landslide",
  },
]

// Add this type definition after the existing mock data
type NotificationPreference = {
  enabled: boolean // We'll keep this but set it to always true
  sentimentThreshold: number
  minTweetVolume: number
  notifyViaSms: boolean // Will be set to always true
  notifyViaEmail: boolean
  disasterTypes: string[]
  lastNotified: Date | null
}

// Mock trending hashtags
const trendingHashtags = [
  { tag: "#earthquake", count: 24563, sentiment: "neutral" },
  { tag: "#hurricane", count: 18921, sentiment: "negative" },
  { tag: "#flooding", count: 15782, sentiment: "negative" },
  { tag: "#wildfire", count: 12453, sentiment: "negative" },
  { tag: "#rescue", count: 9876, sentiment: "positive" },
  { tag: "#emergency", count: 8765, sentiment: "neutral" },
  { tag: "#firstresponders", count: 7654, sentiment: "positive" },
  { tag: "#staysafe", count: 6543, sentiment: "positive" },
  { tag: "#tornado", count: 5432, sentiment: "negative" },
  { tag: "#relief", count: 4321, sentiment: "positive" },
]

// Mock sentiment data over time
const sentimentOverTime = [
  { time: "24h ago", positive: 25, neutral: 45, negative: 30 },
  { time: "20h ago", positive: 20, neutral: 40, negative: 40 },
  { time: "16h ago", positive: 15, neutral: 35, negative: 50 },
  { time: "12h ago", positive: 10, neutral: 30, negative: 60 },
  { time: "8h ago", positive: 15, neutral: 35, negative: 50 },
  { time: "4h ago", positive: 20, neutral: 40, negative: 40 },
  { time: "Now", positive: 30, neutral: 45, negative: 25 },
]

// Mock tweet volume data
const tweetVolumeByDisaster = [
  { type: "Earthquake", count: 12453 },
  { type: "Flood", count: 8765 },
  { type: "Fire", count: 7654 },
  { type: "Hurricane", count: 15432 },
  { type: "Tornado", count: 5432 },
  { type: "Landslide", count: 3210 },
]

// Update the formatTimeAgo function to be more precise
const formatTimeAgo = (date: Date) => {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return `${diffInSeconds} second${diffInSeconds !== 1 ? "s" : ""} ago`
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? "s" : ""} ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  return `${diffInDays} day${diffInDays !== 1 ? "s" : ""} ago`
}

// Improve phone number formatting with better international support
const formatPhoneNumber = (phoneNumber: string) => {
  // Remove any non-digit characters except for the leading +
  let formattedNumber = phoneNumber

  // Extract country code
  const countryCodeMatch = phoneNumber.match(/^\+(\d+)/)
  const countryCode = countryCodeMatch ? countryCodeMatch[0] : "+1" // Default to US

  // Remove country code from the number for formatting
  if (formattedNumber.startsWith(countryCode)) {
    formattedNumber = formattedNumber.substring(countryCode.length)
  }

  // Format based on country code
  switch (countryCode) {
    case "+1": // US/Canada
      if (formattedNumber.length === 10) {
        return `${countryCode} (${formattedNumber.substring(0, 3)}) ${formattedNumber.substring(3, 6)}-${formattedNumber.substring(6)}`
      }
      break
    case "+44": // UK
      if (formattedNumber.length >= 10) {
        return `${countryCode} ${formattedNumber.substring(0, 4)} ${formattedNumber.substring(4, 7)} ${formattedNumber.substring(7)}`
      }
      break
    case "+91": // India
      if (formattedNumber.length === 10) {
        return `${countryCode} ${formattedNumber.substring(0, 5)} ${formattedNumber.substring(5)}`
      }
      break
    case "+61": // Australia
      if (formattedNumber.length === 9) {
        return `${countryCode} ${formattedNumber.substring(0, 3)} ${formattedNumber.substring(3, 6)} ${formattedNumber.substring(6)}`
      }
      break
    case "+33": // France
      if (formattedNumber.length === 9) {
        return `${countryCode} ${formattedNumber.substring(0, 1)} ${formattedNumber.substring(1, 3)} ${formattedNumber.substring(3, 5)} ${formattedNumber.substring(5, 7)} ${formattedNumber.substring(7, 9)}`
      }
      break
    case "+49": // Germany
      if (formattedNumber.length >= 10) {
        return `${countryCode} ${formattedNumber.substring(0, 3)} ${formattedNumber.substring(3, 7)} ${formattedNumber.substring(7)}`
      }
      break
    case "+86": // China
      if (formattedNumber.length === 11) {
        return `${countryCode} ${formattedNumber.substring(0, 3)} ${formattedNumber.substring(3, 7)} ${formattedNumber.substring(7)}`
      }
      break
  }

  // Default formatting for other country codes
  if (formattedNumber.length > 6) {
    return `${countryCode} ${formattedNumber.substring(0, 3)} ${formattedNumber.substring(3, 6)} ${formattedNumber.substring(6)}`
  }

  // If no specific formatting applies, return with country code
  return `${countryCode} ${formattedNumber}`
}

// Add this function after the existing mock data
const checkSentimentThresholds = (
  tweets: typeof mockTweets,
  preferences: NotificationPreference,
  sendNotification: (message: string, type: string) => void,
) => {
  // Get current time
  const now = new Date()

  // Don't send notifications too frequently (at least 30 minutes apart)
  if (preferences.lastNotified && now.getTime() - preferences.lastNotified.getTime() < 30 * 60 * 1000) {
    return
  }

  // Group tweets by disaster type
  const tweetsByType = tweets.reduce(
    (acc, tweet) => {
      if (!acc[tweet.disasterType]) {
        acc[tweet.disasterType] = []
      }
      acc[tweet.disasterType].push(tweet)
      return acc
    },
    {} as Record<string, typeof mockTweets>,
  )

  // Check each disaster type
  Object.entries(tweetsByType).forEach(([type, typeTweets]) => {
    // Skip if this disaster type is not in user preferences and preferences has specific types
    if (preferences.disasterTypes.length > 0 && !preferences.disasterTypes.includes(type)) {
      return
    }

    // Skip if tweet volume is below threshold
    if (typeTweets.length < preferences.minTweetVolume) {
      return
    }

    // Calculate negative sentiment percentage
    const negativeCount = typeTweets.filter((t) => t.sentiment === "negative").length
    const negativePercentage = (negativeCount / typeTweets.length) * 100

    // Check if negative sentiment exceeds threshold
    if (negativePercentage >= preferences.sentimentThreshold) {
      // Create notification message
      const message = `ALERT: High negative sentiment (${negativePercentage.toFixed(0)}%) detected for ${type} disaster. ${typeTweets.length} tweets analyzed in the last hour.`

      // Send notification
      sendNotification(message, type)
    }
  })
}

// Replace the existing TwitterSentimentAnalysis component with this updated version
export default function TwitterSentimentAnalysis() {
  const [tweets, setTweets] = useState(mockTweets)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string | null>(null)
  const [filterSentiment, setFilterSentiment] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [showNotificationSettings, setShowNotificationSettings] = useState(false)
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreference>({
    enabled: true, // Always enabled
    sentimentThreshold: 60,
    minTweetVolume: 10,
    notifyViaSms: true, // Always send SMS
    notifyViaEmail: false,
    disasterTypes: [],
    lastNotified: null,
  })
  const [notificationHistory, setNotificationHistory] = useState<
    {
      message: string
      timestamp: Date
      type: string
      method: string
    }[]
  >([])
  const { toast } = useToast()

  // Function to send notifications
  const sendNotification = async (message: string, type: string) => {
    try {
      let notificationSent = false

      // Always attempt to send SMS notification
      // Check if user has registered for SMS alerts
      const savedAlerts = localStorage.getItem("smsAlerts")
      if (savedAlerts) {
        const parsedAlerts = JSON.parse(savedAlerts)
        if (parsedAlerts.length > 0) {
          // Get the most recent alert registration
          const latestAlert = parsedAlerts[0]

          // Format phone number for display
          const formattedPhone = formatPhoneNumber(latestAlert.phoneNumber)

          // Send SMS alert
          const result = await sendSmsAlert(latestAlert.phoneNumber, message, latestAlert.location)

          if (result.success) {
            notificationSent = true

            // Add to notification history
            setNotificationHistory((prev) => [
              {
                message,
                timestamp: new Date(),
                type,
                method: "SMS",
              },
              ...prev,
            ])

            toast({
              title: "Alert Sent",
              description: `An alert about ${type} has been sent to ${formattedPhone}`,
            })
          }
        } else {
          // No phone numbers registered
          toast({
            title: "Notification Error",
            description: "No phone numbers registered. Please register a phone number to receive alerts.",
            variant: "destructive",
          })
        }
      } else {
        // No SMS alerts saved
        toast({
          title: "Notification Error",
          description: "No phone numbers registered. Please register a phone number to receive alerts.",
          variant: "destructive",
        })
      }

      // Email notifications remain optional
      if (notificationPreferences.notifyViaEmail) {
        // Check if user is logged in and has email
        const userInfo = localStorage.getItem("userInfo")
        if (userInfo) {
          const parsedUser = JSON.parse(userInfo)
          if (parsedUser.email) {
            // In a real implementation, this would call an email API
            console.log(`Sending email to ${parsedUser.email}: ${message}`)

            notificationSent = true

            // Add to notification history
            setNotificationHistory((prev) => [
              {
                message,
                timestamp: new Date(),
                type,
                method: "Email",
              },
              ...prev,
            ])

            toast({
              title: "Email Alert Sent",
              description: `An email alert about ${type} sentiment has been sent to ${parsedUser.email}`,
            })
          }
        }
      }

      // Update last notified time
      setNotificationPreferences((prev) => ({
        ...prev,
        lastNotified: new Date(),
      }))
    } catch (error) {
      console.error("Error sending notification:", error)
      toast({
        title: "Notification Error",
        description: "Failed to send notification. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Function to refresh data
  const refreshData = () => {
    setLoading(true)

    // Simulate API call delay
    setTimeout(() => {
      // Randomize sentiment scores slightly to simulate changing data
      const updatedTweets = mockTweets.map((tweet) => ({
        ...tweet,
        sentimentScore: tweet.sentimentScore + (Math.random() * 0.2 - 0.1),
        likes: tweet.likes + Math.floor(Math.random() * 10),
        retweets: tweet.retweets + Math.floor(Math.random() * 15),
        timestamp: new Date(), // Update timestamps to be more recent
      }))

      setTweets(updatedTweets)
      setLastUpdated(new Date())

      // Always check sentiment thresholds and send notifications if needed
      checkSentimentThresholds(updatedTweets, notificationPreferences, sendNotification)

      setLoading(false)
    }, 1500)
  }

  // Load notification preferences from localStorage on component mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem("twitterNotificationPreferences")
    if (savedPreferences) {
      try {
        const parsedPreferences = JSON.parse(savedPreferences)
        // Convert lastNotified string back to Date object if it exists
        if (parsedPreferences.lastNotified) {
          parsedPreferences.lastNotified = new Date(parsedPreferences.lastNotified)
        }
        setNotificationPreferences(parsedPreferences)
      } catch (error) {
        console.error("Error parsing saved notification preferences:", error)
      }
    }

    // Load notification history
    const savedHistory = localStorage.getItem("twitterNotificationHistory")
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory).map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }))
        setNotificationHistory(parsedHistory)
      } catch (error) {
        console.error("Error parsing saved notification history:", error)
      }
    }
  }, [])

  // Save notification preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("twitterNotificationPreferences", JSON.stringify(notificationPreferences))
  }, [notificationPreferences])

  // Save notification history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("twitterNotificationHistory", JSON.stringify(notificationHistory))
  }, [notificationHistory])

  // Set up periodic data refresh (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(
      () => {
        refreshData()
      },
      5 * 60 * 1000,
    )

    return () => clearInterval(interval)
  }, [notificationPreferences])

  // Filter tweets based on search term, disaster type, and sentiment
  const filteredTweets = tweets.filter((tweet) => {
    const matchesSearch =
      searchTerm === "" ||
      tweet.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tweet.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tweet.handle.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = filterType === null || tweet.disasterType === filterType
    const matchesSentiment = filterSentiment === null || tweet.sentiment === filterSentiment

    return matchesSearch && matchesType && matchesSentiment
  })

  // Calculate sentiment percentages
  const sentimentCounts = tweets.reduce(
    (acc: { positive: number; neutral: number; negative: number }, tweet) => {
      acc[tweet.sentiment as keyof typeof acc]++
      return acc
    },
    { positive: 0, neutral: 0, negative: 0 },
  )

  const total = tweets.length
  const sentimentPercentages = {
    positive: Math.round((sentimentCounts.positive / total) * 100),
    neutral: Math.round((sentimentCounts.neutral / total) * 100),
    negative: Math.round((sentimentCounts.negative / total) * 100),
  }

  // Get sentiment badge
  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <Badge className="bg-green-500">Positive</Badge>
      case "negative":
        return <Badge className="bg-red-500">Negative</Badge>
      default:
        return <Badge className="bg-gray-500">Neutral</Badge>
    }
  }

  // Get sentiment icon
  const getSentimentIcon = (sentiment: string, score: number) => {
    if (sentiment === "positive") {
      return <ThumbsUp className="h-4 w-4 text-green-500" />
    } else if (sentiment === "negative") {
      return <ThumbsDown className="h-4 w-4 text-red-500" />
    } else {
      return <div className="h-4 w-4 rounded-full bg-gray-500"></div>
    }
  }

  // Toggle notification settings panel
  const toggleNotificationSettings = () => {
    setShowNotificationSettings(!showNotificationSettings)
  }

  // Handle notification preference changes
  const updateNotificationPreference = (key: keyof NotificationPreference, value: any) => {
    setNotificationPreferences((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  // Toggle disaster type in notification preferences
  const toggleDisasterType = (type: string) => {
    setNotificationPreferences((prev) => {
      const disasterTypes = [...prev.disasterTypes]
      const index = disasterTypes.indexOf(type)

      if (index === -1) {
        disasterTypes.push(type)
      } else {
        disasterTypes.splice(index, 1)
      }

      return {
        ...prev,
        disasterTypes,
      }
    })
  }

  // Test notification
  const sendTestNotification = () => {
    const disasterType =
      notificationPreferences.disasterTypes.length > 0 ? notificationPreferences.disasterTypes[0] : "earthquake"

    const message = `TEST ALERT: This is a test notification for ${disasterType} sentiment monitoring. Your alerts are working correctly.`

    sendNotification(message, disasterType)
  }

  return (
    <Card className="w-full hover-3d border">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Twitter className="mr-2 h-5 w-5 text-blue-400" />
            <div>
              <CardTitle className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600">
                Twitter Sentiment Analysis
              </CardTitle>
              <CardDescription>Real-time social media disaster monitoring</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleNotificationSettings}
              className="flex items-center border-blue-400 text-blue-400"
            >
              <BellRing className="h-4 w-4 mr-2 text-blue-400" />
              Notification Settings
            </Button>
            <Button variant="outline" size="sm" onClick={refreshData} disabled={loading} className="flex items-center">
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Updating..." : "Refresh"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xs text-muted-foreground mb-4">Last updated: {lastUpdated.toLocaleString()}</div>

        {showNotificationSettings && (
          <div className="mb-6 bg-muted p-4 rounded-lg border">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">Notification Settings</h3>
              <div className="flex items-center">
                <Badge className="bg-green-500">Always Enabled</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Alert Thresholds</h4>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="sentiment-threshold" className="text-xs">
                      Negative Sentiment Threshold: {notificationPreferences.sentimentThreshold}%
                    </Label>
                    <input
                      id="sentiment-threshold"
                      type="range"
                      min="30"
                      max="90"
                      step="5"
                      value={notificationPreferences.sentimentThreshold}
                      onChange={(e) =>
                        updateNotificationPreference("sentimentThreshold", Number.parseInt(e.target.value))
                      }
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Alert when negative sentiment exceeds this percentage
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="tweet-volume" className="text-xs">
                      Minimum Tweet Volume: {notificationPreferences.minTweetVolume}
                    </Label>
                    <input
                      id="tweet-volume"
                      type="range"
                      min="5"
                      max="50"
                      step="5"
                      value={notificationPreferences.minTweetVolume}
                      onChange={(e) => updateNotificationPreference("minTweetVolume", Number.parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Minimum number of tweets required to trigger an alert
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Notification Methods</h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Badge className="bg-blue-500">
                      <Phone className="h-3 w-3 mr-1" />
                      SMS Notifications (Required)
                    </Badge>
                  </div>

                  <div className="flex items-center">
                    <Checkbox
                      id="notify-email"
                      checked={notificationPreferences.notifyViaEmail}
                      onCheckedChange={(checked) => updateNotificationPreference("notifyViaEmail", !!checked)}
                    />
                    <Label htmlFor="notify-email" className="ml-2 text-sm">
                      Email Notifications (Optional)
                    </Label>
                  </div>
                </div>

                <h4 className="text-sm font-medium mt-4 mb-2">Disaster Types</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Array.from(new Set(tweets.map((t) => t.disasterType))).map((type) => (
                    <div key={type} className="flex items-center">
                      <Checkbox
                        id={`disaster-${type}`}
                        checked={notificationPreferences.disasterTypes.includes(type)}
                        onCheckedChange={() => toggleDisasterType(type)}
                      />
                      <Label htmlFor={`disaster-${type}`} className="ml-2 text-sm capitalize">
                        {type}
                      </Label>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {notificationPreferences.disasterTypes.length === 0
                    ? "Monitor all disaster types"
                    : `Monitoring ${notificationPreferences.disasterTypes.length} selected disaster types`}
                </p>
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <Button variant="outline" size="sm" onClick={toggleNotificationSettings}>
                Close
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={sendTestNotification}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <AlertOctagon className="h-4 w-4 mr-2" />
                Test Notification
              </Button>
            </div>
          </div>
        )}

        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tweets">Tweets</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="notifications">
              Alerts
              {notificationHistory.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {notificationHistory.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Sentiment Distribution</h3>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                    <span className="text-xs">Positive</span>
                  </div>
                  <span className="text-xs font-medium">{sentimentPercentages.positive}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${sentimentPercentages.positive}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-gray-500 mr-2"></div>
                    <span className="text-xs">Neutral</span>
                  </div>
                  <span className="text-xs font-medium">{sentimentPercentages.neutral}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                  <div
                    className="bg-gray-500 h-2 rounded-full"
                    style={{ width: `${sentimentPercentages.neutral}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                    <span className="text-xs">Negative</span>
                  </div>
                  <span className="text-xs font-medium">{sentimentPercentages.negative}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{ width: `${sentimentPercentages.negative}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Tweet Volume by Disaster</h3>
                <div className="h-[200px]">
                  <ChartContainer>
                    <BarChart
                      data={tweetVolumeByDisaster}
                      index="type"
                      categories={["count"]}
                      colors={["hsl(var(--chart-blue))"]}
                      valueFormatter={(value) => `${value.toLocaleString()} tweets`}
                      showLegend={false}
                    />
                  </ChartContainer>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Trending Hashtags</h3>
                <ScrollArea className="h-[200px]">
                  <div className="space-y-2">
                    {trendingHashtags.slice(0, 8).map((hashtag, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Hash className="h-3 w-3 mr-1 text-blue-400" />
                          <span className="text-xs text-blue-400">{hashtag.tag}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-xs mr-2">{hashtag.count.toLocaleString()}</span>
                          <div
                            className={`w-2 h-2 rounded-full ${
                              hashtag.sentiment === "positive"
                                ? "bg-green-500"
                                : hashtag.sentiment === "negative"
                                  ? "bg-red-500"
                                  : "bg-gray-500"
                            }`}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <div className="bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">Sentiment Trend Over Time</h3>
              <div className="h-[200px]">
                <ChartContainer>
                  <LineChart
                    data={sentimentOverTime}
                    index="time"
                    categories={["positive", "neutral", "negative"]}
                    colors={["hsl(142, 76%, 36%)", "hsl(215, 16%, 47%)", "hsl(0, 84%, 60%)"]}
                    valueFormatter={(value) => `${value}%`}
                    showArea={true}
                  />
                </ChartContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="tweets" className="pt-4">
            <div className="mb-4 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tweets..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" onClick={() => setSearchTerm("")} disabled={!searchTerm}>
                  Clear
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filterType === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterType(null)}
                >
                  All Types
                </Button>
                {Array.from(new Set(tweets.map((t) => t.disasterType))).map((type) => (
                  <Button
                    key={type}
                    variant={filterType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterType(type)}
                    className="capitalize"
                  >
                    {type}
                  </Button>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  variant={filterSentiment === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSentiment(null)}
                >
                  All Sentiment
                </Button>
                <Button
                  variant={filterSentiment === "positive" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSentiment("positive")}
                  className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20"
                >
                  Positive
                </Button>
                <Button
                  variant={filterSentiment === "neutral" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSentiment("neutral")}
                  className="bg-gray-500/10 text-gray-400 border-gray-500/20 hover:bg-gray-500/20"
                >
                  Neutral
                </Button>
                <Button
                  variant={filterSentiment === "negative" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSentiment("negative")}
                  className="bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"
                >
                  Negative
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {filteredTweets.length > 0 ? (
                  filteredTweets.map((tweet) => (
                    <motion.div
                      key={tweet.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border rounded-lg p-4 bg-card"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex items-center">
                            <span className="font-medium">{tweet.username}</span>
                            {tweet.verified && (
                              <Badge variant="outline" className="ml-1 px-1 py-0 text-blue-400 border-blue-400">
                                ✓
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{tweet.handle}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getSentimentBadge(tweet.sentiment)}
                          <span className="text-xs text-muted-foreground">{formatTimeAgo(tweet.timestamp)}</span>
                        </div>
                      </div>
                      <p className="text-sm mb-3">{tweet.content}</p>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <div className="flex items-center">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          <span>{Math.floor(Math.random() * 50)}</span>
                        </div>
                        <div className="flex items-center">
                          <RefreshCw className="h-3 w-3 mr-1" />
                          <span>{tweet.retweets.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center">
                          <ThumbsUp className="h-3 w-3 mr-1" />
                          <span>{tweet.likes.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="mr-1">Sentiment:</span>
                          <span
                            className={`font-medium ${
                              tweet.sentiment === "positive"
                                ? "text-green-500"
                                : tweet.sentiment === "negative"
                                  ? "text-red-500"
                                  : "text-gray-500"
                            }`}
                          >
                            {tweet.sentimentScore.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <AlertTriangle className="h-12 w-12 mb-4 opacity-20" />
                    <p>No tweets match your filters</p>
                    <Button
                      variant="link"
                      onClick={() => {
                        setSearchTerm("")
                        setFilterType(null)
                        setFilterSentiment(null)
                      }}
                    >
                      Clear all filters
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="trends" className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Trending Hashtags</h3>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {trendingHashtags.map((hashtag, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-blue-400">{hashtag.tag}</span>
                          <span className="ml-2 text-xs text-muted-foreground">
                            {index === 0 ? "Trending now" : `#${index + 1} trending`}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-sm mr-2">{hashtag.count.toLocaleString()}</span>
                          <div
                            className={`w-3 h-3 rounded-full ${
                              hashtag.sentiment === "positive"
                                ? "bg-green-500"
                                : hashtag.sentiment === "negative"
                                  ? "bg-red-500"
                                  : "bg-gray-500"
                            }`}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Tweet Volume by Location</h3>
                <div className="h-[300px]">
                  <ChartContainer>
                    <BarChart
                      data={[
                        { location: "USA", count: 45632 },
                        { location: "Japan", count: 23451 },
                        { location: "India", count: 18765 },
                        { location: "UK", count: 12543 },
                        { location: "Australia", count: 9876 },
                        { location: "Brazil", count: 7654 },
                        { location: "Canada", count: 6543 },
                        { location: "Mexico", count: 5432 },
                      ]}
                      index="location"
                      categories={["count"]}
                      colors={["hsl(var(--chart-purple))"]}
                      valueFormatter={(value) => `${value.toLocaleString()} tweets`}
                      showLegend={false}
                    />
                  </ChartContainer>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">Tweet Volume Over Time</h3>
              <div className="h-[200px]">
                <ChartContainer>
                  <LineChart
                    data={[
                      { time: "24h ago", volume: 12453 },
                      { time: "20h ago", volume: 15678 },
                      { time: "16h ago", volume: 23456 },
                      { time: "12h ago", volume: 34567 },
                      { time: "8h ago", volume: 28765 },
                      { time: "4h ago", volume: 21543 },
                      { time: "Now", volume: 18765 },
                    ]}
                    index="time"
                    categories={["volume"]}
                    colors={["hsl(var(--chart-blue))"]}
                    valueFormatter={(value) => `${value.toLocaleString()} tweets`}
                    showLegend={false}
                  />
                </ChartContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Sentiment by Disaster Type</h3>
                <div className="h-[250px]">
                  <ChartContainer>
                    <BarChart
                      data={[
                        { type: "Earthquake", positive: 20, neutral: 45, negative: 35 },
                        { type: "Flood", positive: 15, neutral: 35, negative: 50 },
                        { type: "Fire", positive: 25, neutral: 30, negative: 45 },
                        { type: "Hurricane", positive: 10, neutral: 25, negative: 65 },
                        { type: "Tornado", positive: 15, neutral: 30, negative: 55 },
                        { type: "Landslide", positive: 20, neutral: 40, negative: 40 },
                      ]}
                      index="type"
                      categories={["positive", "neutral", "negative"]}
                      colors={["hsl(142, 76%, 36%)", "hsl(215, 16%, 47%)", "hsl(0, 84%, 60%)"]}
                      valueFormatter={(value) => `${value}%`}
                    />
                  </ChartContainer>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Key Insights</h3>
                <ScrollArea className="h-[250px]">
                  <div className="space-y-3">
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="flex items-center mb-1">
                        <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                        <span className="font-medium">Critical Sentiment Alert</span>
                      </div>
                      <p className="text-sm">
                        Negative sentiment for hurricane-related tweets has increased by 15% in the last 4 hours,
                        indicating potential worsening conditions.
                      </p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="flex items-center mb-1">
                        <TrendingUp className="h-4 w-4 text-blue-500 mr-2" />
                        <span className="font-medium">Emerging Trend</span>
                      </div>
                      <p className="text-sm">
                        The hashtag #FloodRelief is gaining traction with predominantly positive sentiment, suggesting
                        successful community response efforts.
                      </p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="flex items-center mb-1">
                        <AlertCircle className="h-4 w-4 text-amber-500 mr-2" />
                        <span className="font-medium">Potential New Event</span>
                      </div>
                      <p className="text-sm">
                        Unusual spike in earthquake-related tweets from Tokyo region. Monitoring for official reports.
                      </p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="flex items-center mb-1">
                        <ThumbsUp className="h-4 w-4 text-green-500 mr-2" />
                        <span className="font-medium">Positive Response</span>
                      </div>
                      <p className="text-sm">
                        First responder appreciation tweets have increased 200% following wildfire containment
                        announcements.
                      </p>
                    </div>
                  </div>
                </ScrollArea>
              </div>
            </div>

            <div className="mt-4 bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">Sentiment Correlation with Disaster Severity</h3>
              <div className="h-[200px]">
                <ChartContainer>
                  <LineChart
                    data={[
                      { severity: "Minor", negative: 30, tweetVolume: 5000 },
                      { severity: "Moderate", negative: 45, tweetVolume: 12000 },
                      { severity: "Significant", negative: 60, tweetVolume: 25000 },
                      { severity: "Severe", negative: 75, tweetVolume: 40000 },
                      { severity: "Catastrophic", negative: 85, tweetVolume: 60000 },
                    ]}
                    index="severity"
                    categories={["negative", "tweetVolume"]}
                    colors={["hsl(0, 84%, 60%)", "hsl(var(--chart-blue))"]}
                    valueFormatter={(value, category) =>
                      category === "negative" ? `${value}%` : `${value.toLocaleString()} tweets`
                    }
                  />
                </ChartContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Chart shows strong correlation between disaster severity, negative sentiment percentage, and tweet
                volume.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="pt-4">
            // Update the notification status display in the notifications tab
            <div className="mb-4 bg-muted p-4 rounded-lg border">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium flex items-center">
                  <BellRing className="h-4 w-4 mr-2" />
                  Notification Status
                </h3>
                <Badge className="bg-green-500">Always Enabled</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="bg-card p-3 rounded-lg border">
                  <h4 className="text-sm font-medium mb-1">Alert Threshold</h4>
                  <p className="text-2xl font-bold">{notificationPreferences.sentimentThreshold}%</p>
                  <p className="text-xs text-muted-foreground">Negative sentiment</p>
                </div>

                <div className="bg-card p-3 rounded-lg border">
                  <h4 className="text-sm font-medium mb-1">Notification Methods</h4>
                  <div className="flex gap-2 mt-2">
                    <Badge className="bg-blue-500">
                      <Phone className="h-3 w-3 mr-1" />
                      SMS (Required)
                    </Badge>
                    <Badge
                      variant={notificationPreferences.notifyViaEmail ? "default" : "outline"}
                      className="bg-purple-500"
                    >
                      <Mail className="h-3 w-3 mr-1" />
                      Email
                    </Badge>
                  </div>
                </div>

                <div className="bg-card p-3 rounded-lg border">
                  <h4 className="text-sm font-medium mb-1">Monitored Disasters</h4>
                  <p className="text-2xl font-bold">
                    {notificationPreferences.disasterTypes.length === 0
                      ? "All"
                      : notificationPreferences.disasterTypes.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Disaster types</p>
                </div>
              </div>
            </div>
            <h3 className="font-medium mb-3">Notification History</h3>
            {notificationHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BellRing className="mx-auto h-12 w-12 mb-4 opacity-20" />
                <p>No notifications have been sent yet</p>
                {notificationPreferences.enabled ? (
                  <p className="text-sm mt-2">Notifications will appear here when sentiment thresholds are exceeded</p>
                ) : (
                  <Button variant="link" onClick={toggleNotificationSettings} className="mt-2">
                    Enable notifications
                  </Button>
                )}
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {notificationHistory.map((notification, index) => (
                    <div key={index} className="bg-card p-3 rounded-lg border">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center">
                          {notification.method === "SMS" ? (
                            <Phone className="h-4 w-4 text-blue-400 mr-2" />
                          ) : (
                            <Mail className="h-4 w-4 text-purple-400 mr-2" />
                          )}
                          <span className="font-medium capitalize">{notification.type} Alert</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-xs text-muted-foreground">{formatTimeAgo(notification.timestamp)}</span>
                          <Badge className="ml-2" variant="outline">
                            {notification.method}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm">{notification.message}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
