import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processGymDataset, generateMockData } from '@/lib/data-processor';
import { generateSalesForecast } from '@/lib/ai/forecast';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const horizon = parseInt(searchParams.get('horizon') || '30');
    
    if (horizon < 1 || horizon > 365) {
      return NextResponse.json({
        success: false,
        message: 'Horizon must be between 1 and 365 days'
      }, { status: 400 });
    }
    
    const dataPath = path.join(process.cwd(), 'Dataset', 'Gym dataset.csv');
    
    let salesData;
    
    if (fs.existsSync(dataPath)) {
      const csvData = fs.readFileSync(dataPath, 'utf-8');
      const processed = processGymDataset(csvData);
      salesData = processed.sales;
    } else {
      // Fallback to mock data
      console.log('Gym dataset not found, using mock data');
      const mockData = generateMockData();
      salesData = mockData.sales;
    }
    
    // Generate forecast
    const forecast = generateSalesForecast(salesData, horizon);
    
    // Calculate summary statistics
    const totalPredicted = forecast.reduce((sum, point) => sum + point.predicted, 0);
    const avgDailyPredicted = totalPredicted / horizon;
    const avgConfidence = forecast.reduce((sum, point) => sum + (point.confidence || 0), 0) / horizon;
    
    return NextResponse.json({
      success: true,
      data: {
        forecast,
        summary: {
          horizon,
          totalPredicted: Math.round(totalPredicted),
          avgDailyPredicted: Math.round(avgDailyPredicted),
          avgConfidence: Math.round(avgConfidence * 100) / 100
        }
      },
      message: fs.existsSync(dataPath) ? 'Forecast generated from gym dataset' : 'Forecast generated from mock data - add gym dataset to /Dataset folder'
    });
  } catch (error) {
    console.error('Error generating forecast:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Error generating forecast',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
