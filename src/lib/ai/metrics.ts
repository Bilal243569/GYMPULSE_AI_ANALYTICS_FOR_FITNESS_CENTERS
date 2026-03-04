import { ModelMetric } from '../types';

/**
 * Model performance metrics utilities
 * TODO: Replace with actual model evaluation results
 */

export function generateMockModelMetrics(): ModelMetric[] {
  return [
    {
      model: 'Linear Regression',
      mse: 1245.67,
      rmse: 35.29,
      mae: 28.45,
      r2: 0.785,
      accuracy: 0.825
    },
    {
      model: 'Random Forest',
      mse: 892.34,
      rmse: 29.87,
      mae: 22.18,
      r2: 0.845,
      accuracy: 0.89
    },
    {
      model: 'XGBoost',
      mse: 654.12,
      rmse: 25.58,
      mae: 18.92,
      r2: 0.912,
      accuracy: 0.96
    },
    {
      model: 'LSTM',
      mse: 723.89,
      rmse: 26.91,
      mae: 20.15,
      r2: 0.901,
      accuracy: 0.94
    }
  ];
}

export function calculateMSE(actual: number[], predicted: number[]): number {
  if (actual.length !== predicted.length) {
    throw new Error('Arrays must have the same length');
  }
  
  const squaredErrors = actual.map((a, i) => Math.pow(a - predicted[i], 2));
  return squaredErrors.reduce((sum, error) => sum + error, 0) / actual.length;
}

export function calculateRMSE(actual: number[], predicted: number[]): number {
  return Math.sqrt(calculateMSE(actual, predicted));
}

export function calculateMAE(actual: number[], predicted: number[]): number {
  if (actual.length !== predicted.length) {
    throw new Error('Arrays must have the same length');
  }
  
  const absoluteErrors = actual.map((a, i) => Math.abs(a - predicted[i]));
  return absoluteErrors.reduce((sum, error) => sum + error, 0) / actual.length;
}

export function calculateR2(actual: number[], predicted: number[]): number {
  if (actual.length !== predicted.length) {
    throw new Error('Arrays must have the same length');
  }
  
  const actualMean = actual.reduce((sum, val) => sum + val, 0) / actual.length;
  
  const totalSumSquares = actual.reduce((sum, val) => sum + Math.pow(val - actualMean, 2), 0);
  const residualSumSquares = actual.reduce((sum, val, i) => sum + Math.pow(val - predicted[i], 2), 0);
  
  return 1 - (residualSumSquares / totalSumSquares);
}

export function calculateAccuracy(actual: boolean[], predicted: boolean[]): number {
  if (actual.length !== predicted.length) {
    throw new Error('Arrays must have the same length');
  }
  
  const correct = actual.filter((a, i) => a === predicted[i]).length;
  return correct / actual.length;
}

/**
 * Model comparison utilities
 */
export function compareModels(metrics: ModelMetric[]): {
  best: ModelMetric;
  ranking: { model: string; score: number }[];
} {
  // Composite score: higher R² and accuracy are better, lower MSE, RMSE, MAE are better
  const ranking = metrics.map(metric => {
    const score = (
      (metric.r2 * 0.3) +
      ((metric.accuracy || 0) * 0.3) +
      ((1 / (metric.mse + 1)) * 0.2) +
      ((1 / (metric.rmse + 1)) * 0.1) +
      ((1 / (metric.mae + 1)) * 0.1)
    );
    
    return { model: metric.model, score };
  }).sort((a, b) => b.score - a.score);
  
  const bestModel = metrics.find(m => m.model === ranking[0].model)!;
  
  return { best: bestModel, ranking };
}

/**
 * Load model metrics from file or return mock data
 * TODO: Replace with actual model evaluation results loading
 */
export async function loadModelMetrics(): Promise<ModelMetric[]> {
  // TODO: Try to load from data/model_metrics.json
  // If file doesn't exist, return mock data
  return generateMockModelMetrics();
}
