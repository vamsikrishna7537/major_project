"use client"

import * as React from "react"

// Simple container component for charts
export const ChartContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="w-full h-full">{children}</div>
}

// Tooltip component (removed to simplify)
export const ChartTooltip: React.FC = () => null

// Update the BarChart component to improve alignment and display
export const BarChart: React.FC<{
  data: any[]
  index: string
  categories: string[]
  colors: string[]
  valueFormatter?: (value: number) => string
  className?: string
  showLegend?: boolean
}> = ({
  data,
  index,
  categories,
  colors,
  valueFormatter = (value) => `${value}`,
  className = "",
  showLegend = true,
}) => {
  // Find the maximum value for scaling
  const maxValue = React.useMemo(() => {
    let max = 0
    if (data && categories) {
      data.forEach((item) => {
        categories.forEach((category) => {
          if (item[category] > max) max = item[category]
        })
      })
    }
    return max === 0 ? 100 : max * 1.1 // Add 10% padding to the top
  }, [data, categories])

  return (
    <div className={`w-full h-full flex flex-col ${className}`}>
      {showLegend && (
        <div className="flex flex-wrap gap-2 justify-center mb-2">
          {categories.map((category, i) => (
            <div key={category} className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: colors[i % colors.length] }} />
              <span className="text-xs capitalize">{category}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 flex items-end">
        <div className="w-10 h-full flex flex-col justify-between pr-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="text-xs text-muted-foreground">
              {valueFormatter((maxValue * (4 - i)) / 4)}
            </div>
          ))}
        </div>

        <div className="flex-1 h-full flex flex-col">
          <div className="flex-1 border-l border-t border-border grid grid-cols-1 grid-rows-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border-b border-border/30 relative">
                <div className="absolute w-full border-b border-dashed border-border/50 bottom-0" />
              </div>
            ))}
          </div>

          <div className="h-[calc(100%-20px)] flex items-end justify-around pt-4">
            {data.map((item, dataIndex) => (
              <div key={`${item[index]}-${dataIndex}`} className="flex flex-col items-center gap-1">
                <div className="flex items-end h-full gap-1">
                  {categories.map((category, catIndex) => (
                    <div
                      key={`${category}-${catIndex}`}
                      className="w-3 md:w-5 rounded-t transition-all duration-300 ease-in-out"
                      style={{
                        height: `${(item[category] / maxValue) * 100}%`,
                        backgroundColor: colors[catIndex % colors.length],
                        minHeight: item[category] > 0 ? "4px" : "0",
                      }}
                      title={`${category}: ${valueFormatter(item[category])}`}
                    />
                  ))}
                </div>
                <span className="text-xs mt-1 whitespace-nowrap overflow-hidden text-ellipsis max-w-[50px] text-center">
                  {item[index]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Update the LineChart component to improve formatting
export const LineChart: React.FC<{
  data: any[]
  index: string
  categories: string[]
  colors: string[]
  valueFormatter?: (value: number, category?: string) => string
  className?: string
  showLegend?: boolean
  showArea?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showAnimation?: boolean
}> = ({
  data,
  index,
  categories,
  colors,
  valueFormatter = (value) => `${value}`,
  className = "",
  showLegend = true,
  showArea = false,
  showXAxis = true,
  showYAxis = true,
}) => {
  // Find the maximum value for scaling
  const maxValue = React.useMemo(() => {
    let max = 0
    if (data && categories) {
      data.forEach((item) => {
        categories.forEach((category) => {
          if (item[category] > max) max = item[category]
        })
      })
    }
    return max === 0 ? 100 : max * 1.1 // Add 10% padding to the top
  }, [data, categories])

  // Create SVG paths for each category
  const createPath = React.useCallback(
    (category: string, areaPath = false) => {
      if (!data || data.length === 0) return ""

      let path = ""
      data.forEach((item, i) => {
        const x = (i / (data.length - 1)) * 100
        const y = 100 - (item[category] / maxValue) * 100

        if (i === 0) {
          path += `M ${x} ${y} `
        } else {
          path += `L ${x} ${y} `
        }
      })

      if (areaPath) {
        // Complete the path to create an area
        const lastX = 100
        path += `L ${lastX} 100 L 0 100 Z`
      }

      return path
    },
    [data, maxValue],
  )

  return (
    <div className={`w-full h-full flex flex-col ${className}`}>
      {showLegend && (
        <div className="flex flex-wrap gap-4 justify-center mb-4">
          {categories.map((category, i) => (
            <div key={category} className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: colors[i % colors.length] }} />
              <span className="text-xs capitalize">{category}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 flex">
        {showYAxis && (
          <div className="w-14 h-full flex flex-col justify-between pr-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="text-xs text-muted-foreground">
                {valueFormatter((maxValue * (4 - i)) / 4, "y-axis")}
              </div>
            ))}
          </div>
        )}

        <div className="flex-1 h-full flex flex-col">
          <div className="flex-1 relative">
            {/* Grid lines */}
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute w-full border-b border-dashed border-border/30"
                style={{ bottom: `${i * 25}%` }}
              />
            ))}

            {/* SVG for lines */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
              {categories.map((category, i) => (
                <React.Fragment key={category}>
                  {showArea && (
                    <path d={createPath(category, true)} fill={`${colors[i % colors.length]}20`} stroke="none" />
                  )}
                  <path
                    d={createPath(category)}
                    fill="none"
                    stroke={colors[i % colors.length]}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {data &&
                    data.map((item, dataIndex) => (
                      <circle
                        key={`${category}-${dataIndex}`}
                        cx={`${(dataIndex / (data.length - 1)) * 100}`}
                        cy={`${100 - (item[category] / maxValue) * 100}`}
                        r="2"
                        fill={colors[i % colors.length]}
                        stroke="var(--background)"
                        strokeWidth="1"
                      />
                    ))}
                </React.Fragment>
              ))}
            </svg>
          </div>

          {showXAxis && data && (
            <div className="h-6 flex justify-between px-2">
              {data.map((item, i) => (
                <span
                  key={i}
                  className="text-xs text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis max-w-[60px] text-center"
                >
                  {item[index]}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Update the PieChart component to improve formatting
export const PieChart: React.FC<{
  data: any[]
  index: string
  category: string
  colors: string[]
  valueFormatter?: (value: number) => string
  className?: string
}> = ({ data, index, category, colors, valueFormatter = (value) => `${value}`, className = "" }) => {
  // Calculate total for percentages
  const total = React.useMemo(() => {
    let sum = 0
    if (data && category) {
      sum = data.reduce((s, item) => s + item[category], 0)
    }
    return sum || 1
  }, [data, category])

  // Calculate the segments
  const segments = React.useMemo(() => {
    if (!data || !category) return []

    let currentAngle = 0
    return data.map((item, i) => {
      const value = item[category]
      const percentage = (value / total) * 100

      const angle = (percentage / 100) * 360
      const startAngle = currentAngle
      const endAngle = currentAngle + angle
      currentAngle = endAngle

      return {
        name: item[index],
        value,
        percentage,
        startAngle,
        endAngle,
        color: colors[i % colors.length],
      }
    })
  }, [data, index, category, total, colors])

  // Function to create SVG arc path
  const createArc = React.useCallback((startAngle: number, endAngle: number, radius: number) => {
    const startRad = (startAngle - 90) * (Math.PI / 180)
    const endRad = (endAngle - 90) * (Math.PI / 180)

    const x1 = 50 + radius * Math.cos(startRad)
    const y1 = 50 + radius * Math.sin(startRad)
    const x2 = 50 + radius * Math.cos(endRad)
    const y2 = 50 + radius * Math.sin(endRad)

    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1

    return `M 50 50 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`
  }, [])

  return (
    <div className={`w-full h-full flex ${className}`}>
      <div className="w-1/2 relative">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {segments.map((segment, i) => (
            <path
              key={i}
              d={createArc(segment.startAngle, segment.endAngle, 40)}
              fill={segment.color}
              stroke="var(--background)"
              strokeWidth="1"
              className="transition-all duration-300 hover:opacity-80"
            />
          ))}
        </svg>
      </div>

      <div className="w-1/2 flex flex-col justify-center gap-2 pl-2">
        {segments.map((segment, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: segment.color }} />
            <div className="flex flex-col">
              <span className="text-xs font-medium truncate max-w-[120px]">{segment.name}</span>
              <span className="text-xs text-muted-foreground">
                {valueFormatter(segment.value)} ({segment.percentage.toFixed(1)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
