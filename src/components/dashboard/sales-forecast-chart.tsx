"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useState, useEffect } from 'react'
import { settingsManager, useSettings } from '@/lib/settings'

interface ForecastPoint {
  date: string
  predicted: number
  confidence?: number
}

interface SalesForecastChartProps {
  title?: string
  description?: string
}

export function SalesForecastChart({ 
  title, 
  description = "Predicted sales for multiple time horizons" 
}: SalesForecastChartProps) {
  const { settings } = useSettings()
  const [forecastData, setForecastData] = useState<Record<string, ForecastPoint[]>>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('30')
  
  // Dynamic title based on active tab
  const dynamicTitle = title || `Sales Forecast (${activeTab}d)`

  const horizons = [
    { value: '7', label: '7 Days' },
    { value: '14', label: '14 Days' },
    { value: '30', label: '30 Days' },
    { value: '60', label: '60 Days' },
    { value: '90', label: '90 Days' }
  ]

  useEffect(() => {
    const fetchForecasts = async (specificHorizon?: string) => {
      setLoading(true)
      const forecasts: Record<string, ForecastPoint[]> = {}
      
      // Get current prediction interval from settings
      const currentSettings = settingsManager.getSettings()
      const defaultHorizon = currentSettings.predictionInterval.toString()
      
      // Set active tab to match settings if available (only on initial load)
      if (!specificHorizon && horizons.find(h => h.value === defaultHorizon)) {
        setActiveTab(defaultHorizon)
      }
      
      // Use specific horizon if provided, otherwise use settings interval as the primary forecast
      const primaryHorizon = specificHorizon || (horizons.find(h => h.value === defaultHorizon) ? defaultHorizon : activeTab)
      
      try {
        const response = await fetch(`/api/forecasts?horizon=${primaryHorizon}`)
        const result = await response.json()
        if (result.success) {
          forecasts[primaryHorizon] = result.data.forecast
          console.log(`Fetched ${primaryHorizon}-day forecast with ${result.data.forecast.length} data points`)
        }
      } catch (error) {
        console.error(`Error fetching ${primaryHorizon}-day forecast:`, error)
      }
      
      setForecastData(prev => ({ ...prev, ...forecasts }))
      setLoading(false)
      
      // If this is initial load, fetch other forecasts in background
      if (!specificHorizon) {
        horizons.forEach(async (horizon) => {
          if (horizon.value !== primaryHorizon) {
            try {
              const response = await fetch(`/api/forecasts?horizon=${horizon.value}`)
              const result = await response.json()
              if (result.success) {
                console.log(`Background fetched ${horizon.value}-day forecast with ${result.data.forecast.length} data points`)
                setForecastData(prev => ({
                  ...prev,
                  [horizon.value]: result.data.forecast
                }))
              }
            } catch (error) {
              console.error(`Error fetching ${horizon.value}-day forecast:`, error)
            }
          }
        })
      }
    }

    fetchForecasts()
    
    // Listen for settings changes
    const unsubscribe = settingsManager.subscribe((newSettings) => {
      // Refetch forecasts when prediction interval changes
      fetchForecasts()
    })
    
    return unsubscribe
  }, [])

  const handleTabChange = async (newTab: string) => {
    setActiveTab(newTab)
    
    // If we don't have data for this tab, fetch it
    if (!forecastData[newTab]) {
      try {
        console.log(`Fetching missing data for ${newTab}-day forecast`)
        const response = await fetch(`/api/forecasts?horizon=${newTab}`)
        const result = await response.json()
        if (result.success) {
          console.log(`Fetched ${newTab}-day forecast with ${result.data.forecast.length} data points`)
          setForecastData(prev => ({
            ...prev,
            [newTab]: result.data.forecast
          }))
        }
      } catch (error) {
        console.error(`Error fetching ${newTab}-day forecast:`, error)
      }
    }
  }

  const formatChartData = (data: ForecastPoint[]) => {
    return data.map((point, index) => ({
      day: index + 1,
      date: new Date(point.date).toLocaleDateString(),
      predicted: Math.round(point.predicted),
      confidence: point.confidence || 0.85
    }))
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `PKR ${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `PKR ${(value / 1000).toFixed(0)}K`
    }
    return `PKR ${value.toLocaleString()}`
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{dynamicTitle}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center">
            <div className="text-muted-foreground">Loading forecast data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{dynamicTitle}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid grid-cols-5 w-full">
            {horizons.map(horizon => (
              <TabsTrigger key={horizon.value} value={horizon.value}>
                {horizon.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {horizons.map(horizon => (
            <TabsContent key={horizon.value} value={horizon.value}>
              {!forecastData[horizon.value] ? (
                <div className="h-80 flex items-center justify-center">
                  <div className="text-muted-foreground">Loading {horizon.label} forecast...</div>
                </div>
              ) : (
                <>
                  <div className="mb-2 text-sm text-muted-foreground">
                    Showing {forecastData[horizon.value].length} days of forecast data
                  </div>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={formatChartData(forecastData[horizon.value])}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="day" 
                          className="text-xs fill-muted-foreground"
                          tick={{ fontSize: 12 }}
                          domain={[1, parseInt(horizon.value)]}
                        />
                        <YAxis 
                          className="text-xs fill-muted-foreground"
                          tick={{ fontSize: 12 }}
                          tickFormatter={formatCurrency}
                        />
                        <Tooltip 
                          labelFormatter={(value) => `Day ${value} of ${horizon.value}`}
                          formatter={(value: number, name: string) => [
                            formatCurrency(value), 
                            name === 'predicted' ? 'Predicted Sales' : name
                          ]}
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px'
                          }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="predicted" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                          name="Predicted Sales"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Days Forecasted</div>
                      <div className="font-semibold">{forecastData[horizon.value].length}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Total Predicted</div>
                      <div className="font-semibold">
                        {formatCurrency(forecastData[horizon.value].reduce((sum, p) => sum + p.predicted, 0))}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Daily Average</div>
                      <div className="font-semibold">
                        {formatCurrency(
                          forecastData[horizon.value].reduce((sum, p) => sum + p.predicted, 0) / 
                          forecastData[horizon.value].length
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Confidence</div>
                      <div className="font-semibold">
                        {Math.round((forecastData[horizon.value][0]?.confidence || 0.85) * 100)}%
                      </div>
                    </div>
                  </div>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default SalesForecastChart
