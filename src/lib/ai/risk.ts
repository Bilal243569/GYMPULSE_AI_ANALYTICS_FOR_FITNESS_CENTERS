import { Member, RiskLevel, ChurnPrediction, AttendanceEntry } from '../types';

/**
 * Risk assessment and churn prediction utilities
 * TODO: Replace rule-based logic with ML churn scoring models
 */

export function calculateMemberRisk(
  member: Member,
  attendanceData: AttendanceEntry[]
): RiskLevel {
  const riskFactors = assessRiskFactors(member, attendanceData);
  const riskScore = calculateRiskScore(riskFactors);
  
  if (riskScore >= 0.7) return 'High';
  if (riskScore >= 0.4) return 'Medium';
  return 'Low';
}

export function assessRiskFactors(
  member: Member,
  attendanceData: AttendanceEntry[]
): { factor: string; weight: number; score: number }[] {
  const factors = [];
  const memberAttendance = attendanceData.filter(a => a.memberId === member.id);
  
  // Last visit recency
  const daysSinceLastVisit = Math.floor(
    (Date.now() - new Date(member.lastVisit).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  factors.push({
    factor: 'Days since last visit',
    weight: 0.3,
    score: Math.min(daysSinceLastVisit / 30, 1) // Normalize to 0-1
  });
  
  // Attendance frequency
  const recentAttendance = memberAttendance
    .filter(a => {
      const entryDate = new Date(a.date);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return entryDate >= thirtyDaysAgo;
    });
  
  const attendanceRate = recentAttendance.length / 30; // Expected visits per day
  factors.push({
    factor: 'Attendance frequency',
    weight: 0.25,
    score: Math.max(0, 1 - attendanceRate * 10) // Assuming 3 visits per week is good
  });
  
  // Membership duration
  const membershipDays = Math.floor(
    (Date.now() - new Date(member.joinDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  factors.push({
    factor: 'Membership age',
    weight: 0.15,
    score: membershipDays < 90 ? 0.6 : 0.2 // New members higher risk
  });
  
  // Payment behavior (based on total spent vs membership type)
  const expectedSpending = getExpectedSpending(member.membershipType, membershipDays);
  const spendingRatio = member.totalSpent / expectedSpending;
  
  factors.push({
    factor: 'Payment consistency',
    weight: 0.2,
    score: spendingRatio < 0.8 ? 0.8 : 0.1
  });
  
  // Engagement trend
  const engagementTrend = calculateEngagementTrend(memberAttendance);
  factors.push({
    factor: 'Engagement trend',
    weight: 0.1,
    score: engagementTrend < 0 ? Math.abs(engagementTrend) : 0
  });
  
  return factors;
}

function calculateRiskScore(factors: { factor: string; weight: number; score: number }[]): number {
  return factors.reduce((total, factor) => total + factor.weight * factor.score, 0);
}

function getExpectedSpending(membershipType: string, days: number): number {
  const monthlyRates: Record<string, number> = {
    'GYM': 12000,
    'PT': 25000,
    'GYM + POOL': 20000,
    'D/W': 1500
  };
  
  const monthlyRate = monthlyRates[membershipType] || 15000;
  return (monthlyRate * days) / 30;
}

function calculateEngagementTrend(attendance: AttendanceEntry[]): number {
  if (attendance.length < 14) return 0;
  
  const sorted = attendance.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const midpoint = Math.floor(sorted.length / 2);
  
  const firstHalf = sorted.slice(0, midpoint).filter(a => a.attended).length;
  const secondHalf = sorted.slice(midpoint).filter(a => a.attended).length;
  
  return (secondHalf - firstHalf) / midpoint; // Positive = improving, negative = declining
}

export function generateChurnPrediction(
  member: Member,
  attendanceData: AttendanceEntry[]
): ChurnPrediction {
  const riskFactors = assessRiskFactors(member, attendanceData);
  const riskScore = calculateRiskScore(riskFactors);
  
  // TODO: Replace with actual ML model prediction
  const churnProbability = Math.min(riskScore * 1.2, 0.95);
  
  const recommendedActions = generateRecommendations(member, riskFactors);
  
  return {
    memberId: member.id,
    churnProbability,
    riskFactors: riskFactors
      .filter(f => f.score > 0.5)
      .map(f => f.factor),
    recommendedActions
  };
}

function generateRecommendations(
  member: Member,
  riskFactors: { factor: string; weight: number; score: number }[]
): string[] {
  const recommendations: string[] = [];
  const riskScore = calculateRiskScore(riskFactors);
  
  if (riskScore >= 0.7) {
    recommendations.push('Offer 20% discount on next membership renewal');
    recommendations.push('Schedule personal consultation with fitness advisor');
    recommendations.push('Send motivational content and success stories');
  } else if (riskScore >= 0.4) {
    recommendations.push('Offer complimentary personal training session');
    recommendations.push('Invite to group fitness challenges');
    recommendations.push('Send workout tips and nutrition advice');
  } else {
    recommendations.push('Send appreciation email with loyalty rewards');
    recommendations.push('Invite to refer friends with incentives');
    recommendations.push('Share advanced workout programs');
  }
  
  // Specific recommendations based on risk factors
  const highRiskFactors = riskFactors.filter(f => f.score > 0.6);
  
  highRiskFactors.forEach(factor => {
    switch (factor.factor) {
      case 'Days since last visit':
        recommendations.push('Send "We miss you" email with facility updates');
        break;
      case 'Attendance frequency':
        recommendations.push('Suggest flexible workout schedules');
        break;
      case 'Payment consistency':
        recommendations.push('Offer payment plan options');
        break;
    }
  });
  
  return [...new Set(recommendations)]; // Remove duplicates
}

/**
 * Placeholder for ML churn model integration
 * TODO: Implement actual model loading and prediction
 */
export class MLChurnModel {
  private modelType: 'random_forest' | 'logistic_regression' | 'neural_network';
  
  constructor(modelType: 'random_forest' | 'logistic_regression' | 'neural_network') {
    this.modelType = modelType;
  }
  
  async predictChurn(memberFeatures: number[]): Promise<number> {
    // TODO: Load and use actual trained model
    console.log(`Predicting churn with ${this.modelType} model...`);
    return 0; // Placeholder
  }
  
  async getFeatureImportance(): Promise<{ feature: string; importance: number }[]> {
    // TODO: Return actual feature importance from trained model
    return [];
  }
}
