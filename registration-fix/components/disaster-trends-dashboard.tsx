"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, LineChart, PieChart, ChartContainer } from "@/components/ui/chart"
import { motion } from "framer-motion"

// Update the trendData with more realistic and properly formatted data
const trendData = {
  weekly: [
    { name: "Mon", earthquake: 12, flood: 8, fire: 15, hurricane: 0, landslide: 3, tornado: 2 },
    { name: "Tue", earthquake: 9, flood: 10, fire: 12, hurricane: 0, landslide: 1, tornado: 4 },
    { name: "Wed", earthquake: 14, flood: 7, fire: 5, hurricane: 3, landslide: 0, tornado: 1 },
    { name: "Thu", earthquake: 11, flood: 5, fire: 8, hurricane: 6, landslide: 2, tornado: 0 },
    { name: "Fri", earthquake: 7, flood: 12, fire: 10, hurricane: 4, landslide: 1, tornado: 0 },
    { name: "Sat", earthquake: 8, flood: 9, fire: 14, hurricane: 1, landslide: 0, tornado: 3 },
    { name: "Sun", earthquake: 10, flood: 6, fire: 7, hurricane: 0, landslide: 4, tornado: 1 },
  ],
  monthly: [
    { name: "Jan", count: 145, critical: 32, moderate: 68, slight: 45 },
    { name: "Feb", count: 132, critical: 28, moderate: 54, slight: 50 },
    { name: "Mar", count: 168, critical: 42, moderate: 76, slight: 50 },
    { name: "Apr", count: 187, critical: 53, moderate: 84, slight: 50 },
    { name: "May", count: 143, critical: 31, moderate: 62, slight: 50 },
    { name: "Jun", count: 156, critical: 38, moderate: 73, slight: 45 },
  ],
  yearly: [
    { name: "2018", count: 1842, critical: 452, moderate: 873, slight: 517 },
    { name: "2019", count: 2103, critical: 587, moderate: 962, slight: 554 },
    { name: "2020", count: 2756, critical: 843, moderate: 1187, slight: 726 },
    { name: "2021", count: 2435, critical: 712, moderate: 1046, slight: 677 },
    { name: "2022", count: 2891, critical: 921, moderate: 1243, slight: 727 },
    { name: "2023", count: 3214, critical: 1087, moderate: 1356, slight: 771 },
  ],
  typeDistribution: [
    { name: "Earthquake", value: 32 },
    { name: "Flood", value: 27 },
    { name: "Wildfire", value: 21 },
    { name: "Hurricane", value: 12 },
    { name: "Landslide", value: 8 },
  ],
  severityByType: [
    { name: "Earthquake", critical: 38, moderate: 42, slight: 20 },
    { name: "Flood", critical: 32, moderate: 45, slight: 23 },
    { name: "Wildfire", critical: 46, moderate: 38, slight: 16 },
    { name: "Hurricane", critical: 52, moderate: 36, slight: 12 },
    { name: "Landslide", critical: 28, moderate: 42, slight: 30 },
    { name: "Tornado", critical: 43, moderate: 38, slight: 19 },
  ],
  geographicDistribution: [
    { name: "North America", value: 35 },
    { name: "Asia", value: 30 },
    { name: "Europe", value: 15 },
    { name: "South America", value: 10 },
    { name: "Africa", value: 7 },
    { name: "Australia", value: 3 },
  ],
}

