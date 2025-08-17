"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MessageCircle, X, Send, Bot } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

type Message = {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  isLoading?: boolean
}

// Disaster knowledge base for the chatbot
const disasterKnowledge = {
  earthquake: {
    description: "Earthquakes are sudden shaking of the ground caused by seismic waves passing through Earth's rocks.",
    recentEvents: [
      "March 2023: 6.5 magnitude earthquake in Afghanistan-Tajikistan border region",
      "February 2023: 7.8 magnitude earthquake in Turkey and Syria, causing over 50,000 deaths",
      "January 2023: 5.9 magnitude earthquake in Iran",
    ],
    safetyTips: [
      "DROP to the ground before the earthquake drops you",
      "COVER your head and neck with your arms and seek shelter under a sturdy table if possible",
      "HOLD ON to your shelter until the shaking stops",
      "Stay away from windows, exterior walls, and anything that could fall",
      "If outdoors, stay in open areas away from buildings, trees, and power lines",
    ],
  },
  flood: {
    description:
      "Floods occur when water overflows onto normally dry land, often caused by heavy rainfall or dam failures.",
    recentEvents: [
      "July 2023: Catastrophic flooding in Vermont and parts of the Northeast US",
      "May 2023: Severe flooding in northern Italy's Emilia-Romagna region",
      "April 2023: Flash floods in United Arab Emirates following record rainfall",
    ],
    safetyTips: [
      "Move to higher ground immediately if a flood warning is issued",
      "Do not walk, swim, or drive through flood waters - just 6 inches of moving water can knock you down",
      "Stay off bridges over fast-moving water",
      "Evacuate if told to do so",
      "Prepare an emergency kit with food, water, medications, and important documents",
    ],
  },
  hurricane: {
    description:
      "Hurricanes are powerful tropical cyclones with sustained winds of at least 74 mph, causing storm surges, flooding, and destructive winds.",
    recentEvents: [
      "September 2022: Hurricane Ian (Category 4) devastated parts of Florida",
      "August 2021: Hurricane Ida (Category 4) struck Louisiana and caused flooding in the Northeast US",
      "November 2020: Hurricanes Eta and Iota caused catastrophic damage in Central America",
    ],
    safetyTips: [
      "Prepare an emergency kit and evacuation plan before hurricane season",
      "Board up windows and secure outdoor objects before a hurricane arrives",
      "Follow evacuation orders from local authorities",
      "If sheltering in place, stay in a small, interior room away from windows",
      "After a hurricane, be aware of flooding, downed power lines, and contaminated water",
    ],
  },
  wildfire: {
    description:
      "Wildfires are uncontrolled fires that burn in wildland vegetation, often caused by human activity or lightning.",
    recentEvents: [
      "August 2023: Maui wildfires in Hawaii caused significant destruction and loss of life",
      "Summer 2022: Multiple large wildfires across Europe during record heat waves",
      "2021-2022: Colorado Marshall Fire destroyed over 1,000 homes",
    ],
    safetyTips: [
      "Create a defensible space around your home by clearing vegetation",
      "Have an evacuation plan and emergency kit ready",
      "If ordered to evacuate, do so immediately",
      "If trapped, call 911 and stay low to the ground where air is cooler and contains less smoke",
      "Monitor air quality and wear N95 masks when smoke is present",
    ],
  },
  tornado: {
    description:
      "Tornadoes are violently rotating columns of air that extend from a thunderstorm to the ground, capable of causing catastrophic damage.",
    recentEvents: [
      "March 2023: Multiple tornadoes across the Southern and Midwestern US",
      "December 2021: Tornado outbreak across multiple states including Kentucky",
      "May 2021: Multiple tornadoes in the Southern Plains and Southeast US",
    ],
    safetyTips: [
      "Seek shelter in a basement or interior room on the lowest floor with no windows",
      "Cover yourself with blankets or a mattress for protection from debris",
      "If in a vehicle, do not try to outrun a tornado - seek shelter in a sturdy building",
      "If caught outside with no shelter, lie flat in a ditch or low-lying area",
      "After a tornado, watch for fallen power lines and gas leaks",
    ],
  },
  tsunami: {
    description:
      "Tsunamis are series of ocean waves caused by underwater earthquakes, volcanic eruptions, or landslides, capable of causing devastating coastal flooding.",
    recentEvents: [
      "January 2022: Hunga Tonga-Hunga Ha'apai volcanic eruption caused tsunamis in Tonga and across the Pacific",
      "March 2011: Tohoku earthquake and tsunami in Japan caused over 15,000 deaths",
      "December 2004: Indian Ocean earthquake and tsunami caused over 230,000 deaths across multiple countries",
    ],
    safetyTips: [
      "If you feel a strong earthquake near the coast, move immediately to higher ground",
      "Heed tsunami warnings and evacuation orders from authorities",
      "Stay away from the coast until officials declare it safe to return",
      "A receding ocean is a natural tsunami warning - move inland immediately",
      "Know evacuation routes and safe areas in advance if you live in a tsunami-prone area",
    ],
  },
}

