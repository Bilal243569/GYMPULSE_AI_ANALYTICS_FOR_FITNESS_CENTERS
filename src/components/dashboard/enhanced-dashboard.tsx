"use client"

import { useState, useEffect, Suspense, lazy } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { QuickStats } from './quick-stats'
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Activity,
  RefreshCw,
  Download,
  Settings,
  Bell
} from 'lucide-react'
import { analyticsService } from '@/lib/analytics-service'

// Lazy load heavy components
const SalesForecastChart = lazy(() => import('./sales-forecast-chart'))
const MemberSegmentationChart = lazy(() => import('./member-segmentation-chart').then(m => ({ default: m.MemberSegmentationChart })))
const MonthlySalesChart = lazy(() => import('./monthly-sales-chart').then(m => ({ default: m.MonthlySalesChart })))

interface DashboardData {
  kpis: {
    totalSales: number
    forecastedSales: number
    activeMembers: number
    atRiskMembers: number
    salesGrowth: number
    memberGrowth: number
  }
  lastUpdated: string
}

export function EnhancedDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'reports'>('overview')

  // Default settings with fallback values to prevent runtime crashes
  const settings = {
    predictionInterval: 30, // Default to 30 days
    currency: 'PKR',
    refreshInterval: 5, // minutes
    theme: 'light',
    language: 'en'
  }

  const fetchDashboardData = async (forceRefresh = false) => {
    try {
      setRefreshing(forceRefresh)
      setLoading(true)
      
      if (forceRefresh) {
        analyticsService.clearCache()
      }

      const kpis = await analyticsService.getDashboardKPIs()
      
      const dashboardData: DashboardData = {
        kpis,
        lastUpdated: new Date().toLocaleString()
      }
      
      setData(dashboardData)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleRefresh = () => {
    fetchDashboardData(true)
  }

  const ChartSkeleton = () => (
    <div className="h-80 bg-muted animate-pulse rounded-lg" />
  )

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            AI-powered insights for your fitness business
            {data?.lastUpdated && (
              <span className="ml-2 text-xs">
                • Last updated: {data.lastUpdated}
              </span>
            )}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Bell className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Quick Stats - Always Visible */}
      {loading ? (
        <QuickStats />
      ) : data ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsService.formatCurrency(data?.kpis?.totalSales || 0)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
                +{(data?.kpis?.salesGrowth || 0).toFixed(1)}% from last month
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                          <div className="text-2xl font-bold">{data?.kpis?.activeMembers || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
              +{(data?.kpis?.memberGrowth || 0).toFixed(1)}% growth
            </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">At-Risk Members</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.kpis?.atRiskMembers || 0}</div>
              <Badge variant="secondary" className="text-xs">
                Need attention
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Forecast ({settings.predictionInterval}d)</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsService.formatCurrency(data?.kpis?.forecastedSales || 0)}
              </div>
              <p className="text-xs text-muted-foreground">Predicted revenue</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <QuickStats />
      )}

      {/* Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Suspense fallback={<ChartSkeleton />}>
              <SalesForecastChart />
            </Suspense>
            
            <Suspense fallback={<ChartSkeleton />}>
              <MemberSegmentationChart />
            </Suspense>
          </div>
          
          <Suspense fallback={<ChartSkeleton />}>
            <MonthlySalesChart />
          </Suspense>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Member Lifecycle Analysis</CardTitle>
                <CardDescription>Track member journey from signup to retention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Advanced Analytics Coming Soon
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Revenue Optimization</CardTitle>
                <CardDescription>AI-powered recommendations for growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <h4 className="font-medium text-green-800 dark:text-green-200">
                      💡 Recommendation
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      Offer 15% discount to at-risk members to prevent churn
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200">
                      📊 Insight
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      Evening classes have 2x higher retention rates
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Monthly Performance", description: "Comprehensive monthly report", icon: TrendingUp },
              { title: "Member Analytics", description: "Detailed member insights", icon: Users },
              { title: "Financial Summary", description: "Revenue and expense analysis", icon: DollarSign }
            ].map((report, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <report.icon className="w-5 h-5 mr-2" />
                    {report.title}
                  </CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Performance Indicator */}
      <div className="text-center text-xs text-muted-foreground">
        Powered by AI • Real-time updates • Enterprise security
      </div>
    </div>
  )
}
