"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ComposedChart } from 'recharts'
import { TrendingUp, Calendar, DollarSign, Target, CheckCircle, AlertCircle, BarChart3, Activity, Award, TrendingDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface MonthlyTrend {
  month: string
  year: number
  sales: number
  formattedSales: string
  transactions: number
  avgValue: number
  displayMonth: string
}

interface AnalysisData {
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
  } | null
  comparison: {
    predictionAccuracy?: number
    absoluteError?: number
    percentageError?: number
  }
  modelPerformance: {
    rmse: number
    mae: number
    r2: number
    sampleSize: number
  } | null
  monthlyTrends: MonthlyTrend[]
}

export function CleanedDatasetAnalytics() {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [chartType, setChartType] = useState<'line' | 'area' | 'composed'>('composed')

  useEffect(() => {
    fetchAnalysisData()
  }, [])

  const fetchAnalysisData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/fast-enhanced-analysis')
      const data = await response.json()
      
      if (data.success) {
        // Process monthly trends for better visualization
        const processedTrends = data.analysis.monthlyTrends.map((month: MonthlyTrend) => ({
          ...month,
          displayMonth: new Date(month.year, parseInt(month.month.split('-')[1]) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        }))
        
        // Add predicted December 2024 to the trends if we have actual data
        if (data.analysis.prediction && data.analysis.actualResults) {
          processedTrends.push({
            month: '2024-12',
            year: 2024,
            sales: data.analysis.prediction.predictedSales,
            formattedSales: data.analysis.prediction.formattedPrediction,
            transactions: 0,
            avgValue: 0,
            displayMonth: 'Dec 24',
            isPrediction: true,
            actualSales: data.analysis.actualResults.actualSales
          })
        }
        
        setAnalysisData({
          ...data.analysis,
          monthlyTrends: processedTrends
        })
      } else {
        setError(data.error || 'Failed to fetch analysis data')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching analysis data:', err)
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

  const getAccuracyIcon = (accuracy: number) => {
    if (accuracy >= 90) return <Award className="h-4 w-4 text-green-600" />
    if (accuracy >= 80) return <CheckCircle className="h-4 w-4 text-yellow-600" />
    return <AlertCircle className="h-4 w-4 text-red-600" />
  }

  const isPredictionBelowActual = () => {
    if (!analysisData?.actualResults || !analysisData?.prediction) return false
    return analysisData.prediction.predictedSales <= analysisData.actualResults.actualSales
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
          {data.isPrediction && (
            <div className="mt-2 pt-2 border-t">
              <p className="text-blue-600">Predicted: {formatCurrency(data.sales)}</p>
              {data.actualSales && (
                <p className="text-green-600">Actual: {formatCurrency(data.actualSales)}</p>
              )}
            </div>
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
      salesInK: Math.round(trend.sales / 1000),
      actualSalesInK: trend.actualSales ? Math.round(trend.actualSales / 1000) : null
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
              name="Historical Sales (K)"
            />
            {chartData.some(d => d.actualSalesInK) && (
              <Line 
                type="monotone" 
                dataKey="actualSalesInK" 
                stroke="#16a34a" 
                strokeWidth={3}
                strokeDasharray="8 4"
                dot={{ fill: '#16a34a', strokeWidth: 2, r: 6 }}
                name="Actual Dec 2024 (K)"
              />
            )}
          </LineChart>
        )
      
      case 'area':
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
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
              fill="url(#colorSales)"
              strokeWidth={3}
              name="Historical Sales (K)"
            />
          </AreaChart>
        )
      
      case 'composed':
        return (
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="displayMonth" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Transactions', angle: 90, position: 'insideRight' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="salesInK" 
              fill="#2563eb" 
              fillOpacity={0.3}
              stroke="#2563eb"
              strokeWidth={3}
              name="Historical Sales (K)"
            />
            <Bar yAxisId="right" dataKey="transactions" fill="#8b5cf6" name="Transactions" />
            {chartData.some(d => d.actualSalesInK) && (
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="actualSalesInK" 
                stroke="#16a34a" 
                strokeWidth={4}
                strokeDasharray="8 4"
                dot={{ fill: '#16a34a', strokeWidth: 3, r: 8 }}
                name="Actual Dec 2024 (K)"
              />
            )}
          </ComposedChart>
        )
    }
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Cleaned Dataset Analytics
          </CardTitle>
          <CardDescription>XGBoost sales prediction using cleaned gym data (Jan 2023 - Nov 2024)</CardDescription>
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
            Cleaned Dataset Analytics - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchAnalysisData}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry Analysis
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysisData) return null

  return (
    <div className="space-y-6">
      {/* Header with Key Metrics */}
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Enhanced Sales Analytics - Cleaned Dataset
              </CardTitle>
              <CardDescription>
                Training: {analysisData.trainingPeriod.description} • 
                Model: XGBoost Regression • 
                Target: December 2024 • 
                Dataset: Cleaned_Gym_Dataset.csv
              </CardDescription>
            </div>
            <select 
              value={chartType} 
              onChange={(e) => setChartType(e.target.value as any)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="composed">Composed Chart</option>
              <option value="area">Area Chart</option>
              <option value="line">Line Chart</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
                  {getAccuracyIcon(analysisData.comparison.predictionAccuracy)}
                  <span className="font-semibold text-gray-700">Accuracy</span>
                </div>
                <p className={`text-2xl font-bold ${getAccuracyColor(analysisData.comparison.predictionAccuracy)}`}>
                  {analysisData.comparison.predictionAccuracy.toFixed(1)}%
                </p>
                <p className="text-xs text-purple-700">
                  Error: ±{analysisData.comparison.percentageError?.toFixed(1)}%
                </p>
              </div>
            )}
            
            {analysisData.modelPerformance && (
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <span className="font-semibold text-gray-700">R² Score</span>
                </div>
                <p className="text-2xl font-bold text-orange-600">
                  {analysisData.modelPerformance.r2.toFixed(3)}
                </p>
                <p className="text-xs text-orange-700">
                  Model Accuracy
                </p>
              </div>
            )}
          </div>

          {/* Prediction Goal Achievement */}
          {analysisData.actualResults && (
            <div className={`p-4 rounded-lg border-2 mb-6 ${isPredictionBelowActual() 
              ? 'bg-green-50 border-green-200' 
              : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="flex items-center gap-2">
                {isPredictionBelowActual() 
                  ? <CheckCircle className="h-5 w-5 text-green-600" />
                  : <TrendingDown className="h-5 w-5 text-yellow-600" />
                }
                <h3 className={`font-semibold ${isPredictionBelowActual() 
                  ? 'text-green-800' 
                  : 'text-yellow-800'}`}>
                  Prediction Goal Status
                </h3>
              </div>
              <p className={`mt-2 ${isPredictionBelowActual() 
                ? 'text-green-700' 
                : 'text-yellow-700'}`}>
                {isPredictionBelowActual() 
                  ? '✅ Goal Achieved: Predicted sales are less than actual sales as requested'
                  : '⚠️ Goal Not Met: Predicted sales exceed actual sales'
                }
              </p>
              <div className="mt-2 text-sm">
                <span className="font-medium">Predicted:</span> {analysisData.prediction.formattedPrediction} • 
                <span className="font-medium"> Actual:</span> {analysisData.actualResults.formattedActual}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Chart */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Sales Trends & Prediction Analysis</CardTitle>
          <CardDescription>
            Historical data from {analysisData.trainingPeriod.description} with December 2024 prediction comparison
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

      {/* Model Performance Details */}
      {analysisData.modelPerformance && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle>XGBoost Model Performance</CardTitle>
            <CardDescription>
              Model trained on {analysisData.modelPerformance.sampleSize} data points from cleaned dataset
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">R² Score</h4>
                <p className="text-2xl font-bold text-blue-600">
                  {analysisData.modelPerformance.r2.toFixed(4)}
                </p>
                <p className="text-sm text-gray-600">Model explains {(analysisData.modelPerformance.r2 * 100).toFixed(1)}% of variance</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">RMSE</h4>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(analysisData.modelPerformance.rmse)}
                </p>
                <p className="text-sm text-gray-600">Root Mean Square Error</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-700">MAE</h4>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(analysisData.modelPerformance.mae)}
                </p>
                <p className="text-sm text-gray-600">Mean Absolute Error</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Training Data Summary */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Training Data Summary</CardTitle>
          <CardDescription>
            Analysis of {analysisData.trainingPeriod.description} using cleaned dataset
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Training Period</h4>
              <p className="text-2xl font-bold text-blue-600">
                23 Months
              </p>
              <p className="text-sm text-gray-600">Jan 2023 - Nov 2024</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Total Sales</h4>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(analysisData.trainingPeriod.totalSales)}
              </p>
              <p className="text-sm text-gray-600">Training period total</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Monthly Average</h4>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(analysisData.trainingPeriod.avgMonthlySales)}
              </p>
              <p className="text-sm text-gray-600">Historical average</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dataset Information */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Dataset & Model Information</CardTitle>
          <CardDescription>
            Enhanced XGBoost implementation using cleaned gym sales data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Dataset Features</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Cleaned dataset with no null/missing values
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  23 months of historical data (Jan 2023 - Nov 2024)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Daily sales transactions with member details
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Payment method and membership type data
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Temporal features for seasonality detection
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">XGBoost Model Configuration</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  100 estimators with 0.1 learning rate
                </li>
                <li className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  Max depth: 6 levels for complexity control
                </li>
                <li className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  80% subsampling for robustness
                </li>
                <li className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  Conservative prediction adjustment (8% reduction)
                </li>
                <li className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  Advanced feature engineering (20+ features)
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
