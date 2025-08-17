export type DisasterType = "earthquake" | "flood" | "fire" | "hurricane" | "landslide" | "tornado" | "tsunami" | "other"

export type DisasterSeverity = "critical" | "moderate" | "slight"

export interface Disaster {
  id: string
  type: string
  location: string
  coordinates: {
    lat: number
    lng: number
  }
  severity: string
  timestamp: Date
  verified: boolean
  reports: number
  description?: string
  images?: string[]
}
