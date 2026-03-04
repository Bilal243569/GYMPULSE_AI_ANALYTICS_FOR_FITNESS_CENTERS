import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { enhancedXGBoostPredictor } from '@/lib/ai/enhanced-xgboost-predictor'

export async function GET(request: NextRequest) {
  try {
    console.log('Starting enhanced sales analysis with XGBoost prediction for Dec 2024...')
    
    // Load the cleaned gym dataset
    const datasetPath = path.join(process.cwd(), 'Dataset', 'Cleaned_Gym_Dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    // Perform comprehensive sales analysis with enhanced predictor
    const analysisResult = await enhancedXGBoostPredictor.performEnhancedSalesAnalysis(csvContent)
    
    // Format the response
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
          model: 'XGBoost Regression'
        },
        actualResults: analysisResult.actualDecember2024 ? {
          actualSales: analysisResult.actualDecember2024.totalSales,
          formattedActual: analysisResult.actualDecember2024.formattedSales,
          transactionCount: analysisResult.actualDecember2024.transactionCount,
          avgTransactionValue: analysisResult.actualDecember2024.averageTransactionValue
        } : null,
        comparison: analysisResult.comparisonMetrics,
        modelPerformance: analysisResult.prediction.metrics ? {
          rmse: Math.round(analysisResult.prediction.metrics.rmse),
          mae: Math.round(analysisResult.prediction.metrics.mae),
          r2: parseFloat(analysisResult.prediction.metrics.r2.toFixed(4)),
          sampleSize: analysisResult.prediction.metrics.sampleSize
        } : null,
        monthlyTrends: analysisResult.trainingData.map(month => ({
          month: month.month,
          year: month.year,
          sales: month.totalSales,
          formattedSales: month.formattedSales,
          transactions: month.transactionCount,
          avgValue: month.averageTransactionValue
        }))
      },
      timestamp: new Date().toISOString()
    }
    
    // Save analysis results
    await saveAnalysisResults(response)
    
    console.log(`Analysis completed successfully. Predicted: PKR ${analysisResult.prediction.predictedSales.toLocaleString()}`)
    if (analysisResult.actualDecember2024) {
      console.log(`Actual Dec 2024: ${analysisResult.actualDecember2024.formattedSales}`)
      if (analysisResult.comparisonMetrics.predictionAccuracy) {
        console.log(`Prediction accuracy: ${analysisResult.comparisonMetrics.predictionAccuracy.toFixed(1)}%`)
      }
    }
    
    return NextResponse.json(response)
  } catch (error) {
    console.error('Enhanced Sales Analysis Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `Sales analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      },
      { status: 500 }
    )
  }
}

async function saveAnalysisResults(result: any) {
  try {
    const resultsPath = path.join(process.cwd(), 'reports', 'enhanced_sales_analysis.json')
    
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
    
    // Keep only the last 5 results to avoid large files
    if (existingResults.length > 5) {
      existingResults = existingResults.slice(-5)
    }
    
    // Save updated results
    await fs.writeFile(resultsPath, JSON.stringify(existingResults, null, 2))
  } catch (error) {
    console.warn('Failed to save analysis results:', error)
  }
}
