import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processGymDataset, generateMockData } from '@/lib/data-processor';

export async function GET() {
  try {
    const dataPath = path.join(process.cwd(), 'Dataset', 'Gym dataset.csv');
    
    let data;
    
    if (fs.existsSync(dataPath)) {
      const csvData = fs.readFileSync(dataPath, 'utf-8');
      const processed = processGymDataset(csvData);
      data = processed.attendance;
    } else {
      // Fallback to mock data
      console.log('Gym dataset not found, using mock data');
      const mockData = generateMockData();
      data = mockData.attendance;
    }
    
    // Sort by date (newest first)
    data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return NextResponse.json({
      success: true,
      data,
      message: fs.existsSync(dataPath) ? 'Data loaded from gym dataset' : 'Using mock data - add gym dataset to /Dataset folder'
    });
  } catch (error) {
    console.error('Error loading attendance data:', error);
    
    // Return mock data on error
    const mockData = generateMockData();
    return NextResponse.json({
      success: false,
      data: mockData.attendance,
      message: 'Error loading dataset, using mock data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
