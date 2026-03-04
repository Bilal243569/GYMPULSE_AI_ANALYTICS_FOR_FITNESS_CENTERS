"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useState, useEffect } from 'react'
import { ModelMetric } from '@/lib/types'

interface ModelComparisonChartProps {
  title?: string
  description?: string
  metric?: 'accuracy' | 'r2' | 'mse' | 'mae'
}

export function ModelComparisonChart({ 
  title = "Model Performance Comparison", 
  description = "Comparing accuracy across different ML models",
  metric = 'accuracy'
}: ModelComparisonChartProps) {
  const [modelData, setModelData] = useState<ModelMetric[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchModelMetrics = async () => {
      try {
        const response = await fetch('/api/metrics')
        const result = await response.json()
        
        if (result.success) {
          setModelData(result.data)
        }
      } catch (error) {
        console.error('Error fetching model metrics:', error)
        // Set mock data on error
        setModelData([
          { model: 'Random Forest', mse: 245.67, rmse: 15.67, mae: 12.34, r2: 0.892, accuracy: 0.94 },
          { model: 'Linear Regression', mse: 312.45, rmse: 17.68, mae: 14.21, r2: 0.856, accuracy: 0.89 },
          { model: 'XGBoost', mse: 198.23, rmse: 14.08, mae: 10.92, r2: 0.923, accuracy: 0.96 }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchModelMetrics()
  }, [])

  const formatChartData = () => {
    return modelData.map(model => ({
      model: model.model,
      value: metric === 'accuracy' ? (model.accuracy || 0) * 100 :
             metric === 'r2' ? model.r2 * 100 :
             metric === 'mse' ? model.mse :
             metric === 'mae' ? model.mae : model.mse
    }))
  }

  const getMetricConfig = () => {
    switch (metric) {
      case 'accuracy':
        return { 
          label: 'Accuracy (%)', 
          color: '#22c55e',
          formatter: (value: number) => `${value.toFixed(1)}%`,
          higherIsBetter: true
        }
      case 'r2':
        return { 
          label: 'R² Score (%)', 
          color: '#3b82f6',
          formatter: (value: number) => `${value.toFixed(1)}%`,
          higherIsBetter: true
        }
      case 'mse':
        return { 
          label: 'MSE', 
          color: '#ef4444',
          formatter: (value: number) => value.toFixed(2),
          higherIsBetter: false
        }
      case 'mae':
        return { 
          label: 'MAE', 
          color: '#f59e0b',
          formatter: (value: number) => value.toFixed(2),
          higherIsBetter: false
        }
      default:
        return { 
          label: 'Value', 
          color: '#6b7280',
          formatter: (value: number) => value.toFixed(2),
          higherIsBetter: true
        }
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center">
            <div className="text-muted-foreground">Loading model metrics...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const chartData = formatChartData()
  const config = getMetricConfig()
  const bestModel = chartData.reduce((best, current) => {
    if (config.higherIsBetter) {
      return current.value > best.value ? current : best
    } else {
      return current.value < best.value ? current : best
    }
  }, chartData[0])

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="model" 
                className="text-xs fill-muted-foreground"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                tick={{ fontSize: 12 }}
                tickFormatter={config.formatter}
              />
              <Tooltip 
                formatter={(value: number) => [config.formatter(value), config.label]}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar 
                dataKey="value" 
                fill={config.color}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Best Model</div>
            <div className="font-semibold">{bestModel?.model}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Best {config.label}</div>
            <div className="font-semibold">{config.formatter(bestModel?.value || 0)}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
