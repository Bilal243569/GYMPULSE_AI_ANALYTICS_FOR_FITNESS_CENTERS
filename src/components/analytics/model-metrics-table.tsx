"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { ArrowUpDown, ArrowUp, ArrowDown, Download } from 'lucide-react'
import { ModelMetric } from '@/lib/types'

interface ModelMetricsTableProps {
  title?: string
  description?: string
}

type SortField = keyof ModelMetric
type SortDirection = 'asc' | 'desc'

export function ModelMetricsTable({ 
  title = "Model Performance Metrics", 
  description = "Detailed comparison of ML model performance across different metrics" 
}: ModelMetricsTableProps) {
  const [metrics, setMetrics] = useState<ModelMetric[]>([])
  const [loading, setLoading] = useState(true)
  const [sortField, setSortField] = useState<SortField>('r2')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/metrics')
        const result = await response.json()
        
        if (result.success) {
          setMetrics(result.data)
        }
      } catch (error) {
        console.error('Error fetching model metrics:', error)
        // Set mock data on error
        setMetrics([
          { model: 'Random Forest', mse: 245.67, rmse: 15.67, mae: 12.34, r2: 0.892, accuracy: 0.94 },
          { model: 'Linear Regression', mse: 312.45, rmse: 17.68, mae: 14.21, r2: 0.856, accuracy: 0.89 },
          { model: 'XGBoost', mse: 198.23, rmse: 14.08, mae: 10.92, r2: 0.923, accuracy: 0.96 },
          { model: 'Neural Network', mse: 234.12, rmse: 15.30, mae: 11.87, r2: 0.905, accuracy: 0.93 },
          { model: 'Support Vector Regression', mse: 278.90, rmse: 16.70, mae: 13.45, r2: 0.871, accuracy: 0.91 }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
  }, [])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const sortedMetrics = [...metrics].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
    }
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }
    
    return 0
  })

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-4 h-4" />
    }
    return sortDirection === 'asc' ? 
      <ArrowUp className="w-4 h-4" /> : 
      <ArrowDown className="w-4 h-4" />
  }

  const getBestValue = (field: SortField) => {
    if (field === 'model') return null
    
    const values = metrics.map(m => m[field] as number).filter(v => v !== undefined)
    if (values.length === 0) return null
    
    // For MSE, RMSE, MAE - lower is better
    // For R2, accuracy - higher is better
    const lowerIsBetter = ['mse', 'rmse', 'mae'].includes(field)
    return lowerIsBetter ? Math.min(...values) : Math.max(...values)
  }

  const formatValue = (value: number | string | undefined, field: SortField) => {
    if (value === undefined) return 'N/A'
    if (typeof value === 'string') return value
    
    if (field === 'accuracy' || field === 'r2') {
      return `${(value * 100).toFixed(1)}%`
    }
    return value.toFixed(2)
  }

  const isBestValue = (value: number | string | undefined, field: SortField) => {
    if (typeof value !== 'number') return false
    const bestValue = getBestValue(field)
    return bestValue !== null && Math.abs(value - bestValue) < 0.001
  }

  const exportToCSV = () => {
    const headers = ['Model', 'MSE', 'RMSE', 'MAE', 'R²', 'Accuracy']
    const rows = metrics.map(metric => [
      metric.model,
      metric.mse.toFixed(2),
      metric.rmse.toFixed(2),
      metric.mae.toFixed(2),
      (metric.r2 * 100).toFixed(1) + '%',
      metric.accuracy ? (metric.accuracy * 100).toFixed(1) + '%' : 'N/A'
    ])
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'model_metrics.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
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

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={exportToCSV}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('model')}
                  className="h-auto p-0 font-medium"
                >
                  Model {getSortIcon('model')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('mse')}
                  className="h-auto p-0 font-medium"
                >
                  MSE {getSortIcon('mse')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('rmse')}
                  className="h-auto p-0 font-medium"
                >
                  RMSE {getSortIcon('rmse')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('mae')}
                  className="h-auto p-0 font-medium"
                >
                  MAE {getSortIcon('mae')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('r2')}
                  className="h-auto p-0 font-medium"
                >
                  R² {getSortIcon('r2')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('accuracy')}
                  className="h-auto p-0 font-medium"
                >
                  Accuracy {getSortIcon('accuracy')}
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedMetrics.map((metric) => (
              <TableRow key={metric.model}>
                <TableCell className="font-medium">{metric.model}</TableCell>
                <TableCell className={isBestValue(metric.mse, 'mse') ? 'font-semibold text-green-600 dark:text-green-400' : ''}>
                  {formatValue(metric.mse, 'mse')}
                </TableCell>
                <TableCell className={isBestValue(metric.rmse, 'rmse') ? 'font-semibold text-green-600 dark:text-green-400' : ''}>
                  {formatValue(metric.rmse, 'rmse')}
                </TableCell>
                <TableCell className={isBestValue(metric.mae, 'mae') ? 'font-semibold text-green-600 dark:text-green-400' : ''}>
                  {formatValue(metric.mae, 'mae')}
                </TableCell>
                <TableCell className={isBestValue(metric.r2, 'r2') ? 'font-semibold text-green-600 dark:text-green-400' : ''}>
                  {formatValue(metric.r2, 'r2')}
                </TableCell>
                <TableCell className={isBestValue(metric.accuracy, 'accuracy') ? 'font-semibold text-green-600 dark:text-green-400' : ''}>
                  {formatValue(metric.accuracy, 'accuracy')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        <div className="mt-4 text-sm text-muted-foreground">
          <p>
            <strong>Best values</strong> are highlighted in green. 
            MSE, RMSE, and MAE: lower is better. R² and Accuracy: higher is better.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
