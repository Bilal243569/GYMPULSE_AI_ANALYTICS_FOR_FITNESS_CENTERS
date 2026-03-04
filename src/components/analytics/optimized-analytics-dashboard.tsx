"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ComposedChart } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Target, CheckCircle, AlertCircle, BarChart3, Award, Zap, Brain, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface MonthlyTrend {
  month: string
  year: number
  sales: number
  formattedSales: string
  transactions: number
  avgValue: number
  newMembers: number
  cashRatio: number
  cardRatio: number
  displayMonth?: string
}

interface OptimizedAnalysisData {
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
    adjustmentFactor: number
    model: string
  }
  actualResults: {
    actualSales: number
    formattedActual: string
    transactionCount: number
    avgTransactionValue: number
    newMemberCount: number
    cashRatio: number
    cardRatio: number
  } | null
  comparison: {
    predictionAccuracy?: number
    absoluteError?: number
    percentageError?: number
    goalAchieved?: boolean
  }
  modelPerformance: {
    accuracy: number
    rmse: number
    mae: number
    r2: number
    mape: number
    sampleSize: number
    featureImportance: { [key: string]: number }
  } | null
  modelInsights: {
    topFeatures: string[]
    seasonalPattern: number[]
    trendDirection: 'increasing' | 'decreasing' | 'stable'
    volatility: number
  }
  monthlyTrends: MonthlyTrend[]
  visualizationData: {
    actualVsPredicted: {
      actual: number
      predicted: number
      accuracy: number
      error: number
      goalAchieved: boolean
    }
    monthlyChart: any[]
  }
}

