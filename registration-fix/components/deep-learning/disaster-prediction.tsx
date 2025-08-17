"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, AlertTriangle, Flame, Droplets, Wind, RefreshCw } from "lucide-react"
import { motion } from "framer-motion"

// Mock data for prediction probabilities with severity levels
const mockPredictions = {
  earthquake: {
    probability: 0.15,
    timeframe: "next 7 days",
    regions: ["San Francisco, CA", "Los Angeles, CA"],
    severity: "slight",
    confidence: "low",
  },
  flood: {
    probability: 0.68,
    timeframe: "next 48 hours",
    regions: ["New Orleans, LA", "Houston, TX"],
    severity: "moderate",
    confidence: "high",
  },
  wildfire: {
    probability: 0.42,
    timeframe: "next 72 hours",
    regions: ["Northern California", "Oregon"],
    severity: "moderate",
    confidence: "medium",
  },
  hurricane: {
    probability: 0.89,
    timeframe: "next 5 days",
    regions: ["Florida Coast", "Gulf of Mexico"],
    severity: "critical",
    confidence: "very high",
  },
}

// Mock data for model architecture visualization
const cnnLayers = [
  { name: "Input", neurons: 10, type: "input" },
  { name: "Conv2D", neurons: 32, type: "conv" },
  { name: "MaxPool", neurons: 32, type: "pool" },
  { name: "Conv2D", neurons: 64, type: "conv" },
  { name: "MaxPool", neurons: 64, type: "pool" },
  { name: "Flatten", neurons: 0, type: "flatten" },
  { name: "Dense", neurons: 128, type: "dense" },
  { name: "Output", neurons: 4, type: "output" },
]

export default function DisasterPrediction() {
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(new Date())

  const refreshPredictions = () => {
    setLoading(true)

    // Simulate API call to refresh predictions
    setTimeout(() => {
      setLoading(false)
      setLastUpdated(new Date())
    }, 2000)
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge className="bg-red-600">Critical</Badge>
      case "moderate":
        return <Badge className="bg-amber-500">Moderate</Badge>
      case "slight":
        return <Badge className="bg-blue-500">Slight</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getDisasterIcon = (type: string) => {
    switch (type) {
      case "earthquake":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case "flood":
        return <Droplets className="h-5 w-5 text-blue-500" />
      case "wildfire":
        return <Flame className="h-5 w-5 text-orange-500" />
      case "hurricane":
        return <Wind className="h-5 w-5 text-cyan-500" />
      default:
        return <AlertTriangle className="h-5 w-5" />
    }
  }

  return (
    <Card className="w-full hover-3d border">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Brain className="mr-2 h-5 w-5 text-primary" />
            <div>
              <CardTitle className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500">
                Deep Learning Disaster Prediction
              </CardTitle>
              <CardDescription>Early warning system powered by neural networks</CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshPredictions}
            disabled={loading}
            className="flex items-center"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Updating..." : "Refresh"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xs text-muted-foreground mb-4">Last updated: {lastUpdated.toLocaleString()}</div>

        <Tabs defaultValue="predictions">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="models">Model Architecture</TabsTrigger>
          </TabsList>

          <TabsContent value="predictions" className="pt-4 space-y-4">
            {Object.entries(mockPredictions).map(([type, data]) => (
              <div key={type} className="bg-muted rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center">
                    {getDisasterIcon(type)}
                    <h3 className="ml-2 font-semibold capitalize">{type}</h3>
                  </div>
                  <div className="flex items-center gap-2">{getSeverityBadge(data.severity)}</div>
                </div>

                <div className="mb-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Probability</span>
                    <span>{(data.probability * 100).toFixed(1)}%</span>
                  </div>
                  <Progress
                    value={data.probability * 100}
                    className="h-2"
                    indicatorClassName={
                      data.severity === "critical"
                        ? "bg-red-500"
                        : data.severity === "moderate"
                          ? "bg-amber-500"
                          : "bg-blue-500"
                    }
                  />
                </div>

                <div className="text-sm text-muted-foreground">
                  <p>Timeframe: {data.timeframe}</p>
                  <p>Affected regions: {data.regions.join(", ")}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="models" className="pt-4">
            <div className="bg-muted rounded-lg p-4">
              <h3 className="font-semibold mb-4">Convolutional Neural Network Architecture</h3>

              <div className="overflow-x-auto">
                <div className="flex justify-center items-center min-w-[600px]">
                  {cnnLayers.map((layer, index) => (
                    <div key={index} className="flex flex-col items-center mx-2">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className={`
                          w-16 h-16 flex items-center justify-center rounded-lg mb-2
                          ${
                            layer.type === "input"
                              ? "bg-blue-500/20 border border-blue-500"
                              : layer.type === "conv"
                                ? "bg-purple-500/20 border border-purple-500"
                                : layer.type === "pool"
                                  ? "bg-pink-500/20 border border-pink-500"
                                  : layer.type === "dense"
                                    ? "bg-red-500/20 border border-red-500"
                                    : layer.type === "output"
                                      ? "bg-yellow-500/20 border border-yellow-500"
                                      : "bg-gray-500/20 border border-gray-500"
                          }
                        `}
                      >
                        {layer.neurons > 0 ? layer.neurons : ""}
                      </motion.div>
                      <span className="text-xs">{layer.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-medium mb-2">Model Performance</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Accuracy</span>
                      <span>92.7%</span>
                    </div>
                    <Progress value={92.7} className="h-2" indicatorClassName="bg-blue-500" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Precision</span>
                      <span>89.3%</span>
                    </div>
                    <Progress value={89.3} className="h-2" indicatorClassName="bg-purple-500" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Recall</span>
                      <span>87.5%</span>
                    </div>
                    <Progress value={87.5} className="h-2" indicatorClassName="bg-pink-500" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>F1 Score</span>
                      <span>88.4%</span>
                    </div>
                    <Progress value={88.4} className="h-2" indicatorClassName="bg-yellow-500" />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
