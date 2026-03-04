import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { advancedAnalyticsEngine } from '@/lib/ai/advanced-analytics'

export async function GET(request: NextRequest) {
  try {
    // Load the dataset
    const datasetPath = path.join(process.cwd(), 'data', 'gym_dataset.csv')
    const csvContent = await fs.readFile(datasetPath, 'utf-8')
    
    // Initialize analytics engine
    await advancedAnalyticsEngine.initialize(csvContent)
    
    // Generate comprehensive analytics
    const analytics = advancedAnalyticsEngine.generateAdvancedAnalytics()
    
    return NextResponse.json({
      success: true,
      analytics,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Analytics API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate analytics' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { csvData } = body
    
    if (!csvData) {
      return NextResponse.json(
        { success: false, error: 'CSV data is required' },
        { status: 400 }
      )
    }
    
    // Initialize with provided data
    await advancedAnalyticsEngine.initialize(csvData)
    
    // Generate analytics
    const analytics = advancedAnalyticsEngine.generateAdvancedAnalytics()
    
    return NextResponse.json({
      success: true,
      analytics,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Analytics POST API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process analytics' },
      { status: 500 }
    )
  }
}