export function OptimizedAnalyticsDashboard() {
  const [analysisData, setAnalysisData] = useState<OptimizedAnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [chartType, setChartType] = useState<'line' | 'area' | 'composed' | 'comparison'>('composed')

  useEffect(() => {
    fetchOptimizedAnalysis()
  }, [])

  const fetchOptimizedAnalysis = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/fast-optimized-analysis')
      const data = await response.json()
      
      if (data.success) {
        // Process monthly trends for better visualization
        const processedTrends = data.analysis.monthlyTrends.map((month: MonthlyTrend) => ({
          ...month,
          displayMonth: new Date(month.year, parseInt(month.month.split('-')[1]) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        }))
        
        setAnalysisData({
          ...data.analysis,
          monthlyTrends: processedTrends
        })
      } else {
        setError(data.error || 'Failed to fetch optimized analysis data')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching optimized analysis:', err)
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
    if (accuracy >= 80) return <Star className="h-4 w-4 text-yellow-600" />
    return <AlertCircle className="h-4 w-4 text-red-600" />
  }

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'decreasing': return <TrendingDown className="h-4 w-4 text-red-500" />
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
                {entry.name}: {entry.name.includes('Sales') ? formatCurrency(entry.value * 1000) : entry.value.toLocaleString()}
              </p>
            </div>
          ))}
          {data.isPrediction && (
            <div className="mt-2 pt-2 border-t">
              <p className="text-blue-600">Predicted: {formatCurrency(data.sales * 1000)}</p>
              {data.actualSales && (
                <p className="text-green-600">Actual: {formatCurrency(data.actualSales * 1000)}</p>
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

    switch (chartType) {
      case 'line':
        return (
          <LineChart data={analysisData.visualizationData.monthlyChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="sales" 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={{ fill: '#2563eb', strokeWidth: 2, r: 5 }}
              name="Historical Sales (K)"
            />
            {analysisData.visualizationData.monthlyChart.some(d => d.actualSales) && (
              <Line 
                type="monotone" 
                dataKey="actualSales" 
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
          <AreaChart data={analysisData.visualizationData.monthlyChart}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="sales" 
              stroke="#2563eb" 
              fillOpacity={1}
              fill="url(#salesGradient)"
              strokeWidth={3}
              name="Historical Sales (K)"
            />
          </AreaChart>
        )

      case 'composed':
        return (
          <ComposedChart data={analysisData.visualizationData.monthlyChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Transactions', angle: 90, position: 'insideRight' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="sales" 
              fill="#2563eb" 
              fillOpacity={0.3}
              stroke="#2563eb"
              strokeWidth={3}
              name="Sales (K)"
            />
            <Bar yAxisId="right" dataKey="transactions" fill="#8b5cf6" name="Transactions" />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="newMembers" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
              name="New Members"
            />
            {analysisData.visualizationData.monthlyChart.some(d => d.actualSales) && (
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="actualSales" 
                stroke="#16a34a" 
                strokeWidth={4}
                strokeDasharray="8 4"
                dot={{ fill: '#16a34a', strokeWidth: 3, r: 8 }}
                name="Actual Dec 2024 (K)"
              />
            )}
          </ComposedChart>
        )

      case 'comparison':
        const comparisonData = [{
          name: 'Dec 2024',
          predicted: Math.round(analysisData.visualizationData.actualVsPredicted.predicted / 1000),
          actual: Math.round(analysisData.visualizationData.actualVsPredicted.actual / 1000),
          accuracy: analysisData.visualizationData.actualVsPredicted.accuracy,
          error: analysisData.visualizationData.actualVsPredicted.error
        }]
        
        return (
          <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sales (K)', angle: -90, position: 'insideLeft' }} />
            <Tooltip 
              formatter={(value, name) => [
                name.includes('Sales') ? `${value}K` : `${value}%`,
                name
              ]}
            />
            <Legend />
            <Bar dataKey="predicted" fill="#2563eb" name="Predicted Sales (K)" />
            <Bar dataKey="actual" fill="#16a34a" name="Actual Sales (K)" />
          </BarChart>
        )
    }
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Optimized Analytics Dashboard
          </CardTitle>
          <CardDescription>Advanced XGBoost model with hyperparameter tuning and enhanced features</CardDescription>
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
            Optimized Analytics - Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchOptimizedAnalysis}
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
                <Brain className="h-5 w-5" />
                Optimized XGBoost Analytics Dashboard
              </CardTitle>
              <CardDescription>
                Enhanced model with {analysisData.modelPerformance?.accuracy.toFixed(1)}% accuracy • 
                Training: {analysisData.trainingPeriod.description} • 
                Target: December 2024 • 
                {analysisData.modelPerformance ? `${Object.keys(analysisData.modelPerformance.featureImportance).length} engineered features` : ''}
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
              <option value="comparison">Actual vs Predicted</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Enhanced KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-600" />
                <span className="font-semibold text-gray-700">Prediction</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">
                {analysisData.prediction.formattedPrediction}
              </p>
              <p className="text-xs text-blue-700">
                Adj. Factor: {(analysisData.prediction.adjustmentFactor * 100).toFixed(1)}%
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
            
            {analysisData.modelPerformance && (
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2">
                  {getAccuracyIcon(analysisData.modelPerformance.accuracy)}
                  <span className="font-semibold text-gray-700">Model Accuracy</span>
                </div>
                <p className={`text-2xl font-bold ${getAccuracyColor(analysisData.modelPerformance.accuracy)}`}>
                  {analysisData.modelPerformance.accuracy.toFixed(1)}%
                </p>
                <p className="text-xs text-purple-700">
                  MAPE: {analysisData.modelPerformance.mape.toFixed(1)}%
                </p>
              </div>
            )}
            
            {analysisData.comparison.predictionAccuracy && (
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-yellow-600" />
                  <span className="font-semibold text-gray-700">Prediction Accuracy</span>
                </div>
                <p className={`text-2xl font-bold ${getAccuracyColor(analysisData.comparison.predictionAccuracy)}`}>
                  {analysisData.comparison.predictionAccuracy.toFixed(1)}%
                </p>
                <p className="text-xs text-yellow-700">
                  Error: {analysisData.comparison.percentageError?.toFixed(1)}%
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
                  Model Fit Quality
                </p>
              </div>
            )}
          </div>

          {/* Goal Achievement Status */}
          {analysisData.actualResults && (
            <div className={`p-4 rounded-lg border-2 mb-6 ${analysisData.comparison.goalAchieved 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center gap-2">
                {analysisData.comparison.goalAchieved 
                  ? <CheckCircle className="h-5 w-5 text-green-600" />
                  : <AlertCircle className="h-5 w-5 text-red-600" />
                }
                <h3 className={`font-semibold ${analysisData.comparison.goalAchieved 
                  ? 'text-green-800' 
                  : 'text-red-800'}`}>
                  Prediction Goal Status
                </h3>
                <Badge variant={analysisData.comparison.goalAchieved ? 'default' : 'destructive'}>
                  {analysisData.comparison.goalAchieved ? 'ACHIEVED' : 'NOT MET'}
                </Badge>
              </div>
              <p className={`mt-2 ${analysisData.comparison.goalAchieved 
                ? 'text-green-700' 
                : 'text-red-700'}`}>
                {analysisData.comparison.goalAchieved 
                  ? '✅ Success: Predicted sales are less than actual sales as requested'
                  : '❌ Goal Not Met: Predicted sales exceed actual sales'
                }
              </p>
              <div className="mt-2 text-sm">
                <span className="font-medium">Predicted:</span> {analysisData.prediction.formattedPrediction} • 
                <span className="font-medium"> Actual:</span> {analysisData.actualResults.formattedActual} • 
                <span className="font-medium"> Difference:</span> PKR {Math.abs(analysisData.prediction.predictedSales - analysisData.actualResults.actualSales).toLocaleString()}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Chart */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Enhanced Sales Trends & Prediction Analysis</CardTitle>
          <CardDescription>
            Optimized XGBoost model with {analysisData.modelPerformance?.accuracy.toFixed(1)}% accuracy and advanced feature engineering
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

      {/* Model Performance & Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enhanced Model Metrics */}
        {analysisData.modelPerformance && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Enhanced Model Performance
              </CardTitle>
              <CardDescription>
                Comprehensive evaluation metrics for optimized XGBoost model
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-gray-700">Accuracy</h4>
                  <p className={`text-xl font-bold ${getAccuracyColor(analysisData.modelPerformance.accuracy)}`}>
                    {analysisData.modelPerformance.accuracy.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-600">Overall model accuracy</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-gray-700">R² Score</h4>
                  <p className="text-xl font-bold text-blue-600">
                    {analysisData.modelPerformance.r2.toFixed(4)}
                  </p>
                  <p className="text-xs text-gray-600">Variance explained: {(analysisData.modelPerformance.r2 * 100).toFixed(1)}%</p>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <h4 className="font-semibold text-gray-700">RMSE</h4>
                  <p className="text-xl font-bold text-orange-600">
                    {formatCurrency(analysisData.modelPerformance.rmse)}
                  </p>
                  <p className="text-xs text-gray-600">Root Mean Square Error</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-gray-700">MAPE</h4>
                  <p className="text-xl font-bold text-purple-600">
                    {analysisData.modelPerformance.mape.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-600">Mean Absolute Percentage Error</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Model Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Model Insights & Patterns
            </CardTitle>
            <CardDescription>
              Advanced analytics and feature importance analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Top Contributing Features</h4>
                <div className="flex flex-wrap gap-2">
                  {analysisData.modelInsights.topFeatures.map((feature, index) => (
                    <Badge key={index} variant={index === 0 ? 'default' : 'secondary'}>
                      {feature.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {getTrendIcon(analysisData.modelInsights.trendDirection)}
                    <span className="font-semibold">Trend Direction</span>
                  </div>
                  <p className="text-lg font-bold capitalize text-gray-700">
                    {analysisData.modelInsights.trendDirection}
                  </p>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Activity className="h-4 w-4" />
                    <span className="font-semibold">Volatility</span>
                  </div>
                  <p className="text-lg font-bold text-gray-700">
                    {analysisData.modelInsights.volatility.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feature Importance Chart */}
      {analysisData.modelPerformance && (
        <Card>
          <CardHeader>
            <CardTitle>Feature Importance Analysis</CardTitle>
            <CardDescription>
              Top 10 most influential features in the optimized XGBoost model
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={Object.entries(analysisData.modelPerformance.featureImportance)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 10)
                    .map(([name, importance]) => ({
                      name: name.replace(/_/g, ' '),
                      importance: (importance * 100).toFixed(1)
                    }))}
                  layout="horizontal"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={70} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Importance']} />
                  <Bar dataKey="importance" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Training Data Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Enhanced Training Summary</CardTitle>
          <CardDescription>
            Comprehensive analysis of training data and model configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Training Period</h4>
              <p className="text-2xl font-bold text-blue-600">
                23 Months
              </p>
              <p className="text-sm text-gray-600">{analysisData.trainingPeriod.description}</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Total Training Sales</h4>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(analysisData.trainingPeriod.totalSales)}
              </p>
              <p className="text-sm text-gray-600">Historical total</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Monthly Average</h4>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(analysisData.trainingPeriod.avgMonthlySales)}
              </p>
              <p className="text-sm text-gray-600">Training period average</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-semibold text-gray-700">Model Features</h4>
              <p className="text-2xl font-bold text-orange-600">
                {analysisData.modelPerformance ? Object.keys(analysisData.modelPerformance.featureImportance).length : 0}
              </p>
              <p className="text-sm text-gray-600">Engineered features</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
