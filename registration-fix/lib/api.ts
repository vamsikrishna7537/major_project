import type { Disaster } from "@/types/disaster"

// Update the fetchDisasters function with severity levels
export async function fetchDisasters(): Promise<Disaster[]> {
  try {
    // In a real implementation, this would be an API call
    // For now, we'll return mock data
    await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate network delay

    // Add some randomization to make the data feel more dynamic
    const randomSeverity = (): "critical" | "moderate" | "slight" => {
      const rand = Math.random()
      if (rand < 0.2) return "critical"
      if (rand < 0.6) return "moderate"
      return "slight"
    }

    const randomReports = (): number => Math.floor(Math.random() * 100) + 1

    // Base disaster data
    const baseDisasters = [
      {
        id: "1",
        type: "earthquake",
        location: "San Francisco, CA",
        coordinates: { lat: 37.7749, lng: -122.4194 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-15T08:30:00"),
        verified: true,
        reports: randomReports(),
        description: "Magnitude 4.5 earthquake reported in the Bay Area",
      },
      {
        id: "2",
        type: "flood",
        location: "New Orleans, LA",
        coordinates: { lat: 29.9511, lng: -90.0715 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-14T14:15:00"),
        verified: true,
        reports: randomReports(),
        description: "Flash flooding after heavy rainfall, several streets underwater",
      },
      {
        id: "3",
        type: "fire",
        location: "Los Angeles, CA",
        coordinates: { lat: 34.0522, lng: -118.2437 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-15T10:45:00"),
        verified: true,
        reports: randomReports(),
        description: "Wildfire spreading rapidly due to strong winds",
      },
      {
        id: "4",
        type: "hurricane",
        location: "Miami, FL",
        coordinates: { lat: 25.7617, lng: -80.1918 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-13T18:20:00"),
        verified: true,
        reports: randomReports(),
        description: "Category 3 hurricane approaching the coast",
      },
      {
        id: "5",
        type: "landslide",
        location: "Seattle, WA",
        coordinates: { lat: 47.6062, lng: -122.3321 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-12T09:15:00"),
        verified: true,
        reports: randomReports(),
        description: "Landslide affecting hillside residential area after heavy rain",
      },
      {
        id: "6",
        type: "tornado",
        location: "Oklahoma City, OK",
        coordinates: { lat: 35.4676, lng: -97.5164 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-16T16:30:00"),
        verified: false,
        reports: randomReports(),
        description: "Possible tornado sighting, awaiting confirmation",
      },
      // International disasters
      {
        id: "7",
        type: "earthquake",
        location: "Tokyo, Japan",
        coordinates: { lat: 35.6762, lng: 139.6503 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-14T22:15:00"),
        verified: true,
        reports: randomReports(),
        description: "Magnitude 5.2 earthquake detected near Tokyo Bay",
      },
      {
        id: "8",
        type: "flood",
        location: "Mumbai, India",
        coordinates: { lat: 19.076, lng: 72.8777 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-13T09:45:00"),
        verified: true,
        reports: randomReports(),
        description: "Monsoon flooding affecting multiple districts",
      },
      {
        id: "9",
        type: "fire",
        location: "Sydney, Australia",
        coordinates: { lat: -33.8688, lng: 151.2093 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-15T03:20:00"),
        verified: true,
        reports: randomReports(),
        description: "Bushfire spreading in outer suburbs",
      },
      {
        id: "10",
        type: "hurricane",
        location: "Cancun, Mexico",
        coordinates: { lat: 21.1619, lng: -86.8515 },
        severity: randomSeverity(),
        timestamp: new Date("2023-05-12T15:10:00"),
        verified: true,
        reports: randomReports(),
        description: "Category 4 hurricane approaching Yucatan Peninsula",
      },
    ]

    // Return the base disasters with some randomization
    return baseDisasters
  } catch (error) {
    console.error("Error fetching disasters:", error)
    // Return an empty array or throw the error to be handled by the caller
    throw error
  }
}

// Enhance the sendSmsAlert function to handle confirmation messages better
export async function sendSmsAlert(
  phoneNumber: string,
  message: string,
  location: string,
): Promise<{ success: boolean; message: string }> {
  try {
    // This would be replaced with actual SMS API integration
    console.log(`Sending SMS to ${phoneNumber} in ${location}: ${message}`)

    // Simulate API call with a slight delay based on country code
    // International messages might take slightly longer
    const isInternational = phoneNumber.startsWith("+") && !phoneNumber.startsWith("+1")
    const delay = isInternational ? 1500 : 1000
    await new Promise((resolve) => setTimeout(resolve, delay))

    // Extract country code for international SMS handling
    const countryCodeMatch = phoneNumber.match(/^\+(\d+)/)
    const countryCode = countryCodeMatch ? countryCodeMatch[0] : "+1" // Default to US if no match

    // Get existing alerts from localStorage
    const savedAlerts = localStorage.getItem("smsAlerts")
    let alerts = []

    if (savedAlerts) {
      try {
        alerts = JSON.parse(savedAlerts)
      } catch (error) {
        console.error("Error parsing saved alerts:", error)
      }
    }

    // Add the new alert
    const newAlert = {
      id: Date.now().toString(),
      phoneNumber,
      countryCode,
      location,
      message,
      timestamp: new Date().toISOString(),
      status: "sent",
      isConfirmation: message.toLowerCase().includes("confirmation"),
    }

    alerts.unshift(newAlert)

    // Save back to localStorage
    localStorage.setItem("smsAlerts", JSON.stringify(alerts))

    // Simulate different success rates for different countries
    // In a real implementation, this would be actual API responses
    const successRate = isInternational ? 0.95 : 0.98 // Slightly lower success rate for international numbers
    const isSuccessful = Math.random() < successRate

    if (!isSuccessful) {
      return {
        success: false,
        message: `Failed to send SMS to ${phoneNumber}. Please try again.`,
      }
    }

    return {
      success: true,
      message: "SMS alert sent successfully",
    }
  } catch (error) {
    console.error("Error sending SMS alert:", error)
    return {
      success: false,
      message: "Failed to send SMS alert",
    }
  }
}

// Update the reportDisaster function to save to localStorage
export async function reportDisaster(disasterData: Partial<Disaster>): Promise<Disaster> {
  // This would be replaced with actual API call
  console.log("Reporting disaster:", disasterData)

  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Create a new disaster report
  const newDisaster = {
    id: Math.random().toString(36).substring(2, 9),
    type: disasterData.type || "unknown",
    location: disasterData.location || "Unknown location",
    coordinates: disasterData.coordinates || { lat: 0, lng: 0 },
    severity: disasterData.severity || "moderate",
    timestamp: new Date(),
    verified: false,
    reports: 1,
    description: disasterData.description || "",
  }

  // Get existing reports from localStorage
  const existingReportsString = localStorage.getItem("disasterReports")
  let existingReports = []

  if (existingReportsString) {
    try {
      existingReports = JSON.parse(existingReportsString)
    } catch (error) {
      console.error("Error parsing existing reports:", error)
    }
  }

  // Add the new report and save back to localStorage
  const updatedReports = [newDisaster, ...existingReports]
  localStorage.setItem("disasterReports", JSON.stringify(updatedReports))

  return newDisaster
}

// Enhance the sendEmailNotification function to handle confirmation messages better
export async function sendEmailNotification(
  email: string,
  subject: string,
  message: string,
): Promise<{ success: boolean; message: string }> {
  try {
    // This would be replaced with actual email API integration
    console.log(`Sending email to ${email}: ${subject} - ${message}`)

    // Simulate API call with a slight delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Get existing email notifications from localStorage
    const savedNotifications = localStorage.getItem("emailNotifications")
    let notifications = []

    if (savedNotifications) {
      try {
        notifications = JSON.parse(savedNotifications)
      } catch (error) {
        console.error("Error parsing saved email notifications:", error)
      }
    }

    // Add the new notification
    const newNotification = {
      id: Date.now().toString(),
      email,
      subject,
      message,
      timestamp: new Date().toISOString(),
      status: "sent",
      isConfirmation: subject.toLowerCase().includes("confirmation"),
    }

    notifications.unshift(newNotification)

    // Save back to localStorage
    localStorage.setItem("emailNotifications", JSON.stringify(notifications))

    // Simulate different success rates
    // In a real implementation, this would be actual API responses
    const isSuccessful = Math.random() < 0.95

    if (!isSuccessful) {
      return {
        success: false,
        message: `Failed to send email to ${email}. Please try again.`,
      }
    }

    return {
      success: true,
      message: "Email notification sent successfully",
    }
  } catch (error) {
    console.error("Error sending email notification:", error)
    return {
      success: false,
      message: "Failed to send email notification",
    }
  }
}
