import { Loader2 } from "lucide-react"

export default function LoadingMap() {
  return (
    <div className="h-full flex items-center justify-center bg-muted">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <span className="ml-2">Loading map...</span>
    </div>
  )
}
