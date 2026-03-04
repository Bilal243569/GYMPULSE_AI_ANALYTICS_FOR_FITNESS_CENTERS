"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts'
import { TrendingUp, Calendar, DollarSign, Target, CheckCircle, AlertCircle, BarChart3, Activity } from 'lucide-react'

interface MonthlyData {
  month: string
  monthName: string
  year: number
  totalSales: number
  formattedSales: string
  transactionCount: number
  averageTransactionValue: number
  formattedAvgTransaction: string
}

interface PredictionData {
  targetMonth: string
  predictedSales: number
  formattedPredictedSales: string
  confidence: number
  model: string
  metrics: {
    rmse: number
    mae: number
    r2: number
  }
}

interface ComparisonData {
  available: boolean
  predictionAccuracy?: number
  absoluteError?: number
  formattedAbsoluteError?: string
  percentageError?: number
  accuracyLevel?: string
  summary?: string
  message?: string
}

interface SalesAnalysisData {
  actualSalesData: {
    period: string
    months: MonthlyData[]
    totalSales: number
    totalTransactions: number
  }
  prediction: PredictionData
  actualJanuary2025: MonthlyData | null
  comparison: ComparisonData
  chartData: {
    historical: Array<{
      month: string
      value: number
      type: string
      formatted: string
    }>
    prediction: {
      month: string
      value: number
      type: string
      formatted: string
      confidence: number
    }
    actualJanuary: {
      month: string
      value: number
      type: string
      formatted: string
    } | null
  }
}

export function SalesAnalysisDashboard() {
  const [analysisData, setAnalysisData] = useState<SalesAnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalysisData()
  }, [])

  const fetchAnalysisData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/sales-analysis')
      const data = await response.json()
      
      if (data.success) {
        setAnalysisData(data)
      } else {
        setError(data.error || 'Failed to fetch sales analysis')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching sales analysis:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return `PKR ${value.toLocaleString()}`
  }

  const prepareChartData = () => {
    if (!analysisData) return []
    
    const chartData = [
      ...analysisData.chartData.historical.map(item => ({
        name: item.month.split(' ')[0], // Just month name
        actual: item.value,
        predicted: null,
        type: 'historical'
      })),
      {
        name: 'Jan 2025',
        actual: analysisData.chartData.actualJanuary?.value || null,
        predicted: analysisData.chartData.prediction.value,
        type: 'prediction'
      }
    ]
    
    return chartData
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey === 'actual' ? 'Actual' : 'Predicted'}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Sales Analysis Dashboard
          </CardTitle>
          <CardDescription>Comprehensive sales analysis with prediction comparison</CardDescription>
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
            <AlertCircle className="h-5 w-5" />
            Sales Analysis Dashboard - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchAnalysisData}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysisData) return null

  const chartData = prepareChartData()

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Sales Analysis Dashboard
          </CardTitle>
          <CardDescription>
            Comprehensive analysis of 6-month historical data, XGBoost prediction, and actual results comparison
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">6-Month Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(analysisData.actualSalesData.totalSales)}
            </div>
            <p className="text-xs text-blue-700">{analysisData.actualSalesData.period}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predicted Jan 2025</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {analysisData.prediction.formattedPredictedSales}
            </div>
            <p className="text-xs text-green-700">
              {(analysisData.prediction.confidence * 100).toFixed(1)}% confidence
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Actual Jan 2025</CardTitle>
            <CheckCircle className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            {analysisData.actualJanuary2025 ? (
              <>
                <div className="text-2xl font-bold text-purple-600">
                  {analysisData.actualJanuary2025.formattedSales}
                </div>
                <p className="text-xs text-purple-700">
                  {analysisData.actualJanuary2025.transactionCount} transactions
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-400">N/A</div>
                <p className="text-xs text-gray-500">Data not available</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prediction Accuracy</CardTitle>
            <Activity className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {analysisData.comparison.available ? (
              <>
                <div className="text-2xl font-bold text-orange-600">
                  {analysisData.comparison.predictionAccuracy?.toFixed(1)}%
                </div>
                <p className="text-xs text-orange-700">
                  {analysisData.comparison.accuracyLevel}
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-400">N/A</div>
                <p className="text-xs text-gray-500">Pending actual data</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Sales Comparison Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Sales Comparison: Historical vs Predicted vs Actual
          </CardTitle>
          <CardDescription>
            6-month actual sales (July-Dec 2024) compared with January 2025 prediction and actual results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar 
                  dataKey="actual" 
                  fill="#3b82f6" 
                  name="Actual Sales"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="predicted" 
                  fill="#10b981" 
                  name="Predicted Sales"
                  radius={[4, 4, 0, 0]}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Monthly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            6-Month Sales Breakdown (July - December 2024)
          </CardTitle>
          <CardDescription>Detailed monthly sales data used for training the XGBoost model</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysisData.actualSalesData.months.map((month, index) => (
              <div key={month.month} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">{month.monthName}</h4>
                  <Badge variant="outline">{month.transactionCount} txns</Badge>
                </div>
                <p className="text-2xl font-bold text-blue-600">{month.formattedSales}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Avg: {month.formattedAvgTransaction}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Model Performance & Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              XGBoost Model Performance
            </CardTitle>
            <CardDescription>Training metrics and model evaluation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">R² Score</p>
                  <p className="text-xl font-bold text-green-600">
                    {analysisData.prediction.metrics.r2.toFixed(3)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">RMSE</p>
                  <p className="text-xl font-bold text-orange-600">
                    {(analysisData.prediction.metrics.rmse / 1000).toFixed(0)}K
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">MAE</p>
                  <p className="text-xl font-bold text-purple-600">
                    {(analysisData.prediction.metrics.mae / 1000).toFixed(0)}K
                  </p>
                </div>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Model:</strong> {analysisData.prediction.model}<br />
                  <strong>Training Period:</strong> {analysisData.actualSalesData.period}<br />
                  <strong>Confidence:</strong> {(analysisData.prediction.confidence * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Prediction vs Reality
            </CardTitle>
            <CardDescription>How accurate was our January 2025 prediction?</CardDescription>
          </CardHeader>
          <CardContent>
            {analysisData.comparison.available ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Predicted</p>
                    <p className="text-xl font-bold text-green-600">
                      {analysisData.prediction.formattedPredictedSales}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Actual</p>
                    <p className="text-xl font-bold text-blue-600">
                      {analysisData.actualJanuary2025?.formattedSales}
                    </p>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Accuracy</span>
                    <Badge 
                      variant={
                        (analysisData.comparison.predictionAccuracy || 0) >= 90 ? 'default' : 
                        (analysisData.comparison.predictionAccuracy || 0) >= 80 ? 'secondary' : 'destructive'
                      }
                    >
                      {analysisData.comparison.predictionAccuracy?.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Error</span>
                    <span className="text-sm">{analysisData.comparison.formattedAbsoluteError}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Level</span>
                    <span className="text-sm font-medium text-blue-600">
                      {analysisData.comparison.accuracyLevel}
                    </span>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">{analysisData.comparison.summary}</p>
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">January 2025 Actual Data Not Available</p>
                <p className="text-sm text-gray-500">
                  Comparison will be available once January 2025 sales data is added to the dataset
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
