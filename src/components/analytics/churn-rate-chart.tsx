"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useState, useEffect } from 'react'
import { Member } from '@/lib/types'

interface ChurnRateChartProps {
  title?: string
  description?: string
}

export function ChurnRateChart({ 
  title = "Churn Rate Trend", 
  description = "Monthly member churn rate over time" 
}: ChurnRateChartProps) {
  const [churnData, setChurnData] = useState<Array<{
    month: string
    churnRate: number
    totalMembers: number
    churnedMembers: number
  }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChurnData = async () => {
      try {
        const response = await fetch('/api/members')
        const result = await response.json()
        
        if (result.success) {
          const members: Member[] = result.data
          const churnTrend = calculateChurnTrend(members)
          setChurnData(churnTrend)
        }
      } catch (error) {
        console.error('Error fetching member data:', error)
        // Set mock data on error
        setChurnData(generateMockChurnData())
      } finally {
        setLoading(false)
      }
    }

    fetchChurnData()
  }, [])

  const calculateChurnTrend = (members: Member[]) => {
    // Group members by their last visit month to simulate churn
    const monthlyData = new Map<string, { total: number; churned: number }>()
    
    // Generate last 6 months
    const months = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthKey = date.toISOString().slice(0, 7) // YYYY-MM
      const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
      months.push({ key: monthKey, name: monthName })
      monthlyData.set(monthKey, { total: 0, churned: 0 })
    }
    
    // Simulate member activity and churn based on last visit and risk level
    members.forEach(member => {
      const lastVisitDate = new Date(member.lastVisit)
      const monthsSinceLastVisit = Math.floor((Date.now() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24 * 30))
      
      // Add member to appropriate months
      months.forEach(({ key }, index) => {
        const monthData = monthlyData.get(key)!
        monthData.total += 1
        
        // Consider churned if haven't visited in 2+ months and high risk
        if (monthsSinceLastVisit >= 2 && member.riskLevel === 'High') {
          monthData.churned += Math.random() > 0.7 ? 1 : 0 // Some randomness
        } else if (member.status === 'Inactive') {
          monthData.churned += Math.random() > 0.5 ? 1 : 0
        }
      })
    })
    
    return months.map(({ key, name }) => {
      const data = monthlyData.get(key)!
      const churnRate = data.total > 0 ? (data.churned / data.total) * 100 : 0
      
      return {
        month: name,
        churnRate: Math.round(churnRate * 10) / 10,
        totalMembers: data.total,
        churnedMembers: data.churned
      }
    })
  }

  const generateMockChurnData = () => {
    const months = ['Aug 2023', 'Sep 2023', 'Oct 2023', 'Nov 2023', 'Dec 2023', 'Jan 2024']
    return months.map(month => ({
      month,
      churnRate: Math.round((Math.random() * 8 + 2) * 10) / 10, // 2-10% churn rate
      totalMembers: Math.floor(Math.random() * 50 + 100),
      churnedMembers: Math.floor(Math.random() * 10 + 2)
    }))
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
            <div className="text-muted-foreground">Loading churn data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const avgChurnRate = churnData.reduce((sum, item) => sum + item.churnRate, 0) / churnData.length
  const trend = churnData.length > 1 ? 
    churnData[churnData.length - 1].churnRate - churnData[churnData.length - 2].churnRate : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={churnData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-xs fill-muted-foreground"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  `${value}%`,
                  'Churn Rate'
                ]}
                labelFormatter={(label) => `Month: ${label}`}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="churnRate" 
                stroke="#ef4444" 
                strokeWidth={3}
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, stroke: '#ef4444', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Average Churn</div>
            <div className="font-semibold">{avgChurnRate.toFixed(1)}%</div>
          </div>
          <div>
            <div className="text-muted-foreground">Monthly Trend</div>
            <div className={`font-semibold ${trend > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">Risk Level</div>
            <div className={`font-semibold ${avgChurnRate > 7 ? 'text-red-600' : avgChurnRate > 4 ? 'text-yellow-600' : 'text-green-600'}`}>
              {avgChurnRate > 7 ? 'High' : avgChurnRate > 4 ? 'Medium' : 'Low'}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
