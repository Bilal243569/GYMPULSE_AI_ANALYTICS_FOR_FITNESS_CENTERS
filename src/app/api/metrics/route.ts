import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { generateMockModelMetrics } from '@/lib/ai/metrics';

export async function GET() {
  try {
    const metricsPath = path.join(process.cwd(), 'data', 'model_metrics.json');
    
    let data;
    
    if (fs.existsSync(metricsPath)) {
      const jsonData = fs.readFileSync(metricsPath, 'utf-8');
      data = JSON.parse(jsonData);
    } else {
      // Generate mock metrics
      console.log('Model metrics file not found, using mock data');
      data = generateMockModelMetrics();
    }
    
    return NextResponse.json({
      success: true,
      data,
      message: fs.existsSync(metricsPath) ? 'Metrics loaded from file' : 'Using mock metrics - add model_metrics.json to /data folder'
    });
  } catch (error) {
    console.error('Error loading model metrics:', error);
    
    // Return mock data on error
    const mockData = generateMockModelMetrics();
    return NextResponse.json({
      success: false,
      data: mockData,
      message: 'Error loading metrics file, using mock data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
