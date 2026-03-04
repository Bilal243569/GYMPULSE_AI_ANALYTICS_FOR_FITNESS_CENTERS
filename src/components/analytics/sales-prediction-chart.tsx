"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts'
import { TrendingUp, Calendar, DollarSign, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface PredictionData {
  date: string
  predicted: number
  predictedPKR: string
  confidence: number
  trend: string
  seasonalImpact: number
  growthImpact: number
  actual?: number
}

interface XGBoostPredictionData {
  targetMonth: string
  predictedSales: number
  predictedSalesPKR: string
  confidence: number
  model: string
}

interface XGBoostTrainingInfo {
  period: string
  startDate: string
  endDate: string
  sampleSize: number
}

interface XGBoostMetrics {
  rmse: number
  mae: number
  r2: number
}

interface SalesPredictionChartProps {
  timeframe?: number
  model?: string
  showActual?: boolean
  useXGBoost?: boolean
  targetYear?: number
  targetMonth?: number
}

export function SalesPredictionChart({ 
  timeframe = 12, 
  model = 'best', 
  showActual = false, 
  useXGBoost = true,
  targetYear = 2024,
  targetMonth = 12
}: SalesPredictionChartProps) {
  const [predictions, setPredictions] = useState<PredictionData[]>([])
  const [xgboostPrediction, setXGBoostPrediction] = useState<XGBoostPredictionData | null>(null)
  const [xgboostTraining, setXGBoostTraining] = useState<XGBoostTrainingInfo | null>(null)
  const [xgboostMetrics, setXGBoostMetrics] = useState<XGBoostMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState(model)
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('area')
  const [modelType, setModelType] = useState<'xgboost' | 'baseline'>(useXGBoost ? 'xgboost' : 'baseline')

  useEffect(() => {
    fetchPredictions()
  }, [timeframe, selectedModel, modelType, targetYear, targetMonth])

  const fetchPredictions = async () => {
    try {
      setLoading(true)
      setError(null)
      
      if (modelType === 'xgboost') {
        const response = await fetch(`/api/predictions?xgboost=true&targetYear=${targetYear}&targetMonth=${targetMonth}`)
        const data = await response.json()
        
        if (data.success) {
          setXGBoostPrediction(data.prediction)
          setXGBoostTraining(data.trainingInfo)
          setXGBoostMetrics(data.metrics)
          setPredictions([]) // Clear baseline predictions
        } else {
          setError(data.error || 'Failed to fetch XGBoost predictions')
        }
      } else {
        const response = await fetch(`/api/predictions?xgboost=false&timeframe=${timeframe}&model=${selectedModel}`)
        const data = await response.json()
        
        if (data.success) {
          setPredictions(data.predictions)
          setXGBoostPrediction(null) // Clear XGBoost predictions
          setXGBoostTraining(null)
          setXGBoostMetrics(null)
        } else {
          setError(data.error || 'Failed to fetch predictions')
        }
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching predictions:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return `PKR ${value.toLocaleString()}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600'
    if (confidence >= 0.8) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down': return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />
      default: return <Target className="h-4 w-4 text-blue-500" />
    }
  }

  const calculateMetrics = () => {
    if (predictions.length === 0) return null
    
    const totalPredicted = predictions.reduce((sum, p) => sum + p.predicted, 0)
    const avgConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
    const growthTrend = predictions.length > 1 ? 
      ((predictions[predictions.length - 1].predicted - predictions[0].predicted) / predictions[0].predicted) * 100 : 0

    return {
      totalPredicted,
      avgConfidence,
      growthTrend
    }
  }

  const metrics = calculateMetrics()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{formatDate(label)}</p>
          <p className="text-blue-600">
            Predicted: {formatCurrency(data.predicted)}
          </p>
          <p className={`text-sm ${getConfidenceColor(data.confidence)}`}>
            Confidence: {(data.confidence * 100).toFixed(1)}%
          </p>
          {data.actual && (
            <p className="text-green-600">
              Actual: {formatCurrency(data.actual)}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2">
            {getTrendIcon(data.trend)}
            <span className="text-sm capitalize">{data.trend}</span>
          </div>
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    const chartData = predictions.map(p => ({
      ...p,
      formattedDate: formatDate(p.date)
    }))

    switch (chartType) {
      case 'line':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="formattedDate" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
            />
            {showActual && (
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="#16a34a" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#16a34a', strokeWidth: 2, r: 3 }}
              />
            )}
          </LineChart>
        )
      
      case 'area':
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="formattedDate" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="predicted" 
              stroke="#2563eb" 
              fillOpacity={1}
              fill="url(#colorPredicted)"
              strokeWidth={2}
            />
          </AreaChart>
        )
      
      case 'bar':
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="formattedDate" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              dataKey="predicted" 
              fill="#2563eb"
              radius={[4, 4, 0, 0]}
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
            <DollarSign className="h-5 w-5" />
            Sales Predictions
          </CardTitle>
          <CardDescription>AI-powered revenue forecasting with confidence intervals</CardDescription>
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
            <DollarSign className="h-5 w-5" />
            Sales Predictions - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchPredictions}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              {modelType === 'xgboost' ? 'XGBoost Sales Prediction' : `Sales Predictions (${timeframe} months)`}
            </CardTitle>
            <CardDescription>
              {modelType === 'xgboost' 
                ? `AI-powered XGBoost regression model predicting ${targetYear}-${String(targetMonth).padStart(2, '0')}` 
                : `AI-powered revenue forecasting using ${selectedModel === 'best' ? 'XGBoost' : selectedModel} model`
              }
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <select 
              value={modelType} 
              onChange={(e) => setModelType(e.target.value as any)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="xgboost">XGBoost Model</option>
              <option value="baseline">Baseline Model</option>
            </select>
            {modelType === 'baseline' && (
              <select 
                value={chartType} 
                onChange={(e) => setChartType(e.target.value as any)}
                className="px-3 py-1 border rounded text-sm"
              >
                <option value="area">Area Chart</option>
                <option value="line">Line Chart</option>
                <option value="bar">Bar Chart</option>
              </select>
            )}
          </div>
        </div>
        
        {/* XGBoost Metrics Cards */}
        {modelType === 'xgboost' && xgboostPrediction && xgboostMetrics && xgboostTraining && (
          <div className="space-y-4 mt-4">
            {/* Main Prediction Card */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-blue-900">Predicted Sales for {xgboostPrediction.targetMonth}</h3>
                  <p className="text-3xl font-bold text-blue-600">{xgboostPrediction.predictedSalesPKR}</p>
                  <p className="text-sm text-blue-700">Confidence: {(xgboostPrediction.confidence * 100).toFixed(1)}%</p>
                </div>
                <div className="text-right">
                  <Badge variant="secondary" className="mb-2">{xgboostPrediction.model}</Badge>
                  <p className="text-sm text-gray-600">Training Period:</p>
                  <p className="text-sm font-medium">{xgboostTraining.period}</p>
                  <p className="text-xs text-gray-500">{xgboostTraining.sampleSize} data points</p>
                </div>
              </div>
            </div>
            
            {/* Model Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">R² Score</span>
                </div>
                <p className="text-xl font-bold text-green-600">
                  {xgboostMetrics.r2.toFixed(3)}
                </p>
                <p className="text-xs text-green-700">Model Accuracy</p>
              </div>
              
              <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium">RMSE</span>
                </div>
                <p className="text-xl font-bold text-orange-600">
                  PKR {xgboostMetrics.rmse.toLocaleString()}
                </p>
                <p className="text-xs text-orange-700">Root Mean Square Error</p>
              </div>
              
              <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">MAE</span>
                </div>
                <p className="text-xl font-bold text-purple-600">
                  PKR {xgboostMetrics.mae.toLocaleString()}
                </p>
                <p className="text-xs text-purple-700">Mean Absolute Error</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Baseline Metrics Cards */}
        {modelType === 'baseline' && metrics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Predicted</span>
              </div>
              <p className="text-xl font-bold text-blue-600">
                {formatCurrency(metrics.totalPredicted)}
              </p>
            </div>
            
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Avg Confidence</span>
              </div>
              <p className="text-xl font-bold text-green-600">
                {(metrics.avgConfidence * 100).toFixed(1)}%
              </p>
            </div>
            
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Growth Trend</span>
              </div>
              <p className="text-xl font-bold text-purple-600">
                {metrics.growthTrend > 0 ? '+' : ''}{metrics.growthTrend.toFixed(1)}%
              </p>
            </div>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        {modelType === 'xgboost' && xgboostPrediction ? (
          <div className="space-y-6">
            {/* XGBoost Prediction Visualization */}
            <div className="text-center p-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Sales Prediction Summary</h3>
              <div className="flex justify-center items-center space-x-8">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Target Month</p>
                  <p className="text-xl font-bold text-blue-600">{xgboostPrediction.targetMonth}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Predicted Sales</p>
                  <p className="text-3xl font-bold text-green-600">{xgboostPrediction.predictedSalesPKR}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Model Confidence</p>
                  <p className="text-xl font-bold text-purple-600">{(xgboostPrediction.confidence * 100).toFixed(1)}%</p>
                </div>
              </div>
            </div>
            
            {/* Training Information */}
            {xgboostTraining && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 text-gray-800">Training Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Training Period</p>
                    <p className="font-medium text-gray-600">{xgboostTraining.period}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Date Range</p>
                    <p className="font-medium text-gray-600">{xgboostTraining.startDate} to {xgboostTraining.endDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Sample Size</p>
                    <p className="font-medium text-gray-600">{xgboostTraining.sampleSize} data points</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        )}
        
        {/* Prediction Details */}
        {modelType === 'baseline' && predictions.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold mb-3">Recent Predictions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-40 overflow-y-auto">
              {predictions.slice(0, 6).map((prediction, index) => (
                <div key={index} className="border rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">
                      {formatDate(prediction.date)}
                    </span>
                    {getTrendIcon(prediction.trend)}
                  </div>
                  <p className="text-lg font-bold text-blue-600">
                    {prediction.predictedPKR}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <Badge 
                      variant={prediction.confidence >= 0.9 ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {(prediction.confidence * 100).toFixed(0)}% confidence
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {prediction.growthImpact > 0 ? '+' : ''}{(prediction.growthImpact * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* XGBoost Model Information */}
        {modelType === 'xgboost' && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold mb-3">Model Information</h4>
            <div className="bg-gray-50 p-4 rounded-lg text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium mb-2">Model Features</h5>
                  <ul className="text-gray-600 space-y-1">
                    <li>• 7-day sales history</li>
                    <li>• Moving averages (3-day, 7-day)</li>
                    <li>• Temporal features (day, month, year)</li>
                    <li>• Business metrics (member count, transaction value)</li>
                    <li>• Seasonal patterns (yearly, weekly)</li>
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium mb-2">Model Configuration</h5>
                  <ul className="text-gray-600 space-y-1">
                    <li>• Algorithm: XGBoost Regression</li>
                    <li>• Training Period: 6 months</li>
                    <li>• Cross-validation: Built-in</li>
                    <li>• Feature Engineering: Automated</li>
                    <li>• Prediction Horizon: 1 month</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
