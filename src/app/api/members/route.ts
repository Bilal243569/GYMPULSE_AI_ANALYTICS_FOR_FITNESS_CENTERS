import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processGymDataset, generateMockData } from '@/lib/data-processor';
import { calculateMemberRisk } from '@/lib/ai/risk';

export async function GET() {
  try {
    const dataPath = path.join(process.cwd(), 'Dataset', 'Gym dataset.csv');
    
    let members, attendance;
    
    if (fs.existsSync(dataPath)) {
      const csvData = fs.readFileSync(dataPath, 'utf-8');
      const processed = processGymDataset(csvData);
      members = processed.members;
      attendance = processed.attendance;
    } else {
      // Fallback to mock data
      console.log('Gym dataset not found, using mock data');
      const mockData = generateMockData();
      members = mockData.members;
      attendance = mockData.attendance;
    }
    
    // Calculate updated risk levels with more realistic status assignment
    const membersWithRisk = members.map(member => {
      const memberAttendance = attendance.filter(a => a.memberId === member.id);
      const riskLevel = calculateMemberRisk(member, memberAttendance);
      
      // Update member status based on risk and last visit - more realistic thresholds
      const daysSinceLastVisit = Math.floor(
        (Date.now() - new Date(member.lastVisit).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      let status: 'Active' | 'Inactive' | 'At-Risk' = 'Active';
      
      // More realistic status assignment for gym members
      if (daysSinceLastVisit > 60) {
        status = 'Inactive';  // 2+ months without visit
      } else if (daysSinceLastVisit > 30 || riskLevel === 'High') {
        status = 'At-Risk';   // 1+ month or high risk
      } else {
        status = 'Active';    // Recent activity
      }
      
      return {
        ...member,
        riskLevel,
        status,
        attendanceCount: memberAttendance.filter(a => a.attended).length
      };
    });
    
    return NextResponse.json({
      success: true,
      data: membersWithRisk,
      message: fs.existsSync(dataPath) ? 'Data loaded from gym dataset' : 'Using mock data - add gym dataset to /Dataset folder'
    });
  } catch (error) {
    console.error('Error loading members data:', error);
    
    // Return mock data on error
    const mockData = generateMockData();
    return NextResponse.json({
      success: false,
      data: mockData.members,
      message: 'Error loading dataset, using mock data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
