import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { xgboostSalesPredictor, SalesComparisonResult } from '@/lib/ai/xgboost-sales-predictor'

export async function GET(request: NextRequest) {
  try {
    console.log('Starting comprehensive sales analysis...')
    
    // Load the cleaned dataset
    const datasetPath = path.join(process.cwd(), 'Dataset', 'Cleaned_Gym_Dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    // Perform comprehensive analysis
    const analysisResult: SalesComparisonResult = await xgboostSalesPredictor.performSalesAnalysis(csvContent)
    
    // Format response for UI consumption
    const response = {
      success: true,
      timestamp: new Date().toISOString(),
      
      // 6-month actual sales data (July-December 2024)
      actualSalesData: {
        period: 'July 2024 - December 2024',
        months: analysisResult.trainingData.map(month => ({
          month: month.month,
          monthName: getMonthName(month.month),
          year: month.year,
          totalSales: month.totalSales,
          formattedSales: month.formattedSales,
          transactionCount: month.transactionCount,
          averageTransactionValue: month.averageTransactionValue,
          formattedAvgTransaction: `PKR ${month.averageTransactionValue.toLocaleString()}`
        })),
        totalSales: analysisResult.trainingData.reduce((sum, month) => sum + month.totalSales, 0),
        totalTransactions: analysisResult.trainingData.reduce((sum, month) => sum + month.transactionCount, 0)
      },
      
      // XGBoost prediction for January 2025
      prediction: {
        targetMonth: analysisResult.prediction.targetMonth,
        predictedSales: analysisResult.prediction.predictedSales,
        formattedPredictedSales: `PKR ${analysisResult.prediction.predictedSales.toLocaleString()}`,
        confidence: analysisResult.prediction.confidence,
        model: 'XGBoost Regression',
        metrics: analysisResult.prediction.metrics
      },
      
      // Actual January 2025 sales (if available)
      actualJanuary2025: analysisResult.actualJanuary2025 ? {
        month: analysisResult.actualJanuary2025.month,
        monthName: 'January 2025',
        totalSales: analysisResult.actualJanuary2025.totalSales,
        formattedSales: analysisResult.actualJanuary2025.formattedSales,
        transactionCount: analysisResult.actualJanuary2025.transactionCount,
        averageTransactionValue: analysisResult.actualJanuary2025.averageTransactionValue,
        formattedAvgTransaction: `PKR ${analysisResult.actualJanuary2025.averageTransactionValue.toLocaleString()}`
      } : null,
      
      // Comparison metrics
      comparison: analysisResult.actualJanuary2025 ? {
        available: true,
        predictionAccuracy: analysisResult.comparisonMetrics.predictionAccuracy,
        absoluteError: analysisResult.comparisonMetrics.absoluteError,
        formattedAbsoluteError: `PKR ${analysisResult.comparisonMetrics.absoluteError?.toLocaleString()}`,
        percentageError: analysisResult.comparisonMetrics.percentageError,
        accuracyLevel: getAccuracyLevel(analysisResult.comparisonMetrics.predictionAccuracy || 0),
        summary: generateComparisonSummary(analysisResult)
      } : {
        available: false,
        message: 'January 2025 actual data not yet available in dataset'
      },
      
      // Chart data for visualization
      chartData: {
        historical: analysisResult.trainingData.map(month => ({
          month: getMonthName(month.month),
          value: month.totalSales,
          type: 'actual',
          formatted: month.formattedSales
        })),
        prediction: {
          month: 'January 2025',
          value: analysisResult.prediction.predictedSales,
          type: 'predicted',
          formatted: `PKR ${analysisResult.prediction.predictedSales.toLocaleString()}`,
          confidence: analysisResult.prediction.confidence
        },
        actualJanuary: analysisResult.actualJanuary2025 ? {
          month: 'January 2025',
          value: analysisResult.actualJanuary2025.totalSales,
          type: 'actual',
          formatted: analysisResult.actualJanuary2025.formattedSales
        } : null
      }
    }
    
    // Save analysis results
    await saveAnalysisResults(response)
    
    console.log('Sales analysis completed successfully')
    
    return NextResponse.json(response)
    
  } catch (error) {
    console.error('Sales Analysis Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `Sales analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

function getMonthName(monthKey: string): string {
  const [year, month] = monthKey.split('-')
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  const monthIndex = parseInt(month) - 1
  return `${monthNames[monthIndex]} ${year}`
}

function getAccuracyLevel(accuracy: number): string {
  if (accuracy >= 95) return 'Excellent'
  if (accuracy >= 90) return 'Very Good'
  if (accuracy >= 85) return 'Good'
  if (accuracy >= 80) return 'Acceptable'
  return 'Needs Improvement'
}

function generateComparisonSummary(result: SalesComparisonResult): string {
  if (!result.actualJanuary2025 || !result.comparisonMetrics.predictionAccuracy) {
    return 'Comparison not available'
  }
  
  const accuracy = result.comparisonMetrics.predictionAccuracy
  const predicted = result.prediction.predictedSales
  const actual = result.actualJanuary2025.totalSales
  
  if (predicted > actual) {
    return `Model overestimated by ${result.comparisonMetrics.percentageError?.toFixed(1)}%. Prediction was ${accuracy.toFixed(1)}% accurate.`
  } else {
    return `Model underestimated by ${result.comparisonMetrics.percentageError?.toFixed(1)}%. Prediction was ${accuracy.toFixed(1)}% accurate.`
  }
}

async function saveAnalysisResults(results: any) {
  try {
    const resultsPath = path.join(process.cwd(), 'reports', 'sales_analysis_results.json')
    await fs.writeFile(resultsPath, JSON.stringify(results, null, 2))
  } catch (error) {
    console.warn('Failed to save analysis results:', error)
  }
}
