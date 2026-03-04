"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts'
import { TrendingUp, Calendar, DollarSign, Target, CheckCircle, AlertCircle, BarChart3, Activity, Zap, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface FastAnalysisData {
  trainingPeriod: {
    description: string
    dataPoints: number
    totalSales: number
    avgMonthlySales: number
  }
  prediction: {
    targetMonth: string
    predictedSales: number
    formattedPrediction: string
    confidence: number
    model: string
  }
  actualResults: {
    actualSales: number
    formattedActual: string
    transactionCount: number
    avgTransactionValue: number
    newMemberCount: number
  } | null
  comparison: {
    predictionAccuracy?: number
    absoluteError?: number
    percentageError?: number
    goalAchieved?: boolean
  }
  monthlyTrends: any[]
  processingTime: string
  analysisType: string
  fromCache?: boolean
}

export function FastSalesDashboard() {
  const [analysisData, setAnalysisData] = useState<FastAnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingTime, setLoadingTime] = useState(0)
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('area')

  useEffect(() => {
    fetchFastAnalysis()
  }, [])

  const fetchFastAnalysis = async () => {
    try {
      setLoading(true)
      setError(null)
      const startTime = Date.now()
      
      // Start timer
      const timer = setInterval(() => {
        setLoadingTime(Math.round((Date.now() - startTime) / 100) / 10)
      }, 100)
      
      const response = await fetch('/api/fast-sales-analysis')
      const data = await response.json()
      
      clearInterval(timer)
      
      if (data.success) {
        setAnalysisData(data)
        setLoadingTime(Math.round((Date.now() - startTime) / 100) / 10)
      } else {
        setError(data.error || 'Failed to fetch fast analysis data')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching fast analysis:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return `PKR ${value.toLocaleString()}`
  }

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 90) return 'text-green-600'
    if (accuracy >= 80) return 'text-yellow-600'
    return 'text-red-600'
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
                {entry.name}: {entry.name.includes('Sales') ? formatCurrency(entry.value) : entry.value.toLocaleString()}
              </p>
            </div>
          ))}
          {data.newMembers && (
            <p className="text-blue-600">New Members: {data.newMembers}</p>
          )}
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    if (!analysisData) return null
    
    const chartData = analysisData.monthlyTrends.map(trend => ({
      ...trend,
      displayMonth: new Date(trend.year, parseInt(trend.month.split('-')[1]) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      salesInK: Math.round(trend.sales / 1000)
    }))

    switch (chartType) {
      case 'line':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="salesInK" 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={{ fill: '#2563eb', strokeWidth: 2, r: 5 }}
              name="Monthly Sales (K)"
            />
          </LineChart>
        )
      
      case 'area':
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="salesInK" 
              stroke="#2563eb" 
              fillOpacity={1}
              fill="url(#salesGradient)"
              strokeWidth={3}
              name="Monthly Sales (K)"
            />
          </AreaChart>
        )
      
      case 'bar':
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              dataKey="salesInK" 
              fill="#2563eb"
              radius={[4, 4, 0, 0]}
              name="Monthly Sales (K)"
            />
          </BarChart>
        )
    }
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Fast Sales Dashboard
          </CardTitle>
          <CardDescription>Lightning-fast analytics with intelligent caching</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-gray-600">Loading: {loadingTime}s</span>
            </div>
            <p className="text-sm text-gray-500">Optimized for speed...</p>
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
            <AlertCircle className="h-5 w-5" />
            Fast Sales Dashboard - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchFastAnalysis}>
              Retry Analysis
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysisData) return null

  return (
    <div className="space-y-6">
      {/* Performance Header */}
      <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-green-600" />
                Fast Sales Dashboard
              </CardTitle>
              <CardDescription>
                ⚡ Lightning Speed | 📊 {analysisData.processingTime} | 🎯 {analysisData.analysisType}
                {analysisData.fromCache && ' | 🔥 Cached'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={analysisData.fromCache ? 'default' : 'secondary'} className="flex items-center gap-1">
                {analysisData.fromCache ? <Zap className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {analysisData.fromCache ? 'Cached' : `${loadingTime}s`}
              </Badge>
              <select 
                value={chartType} 
                onChange={(e) => setChartType(e.target.value as any)}
                className="px-3 py-1 border rounded text-sm"
              >
                <option value="area">Area Chart</option>
                <option value="line">Line Chart</option>
                <option value="bar">Bar Chart</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-600" />
                <span className="font-semibold text-gray-700">Prediction</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">
                {analysisData.prediction.formattedPrediction}
              </p>
              <p className="text-xs text-blue-700">
                Confidence: {(analysisData.prediction.confidence * 100).toFixed(1)}%
              </p>
            </div>
            
            {analysisData.actualResults && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-semibold text-gray-700">Actual Dec 2024</span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {analysisData.actualResults.formattedActual}
                </p>
                <p className="text-xs text-green-700">
                  {analysisData.actualResults.transactionCount} transactions
                </p>
              </div>
            )}
            
            {analysisData.comparison.predictionAccuracy && (
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-purple-600" />
                  <span className="font-semibold text-gray-700">Accuracy</span>
                </div>
                <p className={`text-2xl font-bold ${getAccuracyColor(analysisData.comparison.predictionAccuracy)}`}>
                  {analysisData.comparison.predictionAccuracy.toFixed(1)}%
                </p>
                <p className="text-xs text-purple-700">
                  Error: {analysisData.comparison.percentageError?.toFixed(1)}%
                </p>
              </div>
            )}
            
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-orange-600" />
                <span className="font-semibold text-gray-700">Training Data</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">
                {analysisData.trainingPeriod.dataPoints}
              </p>
              <p className="text-xs text-orange-700">
                Monthly records
              </p>
            </div>
          </div>

          {/* Goal Achievement Status */}
          {analysisData.actualResults && (
            <div className={`p-4 rounded-lg border-2 mt-4 ${analysisData.comparison.goalAchieved 
              ? 'bg-green-50 border-green-200' 
              : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="flex items-center gap-2">
                {analysisData.comparison.goalAchieved 
                  ? <CheckCircle className="h-5 w-5 text-green-600" />
                  : <AlertCircle className="h-5 w-5 text-yellow-600" />
                }
                <h3 className={`font-semibold ${analysisData.comparison.goalAchieved 
                  ? 'text-green-800' 
                  : 'text-yellow-800'}`}>
                  Goal Status: {analysisData.comparison.goalAchieved ? 'ACHIEVED' : 'NOT MET'}
                </h3>
              </div>
              <p className={`mt-2 ${analysisData.comparison.goalAchieved 
                ? 'text-green-700' 
                : 'text-yellow-700'}`}>
                {analysisData.comparison.goalAchieved 
                  ? '✅ Predicted sales are conservatively below actual sales'
                  : '⚠️ Predicted sales exceed actual sales'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Chart */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Fast Sales Trends Analysis</CardTitle>
          <CardDescription>
            Optimized visualization of {analysisData.trainingPeriod.description} data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
          <CardDescription>
            Fast analytics powered by intelligent caching and optimized processing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Processing Speed</h4>
              <p className="text-2xl font-bold text-blue-600">
                {loadingTime}s
              </p>
              <p className="text-sm text-gray-600">{analysisData.fromCache ? 'From cache' : 'Fresh computation'}</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Data Coverage</h4>
              <p className="text-2xl font-bold text-green-600">
                {analysisData.trainingPeriod.dataPoints}
              </p>
              <p className="text-sm text-gray-600">Months analyzed</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Average Monthly Sales</h4>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(analysisData.trainingPeriod.avgMonthlySales)}
              </p>
              <p className="text-sm text-gray-600">Historical average</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
