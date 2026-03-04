import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { optimizedXGBoostPredictor } from '@/lib/ai/optimized-xgboost-predictor'

export async function GET(request: NextRequest) {
  try {
    console.log('Starting optimized sales analysis with enhanced XGBoost...')
    
    // Load the cleaned gym dataset
    const datasetPath = path.join(process.cwd(), 'Dataset', 'Cleaned_Gym_Dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    // Perform optimized analysis
    const analysisResult = await optimizedXGBoostPredictor.performOptimizedAnalysis(csvContent)
    
    // Format the response with comprehensive metrics
    const response = {
      success: true,
      analysis: {
        trainingPeriod: {
          description: 'January 2023 - November 2024',
          dataPoints: analysisResult.trainingData.length,
          totalSales: analysisResult.trainingData.reduce((sum, month) => sum + month.totalSales, 0),
          avgMonthlySales: analysisResult.trainingData.length > 0 
            ? Math.round(analysisResult.trainingData.reduce((sum, month) => sum + month.totalSales, 0) / analysisResult.trainingData.length)
            : 0
        },
        prediction: {
          targetMonth: 'December 2024',
          predictedSales: analysisResult.prediction.predictedSales,
          formattedPrediction: `PKR ${analysisResult.prediction.predictedSales.toLocaleString()}`,
          confidence: analysisResult.prediction.confidence,
          adjustmentFactor: analysisResult.prediction.adjustmentFactor,
          model: 'Optimized XGBoost Regression'
        },
        actualResults: analysisResult.actualDecember2024 ? {
          actualSales: analysisResult.actualDecember2024.totalSales,
          formattedActual: analysisResult.actualDecember2024.formattedSales,
          transactionCount: analysisResult.actualDecember2024.transactionCount,
          avgTransactionValue: analysisResult.actualDecember2024.averageTransactionValue,
          newMemberCount: analysisResult.actualDecember2024.newMemberCount,
          cashRatio: analysisResult.actualDecember2024.cashRatio,
          cardRatio: analysisResult.actualDecember2024.cardRatio
        } : null,
        comparison: analysisResult.comparisonMetrics,
        modelPerformance: analysisResult.prediction.metrics ? {
          accuracy: Math.round(analysisResult.prediction.metrics.accuracy * 10) / 10,
          rmse: Math.round(analysisResult.prediction.metrics.rmse),
          mae: Math.round(analysisResult.prediction.metrics.mae),
          r2: parseFloat(analysisResult.prediction.metrics.r2.toFixed(4)),
          mape: Math.round(analysisResult.prediction.metrics.mape * 10) / 10,
          sampleSize: analysisResult.prediction.metrics.sampleSize,
          featureImportance: analysisResult.prediction.metrics.featureImportance
        } : null,
        modelInsights: {
          topFeatures: analysisResult.modelInsights.topFeatures,
          seasonalPattern: analysisResult.modelInsights.seasonalPattern,
          trendDirection: analysisResult.modelInsights.trendDirection,
          volatility: Math.round(analysisResult.modelInsights.volatility * 10) / 10
        },
        monthlyTrends: analysisResult.trainingData.map(month => ({
          month: month.month,
          year: month.year,
          sales: month.totalSales,
          formattedSales: month.formattedSales,
          transactions: month.transactionCount,
          avgValue: month.averageTransactionValue,
          newMembers: month.newMemberCount,
          cashRatio: Math.round(month.cashRatio * 1000) / 10, // Convert to percentage
          cardRatio: Math.round(month.cardRatio * 1000) / 10
        })),
        visualizationData: {
          // Data specifically formatted for charts
          actualVsPredicted: {
            actual: analysisResult.actualDecember2024?.totalSales || 0,
            predicted: analysisResult.prediction.predictedSales,
            accuracy: analysisResult.comparisonMetrics.predictionAccuracy || 0,
            error: analysisResult.comparisonMetrics.percentageError || 0,
            goalAchieved: analysisResult.comparisonMetrics.goalAchieved || false
          },
          monthlyChart: analysisResult.trainingData.map((month, index) => ({
            month: new Date(month.year, parseInt(month.month.split('-')[1]) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            sales: Math.round(month.totalSales / 1000), // Convert to thousands for better chart display
            transactions: month.transactionCount,
            newMembers: month.newMemberCount,
            isPrediction: false
          })).concat(analysisResult.actualDecember2024 ? [{
            month: 'Dec 24',
            sales: Math.round(analysisResult.prediction.predictedSales / 1000),
            transactions: 0,
            newMembers: 0,
            isPrediction: true,
            actualSales: Math.round(analysisResult.actualDecember2024.totalSales / 1000)
          }] : [])
        }
      },
      timestamp: new Date().toISOString()
    }
    
    // Save analysis results
    await saveOptimizedAnalysisResults(response)
    
    console.log(`Optimized analysis completed successfully:`)
    console.log(`- Model accuracy: ${response.analysis.modelPerformance?.accuracy}%`)
    console.log(`- R² score: ${response.analysis.modelPerformance?.r2}`)
    console.log(`- MAPE: ${response.analysis.modelPerformance?.mape}%`)
    console.log(`- Predicted Dec 2024: ${response.analysis.prediction.formattedPrediction}`)
    if (response.analysis.actualResults) {
      console.log(`- Actual Dec 2024: ${response.analysis.actualResults.formattedActual}`)
      console.log(`- Goal achieved: ${response.analysis.comparison.goalAchieved ? 'Yes' : 'No'}`)
      console.log(`- Prediction accuracy: ${response.analysis.comparison.predictionAccuracy?.toFixed(1)}%`)
    }
    
    return NextResponse.json(response)
  } catch (error) {
    console.error('Optimized Sales Analysis Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `Optimized sales analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      },
      { status: 500 }
    )
  }
}

async function saveOptimizedAnalysisResults(result: any) {
  try {
    const resultsPath = path.join(process.cwd(), 'reports', 'optimized_sales_analysis.json')
    
    // Create reports directory if it doesn't exist
    const reportsDir = path.dirname(resultsPath)
    await fs.mkdir(reportsDir, { recursive: true })
    
    // Load existing results or create new array
    let existingResults: any[] = []
    try {
      const existingContent = await fs.readFile(resultsPath, 'utf-8')
      existingResults = JSON.parse(existingContent)
    } catch {
      // File doesn't exist or is invalid, start fresh
    }
    
    // Add new result
    existingResults.push(result)
    
    // Keep only the last 3 results to avoid large files
    if (existingResults.length > 3) {
      existingResults = existingResults.slice(-3)
    }
    
    // Save updated results
    await fs.writeFile(resultsPath, JSON.stringify(existingResults, null, 2))
  } catch (error) {
    console.warn('Failed to save optimized analysis results:', error)
  }
}
