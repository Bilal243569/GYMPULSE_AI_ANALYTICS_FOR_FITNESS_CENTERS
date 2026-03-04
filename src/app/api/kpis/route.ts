import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processGymDataset, generateMockData } from '@/lib/data-processor';
import { generateSalesForecast } from '@/lib/ai/forecast';

export async function GET() {
  try {
    const dataPath = path.join(process.cwd(), 'Dataset', 'Cleaned_Gym_Dataset.csv');
    
    let salesData, membersData;
    
    if (fs.existsSync(dataPath)) {
      const csvData = fs.readFileSync(dataPath, 'utf-8');
      const processed = processGymDataset(csvData);
      salesData = processed.sales;
      membersData = processed.members;
    } else {
      // Fallback to mock data
      console.log('Gym dataset not found, using mock data');
      const mockData = generateMockData();
      salesData = mockData.sales;
      membersData = mockData.members;
    }
    
    // Calculate current month sales
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthSales = salesData
      .filter(sale => new Date(sale.date) >= currentMonthStart)
      .reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    // Calculate last month for comparison
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const lastMonthSales = salesData
      .filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate >= lastMonthStart && saleDate <= lastMonthEnd;
      })
      .reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    // Calculate forecasted sales for next 30 days
    const forecast = generateSalesForecast(salesData, 30);
    const forecastedSales = forecast.reduce((sum, point) => sum + point.predicted, 0);
    
    // Member statistics
    const activeMembers = membersData.filter(member => member.status === 'Active').length;
    const atRiskMembers = membersData.filter(member => 
      member.status === 'At-Risk' || member.riskLevel === 'High'
    ).length;
    
    // Calculate growth rates
    const salesGrowth = lastMonthSales > 0 
      ? ((currentMonthSales - lastMonthSales) / lastMonthSales) * 100
      : 0;
    
    // Member growth (approximate based on join dates)
    const thisMonthMembers = membersData.filter(member => {
      const joinDate = new Date(member.joinDate);
      return joinDate >= currentMonthStart;
    }).length;
    
    const lastMonthMembers = membersData.filter(member => {
      const joinDate = new Date(member.joinDate);
      return joinDate >= lastMonthStart && joinDate <= lastMonthEnd;
    }).length;
    
    const memberGrowth = lastMonthMembers > 0 
      ? ((thisMonthMembers - lastMonthMembers) / lastMonthMembers) * 100
      : 0;
    
    const kpis = {
      totalSales: Math.round(currentMonthSales),
      forecastedSales: Math.round(forecastedSales),
      activeMembers,
      atRiskMembers,
      salesGrowth: Math.round(salesGrowth * 10) / 10,
      memberGrowth: Math.round(memberGrowth * 10) / 10,
      totalMembers: membersData.length,
      averageSpendPerMember: Math.round(currentMonthSales / (activeMembers || 1))
    };
    
    return NextResponse.json({
      success: true,
      data: kpis,
      message: fs.existsSync(dataPath) ? 'KPIs calculated from gym dataset' : 'KPIs calculated from mock data - add gym dataset to /Dataset folder'
    });
  } catch (error) {
    console.error('Error calculating KPIs:', error);
    
    // Return basic mock KPIs on error
    const mockKpis = {
      totalSales: 450000,
      forecastedSales: 520000,
      activeMembers: 125,
      atRiskMembers: 18,
      salesGrowth: 12.5,
      memberGrowth: 8.3,
      totalMembers: 150,
      averageSpendPerMember: 3600
    };
    
    return NextResponse.json({
      success: false,
      data: mockKpis,
      message: 'Error calculating KPIs, using mock data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
