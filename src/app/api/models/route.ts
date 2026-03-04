import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { mlModelTrainer, ModelTrainingData } from '@/lib/ai/ml-models'
import { datasetAnalyzer } from '@/lib/ai/dataset-analyzer'

export async function GET(request: NextRequest) {
  try {
    // Load existing model metrics
    const metricsPath = path.join(process.cwd(), 'data', 'model_metrics.json')
    const existingMetrics = await fs.readFile(metricsPath, 'utf-8')
    
    return NextResponse.json({
      success: true,
      models: JSON.parse(existingMetrics),
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Models API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to load model metrics' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { retrain = false } = body
    
    if (!retrain) {
      // Return existing metrics
      const metricsPath = path.join(process.cwd(), 'data', 'model_metrics.json')
      const existingMetrics = await fs.readFile(metricsPath, 'utf-8')
      
      return NextResponse.json({
        success: true,
        models: JSON.parse(existingMetrics),
        message: 'Returning existing model metrics',
        timestamp: new Date().toISOString()
      })
    }
    
    // Load and clean dataset
    const datasetPath = path.join(process.cwd(), 'data', 'gym_dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    await datasetAnalyzer.loadDataset(csvContent)
    const cleanedDataset = datasetAnalyzer.cleanDataset()
    
    // Prepare training data
    const trainingData = prepareModelTrainingData(cleanedDataset.data)
    
    // Train models
    const modelMetrics = mlModelTrainer.trainAllModels(trainingData)
    
    // Save updated metrics
    const metricsPath = path.join(process.cwd(), 'data', 'model_metrics.json')
    await fs.writeFile(metricsPath, JSON.stringify(modelMetrics, null, 2))
    
    return NextResponse.json({
      success: true,
      models: modelMetrics,
      message: 'Models retrained successfully',
      dataQuality: cleanedDataset.qualityReport,
      cleaningActions: cleanedDataset.cleaningActions,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Models POST API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to train models' },
      { status: 500 }
    )
  }
}

function prepareModelTrainingData(data: any[]): ModelTrainingData {
  // Group data by month for time series prediction
  const monthlyData = data.reduce((acc, row) => {
    const date = new Date(row.DATE)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    
    if (!acc[monthKey]) {
      acc[monthKey] = {
        totalRevenue: 0,
        memberCount: 0,
        newMembers: 0,
        avgTransaction: 0,
        cashPercentage: 0,
        cardPercentage: 0,
        chequePercentage: 0
      }
    }
    
    acc[monthKey].totalRevenue += row.TOTAL_AMOUNT || 0
    acc[monthKey].memberCount += 1
    if (row.NEW_EXT === 'NEW') acc[monthKey].newMembers += 1
    
    return acc
  }, {} as Record<string, any>)
  
  // Convert to arrays and calculate additional features
  const monthlyArray = Object.values(monthlyData).map((month: any) => {
    month.avgTransaction = month.totalRevenue / month.memberCount
    return month
  }).sort((a: any, b: any) => a.month?.localeCompare(b.month))
  
  // Prepare features and targets for ML
  const features: number[][] = []
  const targets: number[] = []
  
  for (let i = 0; i < monthlyArray.length - 1; i++) {
    const month = monthlyArray[i]
    const nextMonth = monthlyArray[i + 1]
    
    // Features: current month metrics + trend indicators
    const feature = [
      month.totalRevenue,
      month.memberCount,
      month.newMembers,
      month.avgTransaction,
      i, // time index
      i > 0 ? (month.totalRevenue - monthlyArray[i-1].totalRevenue) / monthlyArray[i-1].totalRevenue : 0, // growth rate
      Math.sin(2 * Math.PI * (i % 12) / 12), // seasonal component
      Math.cos(2 * Math.PI * (i % 12) / 12)  // seasonal component
    ]
    
    features.push(feature)
    targets.push(nextMonth.totalRevenue)
  }
  
  return {
    features,
    targets,
    featureNames: [
      'Total Revenue',
      'Member Count', 
      'New Members',
      'Avg Transaction',
      'Time Index',
      'Growth Rate',
      'Seasonal Sin',
      'Seasonal Cos'
    ]
  }
}