// General disaster preparedness information
const generalPreparedness = [
  "Create an emergency plan for your household and practice it regularly",
  "Build an emergency kit with water, non-perishable food, medications, first aid supplies, flashlight, batteries, and important documents",
  "Sign up for emergency alerts in your area",
  "Know evacuation routes from your home and workplace",
  "Keep important documents in a waterproof container",
  "Have a battery-powered or hand-crank radio to receive emergency information",
  "Learn basic first aid and CPR",
  "Keep emergency contacts easily accessible",
  "Have a designated meeting place for family members in case of separation",
  "Consider the needs of pets, elderly family members, and those with disabilities in your emergency plans",
]

export default function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content:
        "Hello! I'm DisasterBot, your disaster information assistant. I can provide information about recent disasters, safety tips, or answer questions about earthquakes, floods, hurricanes, wildfires, tornadoes, and tsunamis. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const toggleChat = () => {
    setIsOpen((prevState) => !prevState)
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    const userMessageId = Date.now().toString()

    // Add user message
    const userMessage: Message = {
      id: userMessageId,
      content: input,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])

    // Add loading message
    const loadingMessageId = `loading-${Date.now()}`
    setMessages((prev) => [
      ...prev,
      {
        id: loadingMessageId,
        content: "Thinking...",
        sender: "bot",
        timestamp: new Date(),
        isLoading: true,
      },
    ])

    // Store the input value before clearing it
    const userInput = input.toLowerCase()
    // Clear input immediately after sending
    setInput("")

    // Process the user's message and generate a response
    setTimeout(() => {
      // Remove the loading message
      setMessages((prev) => prev.filter((msg) => msg.id !== loadingMessageId))

      let botResponse = ""
      let disasterType = ""

      // Check if the message is about a specific disaster type
      if (userInput.includes("earthquake")) {
        disasterType = "earthquake"
      } else if (userInput.includes("flood")) {
        disasterType = "flood"
      } else if (userInput.includes("hurricane") || userInput.includes("cyclone") || userInput.includes("typhoon")) {
        disasterType = "hurricane"
      } else if (userInput.includes("wildfire") || userInput.includes("fire")) {
        disasterType = "wildfire"
      } else if (userInput.includes("tornado")) {
        disasterType = "tornado"
      } else if (userInput.includes("tsunami")) {
        disasterType = "tsunami"
      }

      // Generate response based on disaster type and query content
      if (disasterType && userInput.includes("recent")) {
        botResponse = `Recent ${disasterType} events:\n\n${disasterKnowledge[disasterType as keyof typeof disasterKnowledge].recentEvents.join("\n\n")}`
      } else if (
        disasterType &&
        (userInput.includes("safety") || userInput.includes("tip") || userInput.includes("prepare"))
      ) {
        botResponse = `Safety tips for ${disasterType}s:\n\n${disasterKnowledge[disasterType as keyof typeof disasterKnowledge].safetyTips.join("\n\n")}`
      } else if (disasterType) {
        botResponse =
          disasterKnowledge[disasterType as keyof typeof disasterKnowledge].description +
          "\n\nWould you like to know about recent events or safety tips for this disaster type?"
      } else if (userInput.includes("safety") || userInput.includes("prepare") || userInput.includes("emergency kit")) {
        botResponse =
          "General disaster preparedness tips:\n\n" +
          generalPreparedness.slice(0, 5).join("\n\n") +
          "\n\nWould you like more preparedness tips?"
      } else if (userInput.includes("more tips") || userInput.includes("more preparedness")) {
        botResponse = "Additional preparedness tips:\n\n" + generalPreparedness.slice(5).join("\n\n")
      } else if (userInput.includes("report")) {
        botResponse =
          "To report a disaster, please use the 'Report a Disaster' form on the main page. Make sure to include the location, type of disaster, and any relevant details to help emergency responders."
      } else if (userInput.includes("alert") || userInput.includes("notification")) {
        botResponse =
          "Our alert system categorizes notifications into three levels:\n\n• Critical: Immediate life-threatening situations requiring urgent action\n• Moderate: Significant threats that may require preparation or caution\n• Slight: Situations to be aware of but with lower immediate risk\n\nYou can customize which alerts you receive in the notification settings."
      } else if (userInput.includes("hello") || userInput.includes("hi") || userInput.includes("hey")) {
        botResponse =
          "Hello! I'm here to provide information about disasters and safety. What would you like to know about?"
      } else if (userInput.includes("thank")) {
        botResponse =
          "You're welcome! If you have any more questions about disasters or preparedness, feel free to ask."
      } else if (userInput.includes("help")) {
        botResponse =
          "I can help with:\n\n• Information about specific disasters (earthquakes, floods, hurricanes, etc.)\n• Recent disaster events\n• Safety tips and preparedness\n• How to report disasters\n• Understanding our alert system\n\nJust ask about any of these topics!"
      } else {
        botResponse =
          "I'm not sure I understand your question. I can provide information about specific disasters (earthquakes, floods, hurricanes, wildfires, tornadoes, tsunamis), safety tips, recent events, or how to use our disaster reporting and alert systems. How can I assist you?"
      }

      const newBotMessage: Message = {
        id: Date.now().toString(),
        content: botResponse,
        sender: "bot",
        timestamp: new Date(),
      }

      // Use functional update to ensure we're working with the latest messages
      setMessages((prev) => [...prev, newBotMessage])
    }, 1500)
  }

  const renderMessageContent = (content: string) => {
    // Split the content by newlines and render each paragraph
    return content.split("\n\n").map((paragraph, index) => (
      <p key={index} className={index > 0 ? "mt-2" : ""}>
        {paragraph}
      </p>
    ))
  }

  return (
    <>
      {/* Fixed position button with stable hover/click effects */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={toggleChat}
          className="rounded-full h-14 w-14 shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
          size="icon"
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </Button>
      </div>

      {/* Chat window with stable positioning */}
      <div className="fixed bottom-24 right-6 w-80 md:w-96 z-40 pointer-events-none">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="pointer-events-auto"
            >
              <Card className="shadow-xl border-primary/10">
                <CardHeader className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white py-3">
                  <CardTitle className="text-lg flex items-center">
                    <Bot className="mr-2 h-5 w-5" />
                    DisasterBot
                    <Badge variant="outline" className="ml-2 text-xs bg-white/20 text-white">
                      AI-Powered
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 h-80 overflow-y-auto">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn("flex", message.sender === "user" ? "justify-end" : "justify-start")}
                      >
                        <div
                          className={cn(
                            "max-w-[80%] rounded-lg px-3 py-2",
                            message.sender === "user"
                              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                              : "bg-muted",
                          )}
                        >
                          {message.isLoading ? (
                            <div className="flex items-center space-x-2">
                              <div className="h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]"></div>
                              <div className="h-2 w-2 rounded-full bg-purple-500 animate-bounce [animation-delay:-0.15s]"></div>
                              <div className="h-2 w-2 rounded-full bg-pink-500 animate-bounce"></div>
                            </div>
                          ) : (
                            <div className="text-sm">{renderMessageContent(message.content)}</div>
                          )}
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </CardContent>
                <CardFooter className="p-3 pt-0">
                  <form onSubmit={handleSendMessage} className="flex w-full gap-2">
                    <Input
                      placeholder="Type your message..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" className="bg-gradient-to-r from-blue-500 to-purple-500">
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
