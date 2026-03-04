import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { xgboostSalesPredictor, TrainingPeriod } from '@/lib/ai/xgboost-sales-predictor'

export async function GET(request: NextRequest) {
  try {
    console.log('Starting XGBoost model test...')
    
    // Load the dataset
    const datasetPath = path.join(process.cwd(), 'Dataset', 'Gym dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    // Test for January 2025 prediction
    const targetYear = 2025
    const targetMonth = 1
    
    // Define training period (July-December 2024)
    const trainingPeriod: TrainingPeriod = {
      startDate: new Date(2024, 6, 1), // July 1, 2024
      endDate: new Date(2024, 11, 31), // December 31, 2024
      description: 'July 2024 - December 2024'
    }
    
    console.log(`Training period: ${trainingPeriod.startDate.toISOString().split('T')[0]} to ${trainingPeriod.endDate.toISOString().split('T')[0]}`)
    
    // Step 1: Load and filter training data
    const trainingData = await xgboostSalesPredictor.loadAndFilterDataset(
      csvContent, 
      trainingPeriod.startDate, 
      trainingPeriod.endDate
    )
    
    if (trainingData.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No training data found for the specified period',
        trainingPeriod
      }, { status: 400 })
    }
    
    console.log(`Loaded ${trainingData.length} training records`)
    
    // Step 2: Train the model
    const startTime = Date.now()
    const metrics = await xgboostSalesPredictor.trainModel(trainingData, trainingPeriod)
    const trainingTime = Date.now() - startTime
    
    console.log(`Model training completed in ${trainingTime}ms`)
    console.log(`Metrics - RMSE: ${metrics.rmse.toFixed(2)}, MAE: ${metrics.mae.toFixed(2)}, R²: ${metrics.r2.toFixed(4)}`)
    
    // Step 3: Make prediction for January 2025
    const targetDate = new Date(targetYear, targetMonth - 1, 1)
    const prediction = await xgboostSalesPredictor.predictSales(targetDate)
    
    console.log(`Prediction for ${prediction.targetMonth}: PKR ${prediction.predictedSales.toLocaleString()}`)
    
    // Step 4: Test flexibility for January 2026 prediction
    const trainingPeriod2026: TrainingPeriod = {
      startDate: new Date(2025, 6, 1), // July 1, 2025
      endDate: new Date(2025, 11, 31), // December 31, 2025
      description: 'July 2025 - December 2025'
    }
    
    // For testing purposes, we'll simulate having 2025 data by using 2024 data
    // In a real scenario, this would use actual 2025 data
    const simulatedTrainingData2026 = trainingData.map(record => ({
      ...record,
      date: new Date(record.date.getFullYear() + 1, record.date.getMonth(), record.date.getDate()),
      year: record.year + 1
    }))
    
    const metrics2026 = await xgboostSalesPredictor.trainModel(simulatedTrainingData2026, trainingPeriod2026)
    const targetDate2026 = new Date(2026, 0, 1) // January 2026
    const prediction2026 = await xgboostSalesPredictor.predictSales(targetDate2026)
    
    // Prepare comprehensive test results
    const testResults = {
      success: true,
      message: 'XGBoost model test completed successfully',
      timestamp: new Date().toISOString(),
      trainingTime: `${trainingTime}ms`,
      
      // January 2025 Prediction
      prediction2025: {
        targetMonth: prediction.targetMonth,
        predictedSales: prediction.predictedSales,
        predictedSalesPKR: `PKR ${prediction.predictedSales.toLocaleString()}`,
        confidence: prediction.confidence,
        trainingPeriod: trainingPeriod.description,
        metrics: {
          rmse: Math.round(metrics.rmse),
          mae: Math.round(metrics.mae),
          r2: parseFloat(metrics.r2.toFixed(4)),
          sampleSize: metrics.sampleSize
        }
      },
      
      // January 2026 Prediction (demonstrating flexibility)
      prediction2026: {
        targetMonth: prediction2026.targetMonth,
        predictedSales: prediction2026.predictedSales,
        predictedSalesPKR: `PKR ${prediction2026.predictedSales.toLocaleString()}`,
        confidence: prediction2026.confidence,
        trainingPeriod: trainingPeriod2026.description,
        metrics: {
          rmse: Math.round(metrics2026.rmse),
          mae: Math.round(metrics2026.mae),
          r2: parseFloat(metrics2026.r2.toFixed(4)),
          sampleSize: metrics2026.sampleSize
        }
      },
      
      // Dataset Information
      datasetInfo: {
        totalRecordsInDataset: csvContent.split('\n').length - 1,
        trainingRecords2025: trainingData.length,
        trainingRecords2026: simulatedTrainingData2026.length,
        dateRange: {
          firstRecord: trainingData[0]?.date.toISOString().split('T')[0],
          lastRecord: trainingData[trainingData.length - 1]?.date.toISOString().split('T')[0]
        }
      },
      
      // Model Performance Summary
      performanceSummary: {
        jan2025: {
          accuracy: metrics.r2 > 0.8 ? 'Excellent' : metrics.r2 > 0.6 ? 'Good' : 'Moderate',
          reliability: metrics.r2 >= 0.7 ? 'High' : 'Medium'
        },
        jan2026: {
          accuracy: metrics2026.r2 > 0.8 ? 'Excellent' : metrics2026.r2 > 0.6 ? 'Good' : 'Moderate',
          reliability: metrics2026.r2 >= 0.7 ? 'High' : 'Medium'
        }
      }
    }
    
    // Save test results
    const testResultsPath = path.join(process.cwd(), 'reports', 'xgboost_test_results.json')
    await fs.writeFile(testResultsPath, JSON.stringify(testResults, null, 2))
    
    console.log('XGBoost model test completed successfully!')
    
    return NextResponse.json(testResults)
    
  } catch (error) {
    console.error('XGBoost Test Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `XGBoost test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
