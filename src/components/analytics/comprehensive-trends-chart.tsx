"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, ScatterPlot, Scatter, Cell } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Target, Calendar, BarChart3, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface TrendPoint {
  month: string
  year: number
  sales: number
  transactions: number
  avgTransaction: number
  newMembers: number
  displayMonth: string
  seasonality: number
  growth: number
  prediction?: boolean
  actual?: number
}

interface TrendAnalysis {
  overall: {
    trend: 'up' | 'down' | 'stable'
    growthRate: number
    volatility: number
    seasonalStrength: number
  }
  monthly: {
    strongest: string
    weakest: string
    mostVolatile: string
    mostStable: string
  }
  predictions: {
    nextMonth: number
    confidence: number
    trend: string
  }
}

export function ComprehensiveTrendsChart() {
  const [trendData, setTrendData] = useState<TrendPoint[]>([])
  const [analysis, setAnalysis] = useState<TrendAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [chartType, setChartType] = useState<'trends' | 'seasonality' | 'growth' | 'prediction'>('trends')

  useEffect(() => {
    fetchTrendData()
  }, [])

  const fetchTrendData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/sales-analysis-enhanced')
      const data = await response.json()
      
      if (data.success) {
        const processedTrends = processTrendData(data.analysis.monthlyTrends)
        const trendAnalysis = analyzeTrends(processedTrends)
        
        setTrendData(processedTrends)
        setAnalysis(trendAnalysis)
      } else {
        setError(data.error || 'Failed to fetch trend data')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching trend data:', err)
    } finally {
      setLoading(false)
    }
  }

  const processTrendData = (monthlyData: any[]): TrendPoint[] => {
    return monthlyData.map((month, index) => {
      const date = new Date(month.year, parseInt(month.month.split('-')[1]) - 1)
      const seasonality = Math.sin(2 * Math.PI * (parseInt(month.month.split('-')[1]) - 1) / 12)
      const growth = index > 0 ? ((month.totalSales - monthlyData[index - 1].totalSales) / monthlyData[index - 1].totalSales) * 100 : 0
      
      return {
        month: month.month,
        year: month.year,
        sales: month.totalSales,
        transactions: month.transactionCount,
        avgTransaction: month.averageTransactionValue,
        newMembers: Math.floor(month.transactionCount * 0.15), // Estimate new members
        displayMonth: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        seasonality,
        growth,
        prediction: false
      }
    }).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
  }

  const analyzeTrends = (data: TrendPoint[]): TrendAnalysis => {
    if (data.length === 0) {
      return {
        overall: { trend: 'stable', growthRate: 0, volatility: 0, seasonalStrength: 0 },
        monthly: { strongest: '', weakest: '', mostVolatile: '', mostStable: '' },
        predictions: { nextMonth: 0, confidence: 0, trend: 'stable' }
      }
    }

    // Calculate overall trend
    const firstHalf = data.slice(0, Math.floor(data.length / 2))
    const secondHalf = data.slice(Math.floor(data.length / 2))
    const firstAvg = firstHalf.reduce((sum, p) => sum + p.sales, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, p) => sum + p.sales, 0) / secondHalf.length
    const overallGrowth = ((secondAvg - firstAvg) / firstAvg) * 100

    // Calculate volatility
    const avgSales = data.reduce((sum, p) => sum + p.sales, 0) / data.length
    const variance = data.reduce((sum, p) => sum + Math.pow(p.sales - avgSales, 2), 0) / data.length
    const volatility = Math.sqrt(variance) / avgSales * 100

    // Find strongest/weakest months
    const salesByMonth = data.reduce((acc, point) => {
      const monthName = new Date(point.year, parseInt(point.month.split('-')[1]) - 1).toLocaleDateString('en-US', { month: 'long' })
      if (!acc[monthName]) acc[monthName] = []
      acc[monthName].push(point.sales)
      return acc
    }, {} as Record<string, number[]>)

    const monthlyAverages = Object.entries(salesByMonth).map(([month, sales]) => ({
      month,
      avg: sales.reduce((sum, s) => sum + s, 0) / sales.length,
      volatility: Math.sqrt(sales.reduce((sum, s) => sum + Math.pow(s - (sales.reduce((sum2, s2) => sum2 + s2, 0) / sales.length), 2), 0) / sales.length)
    }))

    monthlyAverages.sort((a, b) => b.avg - a.avg)
    const strongest = monthlyAverages[0]?.month || ''
    const weakest = monthlyAverages[monthlyAverages.length - 1]?.month || ''

    monthlyAverages.sort((a, b) => b.volatility - a.volatility)
    const mostVolatile = monthlyAverages[0]?.month || ''
    const mostStable = monthlyAverages[monthlyAverages.length - 1]?.month || ''

    // Simple prediction
    const recentTrend = data.slice(-3)
    const recentAvg = recentTrend.reduce((sum, p) => sum + p.sales, 0) / recentTrend.length
    const lastPoint = data[data.length - 1]
    const predictedSales = lastPoint.sales * (1 + (overallGrowth / 100) / 12)

    return {
      overall: {
        trend: overallGrowth > 2 ? 'up' : overallGrowth < -2 ? 'down' : 'stable',
        growthRate: overallGrowth,
        volatility,
        seasonalStrength: Math.abs(data.reduce((sum, p) => sum + p.seasonality, 0) / data.length) * 100
      },
      monthly: {
        strongest,
        weakest,
        mostVolatile,
        mostStable
      },
      predictions: {
        nextMonth: predictedSales,
        confidence: Math.max(0.6, 1 - (volatility / 100)),
        trend: overallGrowth > 0 ? 'increasing' : 'decreasing'
      }
    }
  }

  const formatCurrency = (value: number) => {
    return `PKR ${value.toLocaleString()}`
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />
      default: return <Activity className="h-4 w-4 text-blue-500" />
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-4 border rounded-lg shadow-lg">
          <p className="font-semibold">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index}>
              <p style={{ color: entry.color }}>
                {entry.name}: {entry.name.includes('Sales') || entry.name.includes('Transaction') 
                  ? entry.name.includes('Sales') ? formatCurrency(entry.value) : entry.value.toLocaleString()
                  : entry.value
                }
              </p>
            </div>
          ))}
          {data.growth !== undefined && (
            <p className={`text-sm ${data.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
              Growth: {data.growth > 0 ? '+' : ''}{data.growth.toFixed(1)}%
            </p>
          )}
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    if (!trendData.length) return null

    switch (chartType) {
      case 'trends':
        return (
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="sales" 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={{ fill: '#2563eb', strokeWidth: 2, r: 5 }}
              name="Monthly Sales"
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="transactions" 
              stroke="#16a34a" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: '#16a34a', strokeWidth: 2, r: 3 }}
              name="Transactions"
            />
          </LineChart>
        )

      case 'seasonality':
        return (
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="seasonalityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="seasonality" 
              stroke="#8b5cf6" 
              fillOpacity={1}
              fill="url(#seasonalityGradient)"
              strokeWidth={2}
              name="Seasonal Pattern"
            />
          </AreaChart>
        )

      case 'growth':
        return (
          <LineChart data={trendData.slice(1)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `${value}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="growth" 
              stroke="#f59e0b" 
              strokeWidth={3}
              dot={(props) => {
                const { payload } = props
                return (
                  <circle 
                    cx={props.cx} 
                    cy={props.cy} 
                    r={4} 
                    fill={payload.growth > 0 ? '#16a34a' : '#dc2626'}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )
              }}
              name="Month-over-Month Growth %"
            />
          </LineChart>
        )

      case 'prediction':
        const predictionData = [...trendData]
        if (analysis) {
          const lastMonth = trendData[trendData.length - 1]
          const nextMonth = new Date(lastMonth.year, parseInt(lastMonth.month.split('-')[1]), 1)
          predictionData.push({
            month: `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}`,
            year: nextMonth.getFullYear(),
            sales: analysis.predictions.nextMonth,
            transactions: 0,
            avgTransaction: 0,
            newMembers: 0,
            displayMonth: nextMonth.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            seasonality: 0,
            growth: 0,
            prediction: true
          })
        }
        
        return (
          <LineChart data={predictionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="sales" 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={(props) => {
                const { payload } = props
                return (
                  <circle 
                    cx={props.cx} 
                    cy={props.cy} 
                    r={payload.prediction ? 6 : 4} 
                    fill={payload.prediction ? '#f59e0b' : '#2563eb'}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )
              }}
              name="Sales Trend & Prediction"
            />
          </LineChart>
        )
    }
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Comprehensive Trends Analysis
          </CardTitle>
          <CardDescription>Advanced trend analysis and forecasting</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <BarChart3 className="h-5 w-5" />
            Trends Analysis - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchTrendData}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry Analysis
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Main Chart */}
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Comprehensive Trends Analysis
              </CardTitle>
              <CardDescription>
                Multi-dimensional analysis of sales patterns, seasonality, and growth trends
              </CardDescription>
            </div>
            <select 
              value={chartType} 
              onChange={(e) => setChartType(e.target.value as any)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="trends">Sales Trends</option>
              <option value="seasonality">Seasonality</option>
              <option value="growth">Growth Rate</option>
              <option value="prediction">Prediction</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Trend Analysis Summary */}
      {analysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getTrendIcon(analysis.overall.trend)}
                Overall Trend Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Growth Rate:</span>
                <Badge variant={analysis.overall.growthRate > 0 ? 'default' : 'destructive'}>
                  {analysis.overall.growthRate > 0 ? '+' : ''}{analysis.overall.growthRate.toFixed(1)}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Volatility:</span>
                <Badge variant={analysis.overall.volatility < 20 ? 'default' : 'secondary'}>
                  {analysis.overall.volatility.toFixed(1)}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Seasonal Strength:</span>
                <Badge variant="outline">
                  {analysis.overall.seasonalStrength.toFixed(1)}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Trend:</span>
                <Badge variant={analysis.overall.trend === 'up' ? 'default' : analysis.overall.trend === 'down' ? 'destructive' : 'secondary'}>
                  {analysis.overall.trend.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Monthly Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Strongest Month:</span>
                <Badge variant="default">{analysis.monthly.strongest}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Weakest Month:</span>
                <Badge variant="secondary">{analysis.monthly.weakest}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Most Volatile:</span>
                <Badge variant="destructive">{analysis.monthly.mostVolatile}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Most Stable:</span>
                <Badge variant="outline">{analysis.monthly.mostStable}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Predictions */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Next Month Prediction
            </CardTitle>
            <CardDescription>
              Based on historical trends and patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">Predicted Sales</h4>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(analysis.predictions.nextMonth)}
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">Confidence</h4>
                <p className="text-2xl font-bold text-green-600">
                  {(analysis.predictions.confidence * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">Trend Direction</h4>
                <p className="text-2xl font-bold text-purple-600 capitalize">
                  {analysis.predictions.trend}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
