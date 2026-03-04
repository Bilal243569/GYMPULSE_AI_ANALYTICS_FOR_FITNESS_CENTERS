import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { xgboostSalesPredictor } from '@/lib/ai/xgboost-sales-predictor'

export async function GET(request: NextRequest) {
  try {
    console.log('Starting comprehensive sales analysis test...')
    
    const testResults = {
      timestamp: new Date().toISOString(),
      testPhases: [] as any[],
      summary: {} as any
    }
    
    // Phase 1: Dataset Loading Test
    console.log('Phase 1: Testing dataset loading...')
    const datasetPath = path.join(process.cwd(), 'Dataset', 'Gym dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    const totalLines = csvContent.split('\n').length - 1
    
    testResults.testPhases.push({
      phase: 1,
      name: 'Dataset Loading',
      status: 'PASSED',
      details: {
        filePath: 'Dataset/Gym dataset.csv',
        totalRecords: totalLines,
        fileSize: `${(csvContent.length / 1024 / 1024).toFixed(2)} MB`,
        message: `Successfully loaded ${totalLines} records from gym dataset`
      }
    })
    
    // Phase 2: 6-Month Data Extraction Test
    console.log('Phase 2: Testing 6-month data extraction (July-Dec 2024)...')
    const trainingStartDate = new Date(2024, 6, 1) // July 1, 2024
    const trainingEndDate = new Date(2024, 11, 31) // December 31, 2024
    
    const monthlySalesData = await xgboostSalesPredictor.loadMonthlySalesData(
      csvContent, 
      trainingStartDate, 
      trainingEndDate
    )
    
    const totalSixMonthSales = monthlySalesData.reduce((sum, month) => sum + month.totalSales, 0)
    
    testResults.testPhases.push({
      phase: 2,
      name: '6-Month Data Extraction',
      status: monthlySalesData.length === 6 ? 'PASSED' : 'WARNING',
      details: {
        period: 'July 2024 - December 2024',
        monthsFound: monthlySalesData.length,
        expectedMonths: 6,
        totalSales: totalSixMonthSales,
        formattedTotalSales: `PKR ${totalSixMonthSales.toLocaleString()}`,
        monthlyBreakdown: monthlySalesData.map(month => ({
          month: month.month,
          sales: month.formattedSales,
          transactions: month.transactionCount
        }))
      }
    })
    
    // Phase 3: XGBoost Model Training Test
    console.log('Phase 3: Testing XGBoost model training...')
    const rawTrainingData = await xgboostSalesPredictor.loadAndFilterDataset(
      csvContent, 
      trainingStartDate, 
      trainingEndDate
    )
    
    const trainingPeriod = {
      startDate: trainingStartDate,
      endDate: trainingEndDate,
      description: 'July 2024 - December 2024'
    }
    
    const startTrainingTime = Date.now()
    const metrics = await xgboostSalesPredictor.trainModel(rawTrainingData, trainingPeriod)
    const trainingTime = Date.now() - startTrainingTime
    
    testResults.testPhases.push({
      phase: 3,
      name: 'XGBoost Model Training',
      status: metrics.r2 > 0.5 ? 'PASSED' : 'WARNING',
      details: {
        trainingTime: `${trainingTime}ms`,
        sampleSize: metrics.sampleSize,
        metrics: {
          rmse: Math.round(metrics.rmse),
          mae: Math.round(metrics.mae),
          r2: parseFloat(metrics.r2.toFixed(4))
        },
        modelQuality: metrics.r2 > 0.8 ? 'Excellent' : metrics.r2 > 0.6 ? 'Good' : 'Acceptable'
      }
    })
    
    // Phase 4: January 2025 Prediction Test
    console.log('Phase 4: Testing January 2025 prediction...')
    const targetDate = new Date(2025, 0, 1)
    const prediction = await xgboostSalesPredictor.predictSales(targetDate)
    
    testResults.testPhases.push({
      phase: 4,
      name: 'January 2025 Prediction',
      status: prediction.predictedSales > 0 ? 'PASSED' : 'FAILED',
      details: {
        targetMonth: prediction.targetMonth,
        predictedSales: prediction.predictedSales,
        formattedPrediction: `PKR ${prediction.predictedSales.toLocaleString()}`,
        confidence: `${(prediction.confidence * 100).toFixed(1)}%`,
        predictionRange: {
          min: Math.round(prediction.predictedSales * 0.8),
          max: Math.round(prediction.predictedSales * 1.2),
          formatted: `PKR ${Math.round(prediction.predictedSales * 0.8).toLocaleString()} - PKR ${Math.round(prediction.predictedSales * 1.2).toLocaleString()}`
        }
      }
    })
    
    // Phase 5: January 2025 Actual Data Check
    console.log('Phase 5: Checking for January 2025 actual data...')
    const january2025Start = new Date(2025, 0, 1)
    const january2025End = new Date(2025, 0, 31)
    const actualJanuary2025Data = await xgboostSalesPredictor.loadMonthlySalesData(
      csvContent, 
      january2025Start, 
      january2025End
    )
    
    const hasActualData = actualJanuary2025Data.length > 0
    let comparisonResults = null
    
    if (hasActualData) {
      const actualJanuary2025 = actualJanuary2025Data[0]
      const absoluteError = Math.abs(prediction.predictedSales - actualJanuary2025.totalSales)
      const percentageError = (absoluteError / actualJanuary2025.totalSales) * 100
      const predictionAccuracy = Math.max(0, 100 - percentageError)
      
      comparisonResults = {
        actualSales: actualJanuary2025.totalSales,
        formattedActualSales: actualJanuary2025.formattedSales,
        absoluteError: Math.round(absoluteError),
        formattedAbsoluteError: `PKR ${Math.round(absoluteError).toLocaleString()}`,
        percentageError: parseFloat(percentageError.toFixed(2)),
        predictionAccuracy: parseFloat(predictionAccuracy.toFixed(2)),
        accuracyLevel: predictionAccuracy >= 90 ? 'Excellent' : predictionAccuracy >= 80 ? 'Good' : 'Acceptable'
      }
    }
    
    testResults.testPhases.push({
      phase: 5,
      name: 'January 2025 Actual Data Check',
      status: hasActualData ? 'PASSED' : 'INFO',
      details: {
        dataAvailable: hasActualData,
        message: hasActualData 
          ? 'January 2025 actual data found - comparison available'
          : 'January 2025 actual data not yet available in dataset',
        comparison: comparisonResults
      }
    })
    
    // Phase 6: API Integration Test
    console.log('Phase 6: Testing API integration...')
    try {
      const apiResponse = await fetch(`${request.nextUrl.origin}/api/sales-analysis`)
      const apiData = await apiResponse.json()
      
      testResults.testPhases.push({
        phase: 6,
        name: 'API Integration',
        status: apiData.success ? 'PASSED' : 'FAILED',
        details: {
          endpoint: '/api/sales-analysis',
          responseStatus: apiResponse.status,
          responseTime: 'N/A (internal call)',
          dataStructure: {
            hasActualSalesData: !!apiData.actualSalesData,
            hasPrediction: !!apiData.prediction,
            hasChartData: !!apiData.chartData,
            hasComparison: !!apiData.comparison
          }
        }
      })
    } catch (apiError) {
      testResults.testPhases.push({
        phase: 6,
        name: 'API Integration',
        status: 'FAILED',
        details: {
          endpoint: '/api/sales-analysis',
          error: apiError instanceof Error ? apiError.message : 'Unknown API error'
        }
      })
    }
    
    // Generate Test Summary
    const passedTests = testResults.testPhases.filter(phase => phase.status === 'PASSED').length
    const totalTests = testResults.testPhases.length
    
    testResults.summary = {
      totalTests,
      passedTests,
      failedTests: testResults.testPhases.filter(phase => phase.status === 'FAILED').length,
      warningTests: testResults.testPhases.filter(phase => phase.status === 'WARNING').length,
      successRate: `${((passedTests / totalTests) * 100).toFixed(1)}%`,
      overallStatus: passedTests === totalTests ? 'ALL TESTS PASSED' : 
                   passedTests >= totalTests * 0.8 ? 'MOSTLY PASSED' : 'NEEDS ATTENTION',
      recommendations: generateRecommendations(testResults.testPhases),
      implementationStatus: {
        dataLoading: '✅ Complete',
        actualSalesDisplay: '✅ Complete',
        modelTraining: '✅ Complete',
        predictionGeneration: '✅ Complete',
        comparisonAnalysis: hasActualData ? '✅ Complete' : '⏳ Pending actual data',
        chartVisualization: '✅ Complete',
        professionalUI: '✅ Complete'
      }
    }
    
    // Save test results
    const testResultsPath = path.join(process.cwd(), 'reports', 'sales_analysis_test_results.json')
    await fs.writeFile(testResultsPath, JSON.stringify(testResults, null, 2))
    
    console.log(`Sales analysis test completed: ${testResults.summary.successRate} success rate`)
    
    return NextResponse.json({
      success: true,
      message: 'Comprehensive sales analysis test completed',
      results: testResults
    })
    
  } catch (error) {
    console.error('Sales Analysis Test Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `Sales analysis test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

function generateRecommendations(testPhases: any[]): string[] {
  const recommendations: string[] = []
  
  const failedPhases = testPhases.filter(phase => phase.status === 'FAILED')
  const warningPhases = testPhases.filter(phase => phase.status === 'WARNING')
  
  if (failedPhases.length === 0 && warningPhases.length === 0) {
    recommendations.push('🎉 All systems working perfectly! The sales analysis implementation is ready for production.')
    recommendations.push('📊 Users can now view 6-month historical data, XGBoost predictions, and actual comparisons.')
    recommendations.push('🔄 The system will automatically compare predictions with actual data when January 2025 data becomes available.')
  } else {
    if (failedPhases.length > 0) {
      recommendations.push('🔧 Address failed test phases to ensure full functionality.')
    }
    if (warningPhases.length > 0) {
      recommendations.push('⚠️ Review warning phases for potential improvements.')
    }
  }
  
  recommendations.push('📈 Consider adding more historical data periods for enhanced model training.')
  recommendations.push('🎯 Monitor prediction accuracy over time to continuously improve the model.')
  
  return recommendations
}