export default function DisasterTrendsDashboard() {
  const [inputValue, setInputValue] = useState("")
  const [visualizationData, setVisualizationData] = useState<{ name: string; count: number }[]>([])
  const [timeRange, setTimeRange] = useState("weekly")
  const [chartType, setChartType] = useState("bar")
  const [isAnimating, setIsAnimating] = useState(false)
  const chartRef = useRef<HTMLDivElement>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleVisualize = () => {
    // This is a mock visualization. In a real application, you'd process the input
    // and generate meaningful data based on it.
    const newData = inputValue.split("").map((char, index) => ({
      name: char,
      count: char.charCodeAt(0) - 96, // Convert letter to number (a=1, b=2, etc.)
    }))
    setVisualizationData(newData)
  }

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => setIsAnimating(false), 1000)
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  // Colors for charts
  const colors = {
    earthquake: "hsl(var(--chart-purple))",
    flood: "hsl(var(--chart-blue))",
    fire: "hsl(var(--chart-red))",
    hurricane: "hsl(var(--chart-yellow))",
    landslide: "hsl(220, 70%, 40%)",
    tornado: "hsl(160, 70%, 40%)",
    critical: "hsl(0, 90%, 60%)",
    moderate: "hsl(40, 100%, 65%)",
    slight: "hsl(220, 70%, 50%)",
  }

  // Update the chart rendering to ensure proper formatting
  return (
    <Card className="w-full hover-3d border">
      <CardHeader>
        <CardTitle className="text-gradient bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500">
          Disaster Trends
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="flex flex-col space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-muted rounded-lg p-4">
                  <h3 className="text-sm font-medium mb-3">Disaster Type Distribution</h3>
                  <div className="h-[200px]">
                    <ChartContainer>
                      <PieChart
                        data={trendData.typeDistribution}
                        index="name"
                        category="value"
                        colors={[
                          "hsl(var(--chart-purple))",
                          "hsl(var(--chart-blue))",
                          "hsl(var(--chart-red))",
                          "hsl(var(--chart-yellow))",
                          "hsl(220, 70%, 40%)",
                        ]}
                        valueFormatter={(value) => `${value}%`}
                        className={isAnimating ? "animate-pulse" : ""}
                      />
                    </ChartContainer>
                  </div>
                </div>

                <div className="bg-muted rounded-lg p-4">
                  <h3 className="text-sm font-medium mb-3">Severity by Disaster Type</h3>
                  <div className="h-[200px]">
                    <ChartContainer>
                      <BarChart
                        data={trendData.severityByType}
                        index="name"
                        categories={["critical", "moderate", "slight"]}
                        colors={["hsl(var(--chart-red))", "hsl(var(--chart-yellow))", "hsl(var(--chart-blue))"]}
                        valueFormatter={(value) => `${value}%`}
                        className={isAnimating ? "animate-pulse" : ""}
                      />
                    </ChartContainer>
                  </div>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-medium">Yearly Disaster Trends</h3>
                  <motion.div
                    animate={isAnimating ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.5 }}
                    className="text-xs bg-card px-2 py-1 rounded-full"
                  >
                    Live Data
                  </motion.div>
                </div>
                <div className="h-[200px]">
                  <ChartContainer>
                    <LineChart
                      data={trendData.yearly}
                      index="name"
                      categories={["count"]}
                      colors={["hsl(var(--chart-purple))"]}
                      valueFormatter={(value) => `${value.toLocaleString()} events`}
                      showLegend={false}
                      showYAxis={true}
                      showXAxis={true}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  </ChartContainer>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="space-y-4 mt-4">
            <div className="flex justify-between items-center">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>

              <Select value={chartType} onValueChange={setChartType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select chart type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="area">Area Chart</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">
                {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} Disaster Trends
              </h3>
              <div className="h-[300px]" ref={chartRef}>
                <ChartContainer>
                  {chartType === "bar" && (
                    <BarChart
                      data={
                        timeRange === "weekly"
                          ? trendData.weekly
                          : timeRange === "monthly"
                            ? trendData.monthly
                            : trendData.yearly
                      }
                      index="name"
                      categories={
                        timeRange === "weekly"
                          ? ["earthquake", "flood", "fire", "hurricane", "landslide", "tornado"]
                          : ["critical", "moderate", "slight"]
                      }
                      colors={
                        timeRange === "weekly"
                          ? [
                              colors.earthquake,
                              colors.flood,
                              colors.fire,
                              colors.hurricane,
                              colors.landslide,
                              colors.tornado,
                            ]
                          : [colors.critical, colors.moderate, colors.slight]
                      }
                      valueFormatter={(value) => `${value} events`}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  )}

                  {chartType === "line" && (
                    <LineChart
                      data={
                        timeRange === "weekly"
                          ? trendData.weekly
                          : timeRange === "monthly"
                            ? trendData.monthly
                            : trendData.yearly
                      }
                      index="name"
                      categories={
                        timeRange === "weekly"
                          ? ["earthquake", "flood", "fire", "hurricane", "landslide", "tornado"]
                          : ["critical", "moderate", "slight"]
                      }
                      colors={
                        timeRange === "weekly"
                          ? [
                              colors.earthquake,
                              colors.flood,
                              colors.fire,
                              colors.hurricane,
                              colors.landslide,
                              colors.tornado,
                            ]
                          : [colors.critical, colors.moderate, colors.slight]
                      }
                      valueFormatter={(value) => `${value} events`}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  )}

                  {chartType === "area" && (
                    <LineChart
                      data={
                        timeRange === "weekly"
                          ? trendData.weekly
                          : timeRange === "monthly"
                            ? trendData.monthly
                            : trendData.yearly
                      }
                      index="name"
                      categories={
                        timeRange === "weekly"
                          ? ["earthquake", "flood", "fire", "hurricane", "landslide", "tornado"]
                          : ["critical", "moderate", "slight"]
                      }
                      colors={
                        timeRange === "weekly"
                          ? [
                              colors.earthquake,
                              colors.flood,
                              colors.fire,
                              colors.hurricane,
                              colors.landslide,
                              colors.tornado,
                            ]
                          : [colors.critical, colors.moderate, colors.slight]
                      }
                      valueFormatter={(value) => `${value} events`}
                      showArea={true}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  )}
                </ChartContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Geographic Distribution</h3>
                <div className="h-[200px]">
                  <ChartContainer>
                    <PieChart
                      data={trendData.geographicDistribution}
                      index="name"
                      category="value"
                      colors={[
                        "hsl(220, 70%, 50%)",
                        "hsl(280, 70%, 50%)",
                        "hsl(180, 70%, 50%)",
                        "hsl(120, 70%, 50%)",
                        "hsl(40, 70%, 50%)",
                        "hsl(340, 70%, 50%)",
                      ]}
                      valueFormatter={(value) => `${value}%`}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  </ChartContainer>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Severity Distribution</h3>
                <div className="h-[200px]">
                  <ChartContainer>
                    <PieChart
                      data={[
                        { name: "Critical", value: 35 },
                        { name: "Moderate", value: 45 },
                        { name: "Slight", value: 20 },
                      ]}
                      index="name"
                      category="value"
                      colors={[colors.critical, colors.moderate, colors.slight]}
                      valueFormatter={(value) => `${value}%`}
                      className={isAnimating ? "animate-pulse" : ""}
                    />
                  </ChartContainer>
                </div>
              </div>
            </div>

            <div className="bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">Year-over-Year Comparison</h3>
              <div className="h-[250px]">
                <ChartContainer>
                  <BarChart
                    data={[
                      { year: "2019", earthquake: 45, flood: 38, fire: 52, hurricane: 25 },
                      { year: "2020", earthquake: 52, flood: 43, fire: 58, hurricane: 32 },
                      { year: "2021", earthquake: 48, flood: 51, fire: 47, hurricane: 28 },
                      { year: "2022", earthquake: 55, flood: 49, fire: 63, hurricane: 35 },
                      { year: "2023", earthquake: 62, flood: 57, fire: 68, hurricane: 42 },
                    ]}
                    index="year"
                    categories={["earthquake", "flood", "fire", "hurricane"]}
                    colors={[colors.earthquake, colors.flood, colors.fire, colors.hurricane]}
                    valueFormatter={(value) => `${value} events`}
                    className={isAnimating ? "animate-pulse" : ""}
                  />
                </ChartContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-4 mt-4">
            <div className="flex space-x-2">
              <Input
                placeholder="Enter data to visualize (e.g., 'earthquake,flood,fire')"
                value={inputValue}
                onChange={handleInputChange}
              />
              <Button onClick={handleVisualize} className="bg-gradient-to-r from-blue-500 to-purple-500">
                Visualize
              </Button>
            </div>

            {visualizationData.length > 0 && (
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-3">Custom Visualization</h3>
                <div className="h-[250px]">
                  <ChartContainer>
                    <BarChart
                      data={visualizationData}
                      index="name"
                      categories={["count"]}
                      colors={["hsl(var(--chart-purple))"]}
                      valueFormatter={(value) => `${value} units`}
                    />
                  </ChartContainer>
                </div>
              </div>
            )}

            <div className="bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">How to Use Custom Visualization</h3>
              <p className="text-sm text-muted-foreground">
                Enter comma-separated values or keywords in the input field above to generate a custom visualization.
                For example, try entering "earthquake,flood,fire" or "critical,moderate,slight" to see different charts.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                In a real application, this feature would allow you to visualize specific disaster data based on your
                criteria, such as location, time period, or disaster types.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
