"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useState, useEffect } from 'react'

interface MemberSegmentationChartProps {
  title?: string
  description?: string
}

export function MemberSegmentationChart({ 
  title = "Member Segmentation", 
  description = "Distribution of members by status and risk level" 
}: MemberSegmentationChartProps) {
  const [segmentationData, setSegmentationData] = useState<Array<{
    name: string
    value: number
    color: string
  }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await fetch('/api/members')
        const result = await response.json()
        
        if (result.success) {
          const members = result.data
          
          // Count members by status
          const statusCounts = members.reduce((acc: Record<string, number>, member: any) => {
            acc[member.status] = (acc[member.status] || 0) + 1
            return acc
          }, {})
          
          // Count high-risk members specifically
          const highRiskCount = members.filter((m: any) => m.riskLevel === 'High').length
          
          const colors = {
            'Active': '#22c55e',
            'At-Risk': '#f59e0b', 
            'Inactive': '#ef4444',
            'High Risk': '#dc2626'
          }
          
          const data = [
            { name: 'Active', value: statusCounts['Active'] || 0, color: colors['Active'] },
            { name: 'At-Risk', value: statusCounts['At-Risk'] || 0, color: colors['At-Risk'] },
            { name: 'Inactive', value: statusCounts['Inactive'] || 0, color: colors['Inactive'] },
            { name: 'High Risk', value: highRiskCount, color: colors['High Risk'] }
          ].filter(item => item.value > 0)
          
          setSegmentationData(data)
        }
      } catch (error) {
        console.error('Error fetching member data:', error)
        // Set mock data on error
        setSegmentationData([
          { name: 'Active', value: 125, color: '#22c55e' },
          { name: 'At-Risk', value: 18, color: '#f59e0b' },
          { name: 'Inactive', value: 7, color: '#ef4444' }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchMembers()
  }, [])

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    if (percent < 0.05) return null // Don't show label for very small segments

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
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
            <div className="text-muted-foreground">Loading member data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalMembers = segmentationData.reduce((sum, item) => sum + item.value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segmentationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {segmentationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number, name: string) => [
                  `${value} members`, 
                  name
                ]}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Total Members</div>
            <div className="text-2xl font-bold">{totalMembers}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Active Rate</div>
            <div className="text-2xl font-bold">
              {totalMembers > 0 
                ? Math.round((segmentationData.find(d => d.name === 'Active')?.value || 0) / totalMembers * 100)
                : 0
              }%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
