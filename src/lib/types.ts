export interface SalesRecord {
  id: string;
  date: string;
  memberType: string;
  membershipMonth: number;
  mcName: string;
  memberName: string;
  totalAmount: number;
  membershipFee: number;
  registrationFee: number;
  tax: number;
  paymentMethod: string;
  package: string;
  remarks: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  membershipType: string;
  status: 'Active' | 'Inactive' | 'At-Risk';
  attendanceCount: number;
  lastVisit: string;
  joinDate: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  totalSpent: number;
}

export interface AttendanceEntry {
  memberId: string;
  date: string;
  attended: boolean;
  memberName: string;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  predicted: number;
  confidence?: number;
}

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface ModelMetric {
  model: string;
  mse: number;
  rmse: number;
  mae: number;
  r2: number;
  accuracy?: number;
}

export interface KPIData {
  totalSales: number;
  forecastedSales: number;
  activeMembers: number;
  atRiskMembers: number;
  salesGrowth: number;
  memberGrowth: number;
}

export interface ChurnPrediction {
  memberId: string;
  churnProbability: number;
  riskFactors: string[];
  recommendedActions: string[];
}

export interface NotificationData {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
