"use client"

import { Suspense, useEffect, useState } from "react"
import { motion, useAnimation } from "framer-motion"
import DisasterMap from "@/components/disaster-map"
import DisasterStats from "@/components/disaster-stats"
import ReportDisaster from "@/components/report-disaster"
import SmsNotificationService from "@/components/sms-notification-service"
import ChatbotButton from "@/components/chatbot-button"
import DisasterTrendsDashboard from "@/components/disaster-trends-dashboard"
import { User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import LoadingMap from "@/components/loading-map"
import Link from "next/link"
import DisasterPrediction from "@/components/deep-learning/disaster-prediction"
import AlertNotificationSystem from "@/components/alert-notification-system"
import TwitterSentimentAnalysis from "@/components/twitter-sentiment-analysis"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Home() {
  const controls = useAnimation()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [user, setUser] = useState<{ name: string; email: string; initials: string; phoneNumber?: string } | null>(null)
  const { toast } = useToast()
  const [isClient, setIsClient] = useState(false)

  // Fix hydration issues by only rendering client-specific content after mount
  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    controls.start({ opacity: 1, y: 0 })

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("mousemove", handleMouseMove)

    // Check if user is logged in
    try {
      const userInfo = localStorage.getItem("userInfo")
      if (userInfo) {
        const parsedUser = JSON.parse(userInfo)
        setUser(parsedUser)

        // Show welcome back notification if this is the first load
        if (!sessionStorage.getItem("welcomeShown")) {
          toast({
            title: `Welcome back, ${parsedUser.name.split(" ")[0]}!`,
            description: "You are logged into the DisasterAlert system.",
          })
          sessionStorage.setItem("welcomeShown", "true")
        }
      }
    } catch (error) {
      console.error("Error parsing user info:", error)
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [controls, toast, isClient])

  const handleLogout = () => {
    try {
      localStorage.removeItem("userInfo")
      sessionStorage.removeItem("welcomeShown")
      setUser(null)
      toast({
        title: "Logged out",
        description: "You have been logged out of the DisasterAlert system.",
      })
    } catch (error) {
      console.error("Error during logout:", error)
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <motion.div
        className="pointer-events-none fixed inset-0 z-30 transition duration-300 lg:absolute"
        style={{
          background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(29, 78, 216, 0.15), transparent 80%)`,
        }}
      />
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-card text-card-foreground p-4 shadow-md border-b relative z-10"
      >
        <div className="container mx-auto flex justify-between items-center">
          <motion.h1
            className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            DisasterAlert
          </motion.h1>
          <div className="flex items-center gap-4">
            {isClient && <AlertNotificationSystem />}

            {isClient && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">{user.initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-500" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              isClient && (
                <Button variant="outline" className="hover-3d" asChild>
                  <Link href="/login">
                    <User className="mr-2 h-4 w-4" />
                    Login
                  </Link>
                </Button>
              )
            )}
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto p-4 flex-1 flex flex-col gap-6">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={controls}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="md:col-span-2 bg-card rounded-lg shadow-md overflow-hidden h-[500px] hover-3d border">
            <h2 className="text-xl font-semibold p-4 border-b">Live Disaster Map</h2>
            <Suspense fallback={<LoadingMap />}>
              <DisasterMap />
            </Suspense>
          </div>
          <div className="flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={controls}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="hover-3d"
            >
              <DisasterStats />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={controls}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="hover-3d"
            >
              <SmsNotificationService />
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={controls}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <DisasterTrendsDashboard />
          <DisasterPrediction />
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 20 }} animate={controls} transition={{ duration: 0.5, delay: 0.8 }}>
          <TwitterSentimentAnalysis />
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 20 }} animate={controls} transition={{ duration: 0.5, delay: 0.9 }}>
          <ReportDisaster key="disaster-report-component" />
        </motion.section>
      </div>

      <ChatbotButton />
    </main>
  )
}
