import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Bell, Menu } from "lucide-react"
import LoadingMap from "@/components/loading-map"

export default function MobileApp() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="bg-primary text-primary-foreground p-3 shadow-md">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Menu className="h-6 w-6 mr-2" />
            <h1 className="text-xl font-bold">DisasterAlert</h1>
          </div>
          <Button variant="ghost" size="icon" className="text-primary-foreground">
            <Bell className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col">
        <div className="h-[40vh] relative">
          <Suspense fallback={<LoadingMap />}>
            <div className="h-full bg-muted flex items-center justify-center">
              <img src="/placeholder.svg?height=200&width=300" alt="Map Placeholder" className="mx-auto" />
            </div>
          </Suspense>
        </div>

        <div className="flex-1 bg-background p-4">
          <h2 className="text-lg font-semibold mb-4">Recent Disasters</h2>
          <div className="space-y-3">
            <div className="bg-card p-3 rounded-lg border">
              <div className="flex justify-between">
                <h3 className="font-medium">Wildfire</h3>
                <span className="text-xs text-muted-foreground">2h ago</span>
              </div>
              <p className="text-sm text-muted-foreground">Los Angeles, CA</p>
              <div className="flex justify-between items-center mt-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                  critical
                </span>
                <Button variant="ghost" size="sm" className="text-xs">
                  Details
                </Button>
              </div>
            </div>

            <div className="bg-card p-3 rounded-lg border">
              <div className="flex justify-between">
                <h3 className="font-medium">Flood</h3>
                <span className="text-xs text-muted-foreground">5h ago</span>
              </div>
              <p className="text-sm text-muted-foreground">New Orleans, LA</p>
              <div className="flex justify-between items-center mt-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800">
                  severe
                </span>
                <Button variant="ghost" size="sm" className="text-xs">
                  Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
