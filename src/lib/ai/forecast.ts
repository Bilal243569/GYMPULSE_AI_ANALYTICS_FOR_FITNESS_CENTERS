import { SalesRecord, ForecastPoint } from '../types';

/**
 * Simple forecasting utilities for sales prediction
 * TODO: Replace with actual ML models (Random Forest, Linear Regression, XGBoost)
 */

export function generateSalesForecast(
  salesData: SalesRecord[],
  horizon: number = 30
): ForecastPoint[] {
  console.log(`Generating forecast for ${horizon} days from ${salesData.length} sales records`);
  
  // Simple moving average baseline - replace with ML model
  const dailySales = aggregateDailySales(salesData);
  const movingAverage = calculateMovingAverage(dailySales, 7);
  
  const forecast: ForecastPoint[] = [];
  const lastDate = new Date(Math.max(...dailySales.map(d => new Date(d.date).getTime())));
  
  for (let i = 1; i <= horizon; i++) {
    const forecastDate = new Date(lastDate);
    forecastDate.setDate(lastDate.getDate() + i);
    
    // Simple trend calculation - replace with sophisticated ML prediction
    const trend = calculateTrend(dailySales.slice(-14));
    const seasonality = calculateSeasonality(dailySales, forecastDate);
    const predicted = movingAverage + trend * i + seasonality;
    
    forecast.push({
      date: forecastDate.toISOString().split('T')[0],
      predicted: Math.max(0, predicted),
      confidence: 0.85 // Mock confidence - replace with model uncertainty
    });
  }
  
  console.log(`Generated ${forecast.length} forecast points for ${horizon} days`);
  return forecast;
}

export function aggregateDailySales(salesData: SalesRecord[]): { date: string; sales: number }[] {
  const dailyMap = new Map<string, number>();
  
  salesData.forEach(record => {
    const date = record.date;
    const current = dailyMap.get(date) || 0;
    dailyMap.set(date, current + record.totalAmount);
  });
  
  return Array.from(dailyMap.entries())
    .map(([date, sales]) => ({ date, sales }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function calculateMovingAverage(data: { date: string; sales: number }[], window: number): number {
  if (data.length === 0) return 0;
  const recent = data.slice(-window);
  const sum = recent.reduce((acc, item) => acc + item.sales, 0);
  return sum / recent.length;
}

function calculateTrend(data: { date: string; sales: number }[]): number {
  if (data.length < 2) return 0;
  
  // Simple linear trend
  const n = data.length;
  const sumX = data.reduce((sum, _, i) => sum + i, 0);
  const sumY = data.reduce((sum, item) => sum + item.sales, 0);
  const sumXY = data.reduce((sum, item, i) => sum + i * item.sales, 0);
  const sumXX = data.reduce((sum, _, i) => sum + i * i, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  return slope || 0;
}

function calculateSeasonality(data: { date: string; sales: number }[], forecastDate: Date): number {
  // Simple day-of-week seasonality
  const dayOfWeek = forecastDate.getDay();
  const dayData = data.filter(d => new Date(d.date).getDay() === dayOfWeek);
  
  if (dayData.length === 0) return 0;
  
  const average = dayData.reduce((sum, item) => sum + item.sales, 0) / dayData.length;
  const overall = data.reduce((sum, item) => sum + item.sales, 0) / data.length;
  
  return average - overall;
}

/**
 * Placeholder for ML model integration
 * TODO: Implement actual model loading and prediction
 */
export class MLForecastModel {
  private modelType: 'random_forest' | 'linear_regression' | 'xgboost';
  
  constructor(modelType: 'random_forest' | 'linear_regression' | 'xgboost') {
    this.modelType = modelType;
  }
  
  async predict(features: number[]): Promise<number> {
    // TODO: Load and use actual trained model
    console.log(`Predicting with ${this.modelType} model...`);
    return 0; // Placeholder
  }
  
  async getFeatureImportance(): Promise<{ feature: string; importance: number }[]> {
    // TODO: Return actual feature importance from trained model
    return [];
  }
}
