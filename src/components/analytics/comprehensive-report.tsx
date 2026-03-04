"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CheckCircle, AlertCircle, Download, FileText, Target, Brain, Zap, TrendingUp, Award } from 'lucide-react'

interface ComprehensiveReportData {
  modelPerformance: {
    accuracy: number
    r2: number
    rmse: number
    mae: number
    mape: number
  }
  prediction: {
    predictedSales: number
    actualSales: number
    goalAchieved: boolean
    accuracy: number
    error: number
  }
  insights: {
    topFeatures: string[]
    trendDirection: string
    volatility: number
  }
  timestamp: string
}

export function ComprehensiveReport() {
  const [reportData, setReportData] = useState<ComprehensiveReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/fast-optimized-analysis')
      const data = await response.json()
      
      if (data.success) {
        const reportData: ComprehensiveReportData = {
          modelPerformance: {
            accuracy: data.analysis.modelPerformance?.accuracy || 0,
            r2: data.analysis.modelPerformance?.r2 || 0,
            rmse: data.analysis.modelPerformance?.rmse || 0,
            mae: data.analysis.modelPerformance?.mae || 0,
            mape: data.analysis.modelPerformance?.mape || 0
          },
          prediction: {
            predictedSales: data.analysis.prediction.predictedSales,
            actualSales: data.analysis.actualResults?.actualSales || 0,
            goalAchieved: data.analysis.comparison.goalAchieved || false,
            accuracy: data.analysis.comparison.predictionAccuracy || 0,
            error: data.analysis.comparison.percentageError || 0
          },
          insights: {
            topFeatures: data.analysis.modelInsights?.topFeatures || [],
            trendDirection: data.analysis.modelInsights?.trendDirection || 'stable',
            volatility: data.analysis.modelInsights?.volatility || 0
          },
          timestamp: data.timestamp
        }
        
        setReportData(reportData)
      } else {
        setError(data.error || 'Failed to fetch report data')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error fetching report data:', err)
    } finally {
      setLoading(false)
    }
  }

  const getGradeColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-yellow-600'
    if (score >= 70) return 'text-orange-600'
    return 'text-red-600'
  }

  const getGradeBadge = (score: number) => {
    if (score >= 90) return { variant: 'default' as const, grade: 'A+', icon: <Award className="h-3 w-3" /> }
    if (score >= 80) return { variant: 'secondary' as const, grade: 'A', icon: <Target className="h-3 w-3" /> }
    if (score >= 70) return { variant: 'outline' as const, grade: 'B', icon: <TrendingUp className="h-3 w-3" /> }
    return { variant: 'destructive' as const, grade: 'C', icon: <AlertCircle className="h-3 w-3" /> }
  }

  const formatCurrency = (value: number) => {
    return `PKR ${value.toLocaleString()}`
  }

  const generateReportSummary = () => {
    if (!reportData) return ''
    
    const { modelPerformance, prediction, insights } = reportData
    
    return `
COMPREHENSIVE ANALYTICS REPORT
Generated: ${new Date(reportData.timestamp).toLocaleString()}

=== MODEL PERFORMANCE EVALUATION ===
✓ Model Accuracy: ${modelPerformance.accuracy.toFixed(1)}% ${modelPerformance.accuracy >= 80 ? '(EXCELLENT)' : '(NEEDS IMPROVEMENT)'}
✓ R² Score: ${modelPerformance.r2.toFixed(4)} (${(modelPerformance.r2 * 100).toFixed(1)}% variance explained)
✓ RMSE: ${formatCurrency(modelPerformance.rmse)}
✓ MAE: ${formatCurrency(modelPerformance.mae)}
✓ MAPE: ${modelPerformance.mape.toFixed(1)}%

=== PREDICTION ANALYSIS ===
✓ Predicted December 2024 Sales: ${formatCurrency(prediction.predictedSales)}
✓ Actual December 2024 Sales: ${formatCurrency(prediction.actualSales)}
✓ Prediction Accuracy: ${prediction.accuracy.toFixed(1)}%
✓ Prediction Error: ${prediction.error.toFixed(1)}%
✓ Goal Achievement: ${prediction.goalAchieved ? '✅ SUCCESS' : '❌ NOT MET'}

=== MODEL INSIGHTS ===
✓ Top Contributing Features: ${insights.topFeatures.join(', ')}
✓ Sales Trend Direction: ${insights.trendDirection.toUpperCase()}
✓ Market Volatility: ${insights.volatility.toFixed(1)}%

=== RECOMMENDATIONS ===
${modelPerformance.accuracy >= 80 
  ? '• Model performance is excellent and suitable for production use'
  : '• Consider additional feature engineering or hyperparameter tuning'
}
${prediction.goalAchieved 
  ? '• Prediction successfully meets conservative estimation goal'
  : '• Adjust prediction model to be more conservative'
}
• Continue monitoring model performance with new data
• Retrain model quarterly with latest data for optimal accuracy

=== CONCLUSION ===
${modelPerformance.accuracy >= 80 && prediction.goalAchieved
  ? 'EXCELLENT: Model meets all performance criteria and business objectives'
  : 'NEEDS IMPROVEMENT: Review model configuration and training approach'
}
`
  }

  const downloadReport = () => {
    const reportText = generateReportSummary()
    const blob = new Blob([reportText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Sales_Analytics_Report_${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Comprehensive Analytics Report
          </CardTitle>
          <CardDescription>Detailed evaluation metrics and performance analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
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
            Report Generation Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchReportData}>
              Retry Report Generation
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!reportData) return null

  const modelGrade = getGradeBadge(reportData.modelPerformance.accuracy)
  const predictionGrade = getGradeBadge(reportData.prediction.accuracy)

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Comprehensive Analytics Report
              </CardTitle>
              <CardDescription>
                Generated: {new Date(reportData.timestamp).toLocaleString()} • 
                All evaluation metrics and performance analysis
              </CardDescription>
            </div>
            <Button onClick={downloadReport} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Executive Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Target className="h-5 w-5 text-blue-600" />
                <span className="font-semibold">Model Performance</span>
              </div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Badge variant={modelGrade.variant} className="text-lg px-3 py-1">
                  {modelGrade.icon}
                  {modelGrade.grade}
                </Badge>
              </div>
              <p className={`text-2xl font-bold ${getGradeColor(reportData.modelPerformance.accuracy)}`}>
                {reportData.modelPerformance.accuracy.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Overall Accuracy</p>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-green-600" />
                <span className="font-semibold">Prediction Quality</span>
              </div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Badge variant={predictionGrade.variant} className="text-lg px-3 py-1">
                  {predictionGrade.icon}
                  {predictionGrade.grade}
                </Badge>
              </div>
              <p className={`text-2xl font-bold ${getGradeColor(reportData.prediction.accuracy)}`}>
                {reportData.prediction.accuracy.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Prediction Accuracy</p>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                {reportData.prediction.goalAchieved 
                  ? <CheckCircle className="h-5 w-5 text-green-600" />
                  : <AlertCircle className="h-5 w-5 text-red-600" />
                }
                <span className="font-semibold">Goal Status</span>
              </div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Badge variant={reportData.prediction.goalAchieved ? 'default' : 'destructive'} className="text-lg px-3 py-1">
                  {reportData.prediction.goalAchieved ? '✅ ACHIEVED' : '❌ NOT MET'}
                </Badge>
              </div>
              <p className={`text-lg font-bold ${reportData.prediction.goalAchieved ? 'text-green-600' : 'text-red-600'}`}>
                Predicted ≤ Actual
              </p>
              <p className="text-sm text-gray-600">Business Objective</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Model Performance Metrics</CardTitle>
            <CardDescription>Comprehensive evaluation of XGBoost model quality</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="font-medium">Accuracy Score</span>
                <div className="flex items-center gap-2">
                  <Badge variant={modelGrade.variant}>{modelGrade.grade}</Badge>
                  <span className={`font-bold ${getGradeColor(reportData.modelPerformance.accuracy)}`}>
                    {reportData.modelPerformance.accuracy.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="font-medium">R² Score</span>
                <div className="text-right">
                  <span className="font-bold text-blue-600">{reportData.modelPerformance.r2.toFixed(4)}</span>
                  <p className="text-xs text-gray-600">{(reportData.modelPerformance.r2 * 100).toFixed(1)}% variance explained</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <span className="font-medium">RMSE</span>
                <span className="font-bold text-orange-600">{formatCurrency(reportData.modelPerformance.rmse)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="font-medium">MAE</span>
                <span className="font-bold text-purple-600">{formatCurrency(reportData.modelPerformance.mae)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium">MAPE</span>
                <span className="font-bold text-yellow-600">{reportData.modelPerformance.mape.toFixed(1)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Prediction Analysis</CardTitle>
            <CardDescription>December 2024 prediction vs actual comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="font-medium">Predicted Sales</span>
                <span className="font-bold text-blue-600">{formatCurrency(reportData.prediction.predictedSales)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="font-medium">Actual Sales</span>
                <span className="font-bold text-green-600">{formatCurrency(reportData.prediction.actualSales)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="font-medium">Prediction Accuracy</span>
                <div className="flex items-center gap-2">
                  <Badge variant={predictionGrade.variant}>{predictionGrade.grade}</Badge>
                  <span className={`font-bold ${getGradeColor(reportData.prediction.accuracy)}`}>
                    {reportData.prediction.accuracy.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="font-medium">Prediction Error</span>
                <span className="font-bold text-red-600">{reportData.prediction.error.toFixed(1)}%</span>
              </div>

              <div className={`flex items-center justify-between p-3 rounded-lg ${
                reportData.prediction.goalAchieved ? 'bg-green-50' : 'bg-red-50'
              }`}>
                <span className="font-medium">Goal Achievement</span>
                <div className="flex items-center gap-2">
                  {reportData.prediction.goalAchieved 
                    ? <CheckCircle className="h-4 w-4 text-green-600" />
                    : <AlertCircle className="h-4 w-4 text-red-600" />
                  }
                  <Badge variant={reportData.prediction.goalAchieved ? 'default' : 'destructive'}>
                    {reportData.prediction.goalAchieved ? 'SUCCESS' : 'NOT MET'}
                  </Badge>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">Difference</span>
                <p className="text-lg font-bold">
                  PKR {Math.abs(reportData.prediction.predictedSales - reportData.prediction.actualSales).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  {reportData.prediction.predictedSales < reportData.prediction.actualSales 
                    ? 'Predicted sales are conservative (lower than actual)'
                    : 'Predicted sales exceed actual sales'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Model Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Model Insights & Recommendations</CardTitle>
          <CardDescription>Key findings and actionable recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Top Contributing Features</h4>
              <div className="space-y-2">
                {reportData.insights.topFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant={index === 0 ? 'default' : 'secondary'} className="text-xs">
                      #{index + 1}
                    </Badge>
                    <span className="text-sm">{feature.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Market Analysis</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Trend Direction:</span>
                  <Badge variant="outline" className="capitalize">
                    {reportData.insights.trendDirection}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Market Volatility:</span>
                  <span className="font-medium">{reportData.insights.volatility.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold mb-2">Recommendations</h4>
            <ul className="space-y-1 text-sm">
              {reportData.modelPerformance.accuracy >= 80 && (
                <li>✅ Model performance is excellent and suitable for production use</li>
              )}
              {reportData.modelPerformance.accuracy < 80 && (
                <li>⚠️ Consider additional feature engineering or hyperparameter tuning</li>
              )}
              {reportData.prediction.goalAchieved && (
                <li>✅ Prediction successfully meets conservative estimation goal</li>
              )}
              {!reportData.prediction.goalAchieved && (
                <li>⚠️ Adjust prediction model to be more conservative</li>
              )}
              <li>🔄 Continue monitoring model performance with new data</li>
              <li>📅 Retrain model quarterly with latest data for optimal accuracy</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Final Assessment */}
      <Card className={`border-2 ${reportData.modelPerformance.accuracy >= 80 && reportData.prediction.goalAchieved
        ? 'border-green-200 bg-green-50'
        : 'border-yellow-200 bg-yellow-50'
      }`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {reportData.modelPerformance.accuracy >= 80 && reportData.prediction.goalAchieved
              ? <CheckCircle className="h-5 w-5 text-green-600" />
              : <AlertCircle className="h-5 w-5 text-yellow-600" />
            }
            Final Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <Badge 
              variant={reportData.modelPerformance.accuracy >= 80 && reportData.prediction.goalAchieved ? 'default' : 'secondary'}
              className="text-lg px-4 py-2 mb-4"
            >
              {reportData.modelPerformance.accuracy >= 80 && reportData.prediction.goalAchieved
                ? '🎉 EXCELLENT PERFORMANCE'
                : '⚠️ NEEDS IMPROVEMENT'
              }
            </Badge>
            <p className="text-lg">
              {reportData.modelPerformance.accuracy >= 80 && reportData.prediction.goalAchieved
                ? 'Model meets all performance criteria and business objectives. Ready for production deployment.'
                : 'Review model configuration and training approach to improve performance and goal achievement.'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
