"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { TrendingDown, TrendingUp, Users, Calendar, Target, Award, Lightbulb, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ChurnData {
  month: string
  churnRate: number
  retentionRate: number
  newMembers: number
  lostMembers: number
  totalMembers: number
  revenueImpact: number
}

interface RetentionFactor {
  factor: string
  impact: number
  correlation: number
  recommendation: string
  priority: 'High' | 'Medium' | 'Low'
}

interface AIRecommendation {
  category: string
  strategy: string
  expectedImpact: number
  cost: number
  roi: number
  timeline: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  aiTechnique: string
}

export function ChurnRetentionAnalytics() {
  const [churnData, setChurnData] = useState<ChurnData[]>([])
  const [retentionFactors, setRetentionFactors] = useState<RetentionFactor[]>([])
  const [aiRecommendations, setAIRecommendations] = useState<AIRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTimeframe, setSelectedTimeframe] = useState<'6m' | '12m' | '24m'>('12m')

  useEffect(() => {
    generateAnalyticsData()
  }, [selectedTimeframe])

  const generateAnalyticsData = () => {
    setLoading(true)
    
    // Generate mock churn data
    const months = selectedTimeframe === '6m' ? 6 : selectedTimeframe === '12m' ? 12 : 24
    const mockChurnData: ChurnData[] = []
    
    for (let i = 0; i < months; i++) {
      const date = new Date()
      date.setMonth(date.getMonth() - (months - 1 - i))
      
      const baseChurn = 8 + Math.sin(i * 0.5) * 3 + Math.random() * 2
      const seasonalAdjustment = date.getMonth() === 0 ? 4 : date.getMonth() === 5 ? -2 : 0 // Jan spike, June dip
      
      mockChurnData.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        churnRate: Math.max(3, baseChurn + seasonalAdjustment),
        retentionRate: Math.min(97, 100 - (baseChurn + seasonalAdjustment)),
        newMembers: 45 + Math.floor(Math.random() * 20),
        lostMembers: Math.floor((baseChurn + seasonalAdjustment) * 10),
        totalMembers: 850 + i * 15 + Math.floor(Math.random() * 30),
        revenueImpact: (baseChurn + seasonalAdjustment) * 12000 // PKR
      })
    }
    
    setChurnData(mockChurnData)
    
    // Generate retention factors
    const mockRetentionFactors: RetentionFactor[] = [
      {
        factor: 'Regular Attendance (>15 visits/month)',
        impact: 0.92,
        correlation: 0.89,
        recommendation: 'Implement attendance tracking rewards and milestone celebrations',
        priority: 'High'
      },
      {
        factor: 'Personal Training Participation',
        impact: 0.84,
        correlation: 0.76,
        recommendation: 'Offer complimentary PT sessions for new members and package deals',
        priority: 'High'
      },
      {
        factor: 'Social Engagement (Group Classes)',
        impact: 0.78,
        correlation: 0.72,
        recommendation: 'Create buddy systems and community challenges',
        priority: 'Medium'
      },
      {
        factor: 'Mobile App Usage',
        impact: 0.71,
        correlation: 0.68,
        recommendation: 'Enhance app features and push personalized workout notifications',
        priority: 'Medium'
      },
      {
        factor: 'Payment Method (Auto-Pay)',
        impact: 0.69,
        correlation: 0.65,
        recommendation: 'Incentivize auto-payment setup with discounts',
        priority: 'Medium'
      },
      {
        factor: 'Goal Achievement Tracking',
        impact: 0.66,
        correlation: 0.61,
        recommendation: 'Implement AI-powered goal setting and progress visualization',
        priority: 'Low'
      }
    ]
    
    setRetentionFactors(mockRetentionFactors)
    
    // Generate AI recommendations
    const mockAIRecommendations: AIRecommendation[] = [
      {
        category: 'Predictive Modeling',
        strategy: 'Real-time Churn Risk Scoring',
        expectedImpact: 35,
        cost: 150000,
        roi: 4.2,
        timeline: '3 months',
        difficulty: 'Medium',
        aiTechnique: 'Ensemble ML models with feature engineering for early churn detection'
      },
      {
        category: 'Personalization',
        strategy: 'AI-Powered Workout Recommendations',
        expectedImpact: 28,
        cost: 200000,
        roi: 3.8,
        timeline: '4 months',
        difficulty: 'Hard',
        aiTechnique: 'Collaborative filtering + deep learning for personalized fitness plans'
      },
      {
        category: 'Automation',
        strategy: 'Intelligent Retention Campaigns',
        expectedImpact: 42,
        cost: 100000,
        roi: 5.1,
        timeline: '2 months',
        difficulty: 'Easy',
        aiTechnique: 'Rule-based AI with behavioral triggers for automated interventions'
      },
      {
        category: 'Gamification',
        strategy: 'AI-Driven Achievement System',
        expectedImpact: 25,
        cost: 120000,
        roi: 3.2,
        timeline: '3 months',
        difficulty: 'Medium',
        aiTechnique: 'Reinforcement learning to optimize reward structures and timing'
      },
      {
        category: 'Communication',
        strategy: 'Sentiment Analysis & Proactive Support',
        expectedImpact: 18,
        cost: 80000,
        roi: 2.9,
        timeline: '2 months',
        difficulty: 'Easy',
        aiTechnique: 'NLP for feedback analysis and automated sentiment-based responses'
      },
      {
        category: 'Loyalty Programs',
        strategy: 'Dynamic Loyalty Optimization',
        expectedImpact: 32,
        cost: 180000,
        roi: 3.6,
        timeline: '5 months',
        difficulty: 'Hard',
        aiTechnique: 'Multi-armed bandit algorithms for optimal reward allocation'
      }
    ]
    
    setAIRecommendations(mockAIRecommendations)
    setLoading(false)
  }

  const formatCurrency = (value: number) => `PKR ${value.toLocaleString()}`

  const getCurrentMetrics = () => {
    if (churnData.length === 0) return null
    
    const latest = churnData[churnData.length - 1]
    const previous = churnData[churnData.length - 2]
    
    return {
      currentChurn: latest.churnRate,
      churnTrend: previous ? latest.churnRate - previous.churnRate : 0,
      currentRetention: latest.retentionRate,
      retentionTrend: previous ? latest.retentionRate - previous.retentionRate : 0,
      totalRevenueLoss: churnData.reduce((sum, data) => sum + data.revenueImpact, 0),
      avgChurn: churnData.reduce((sum, data) => sum + data.churnRate, 0) / churnData.length
    }
  }

  const metrics = getCurrentMetrics()

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const retentionFactorChart = retentionFactors.map(factor => ({
    name: factor.factor.split(' ')[0] + '...',
    impact: (factor.impact * 100).toFixed(1),
    correlation: (factor.correlation * 100).toFixed(1),
    fullName: factor.factor
  }))

  const aiImpactData = aiRecommendations.map(rec => ({
    name: rec.category,
    impact: rec.expectedImpact,
    roi: rec.roi,
    cost: rec.cost / 1000 // Convert to thousands
  }))

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 bg-gray-100 animate-pulse rounded-lg"></div>
        <div className="h-64 bg-gray-100 animate-pulse rounded-lg"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header with Key Metrics */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">Churn & Retention Analytics</h2>
            <p className="text-gray-600">AI-powered insights for member retention optimization</p>
          </div>
          <div className="flex gap-2">
            {(['6m', '12m', '24m'] as const).map(timeframe => (
              <Button
                key={timeframe}
                variant={selectedTimeframe === timeframe ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTimeframe(timeframe)}
              >
                {timeframe === '6m' ? '6 Months' : timeframe === '12m' ? '12 Months' : '24 Months'}
              </Button>
            ))}
          </div>
        </div>

        {/* Key Metrics Cards */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium">Current Churn Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-red-600">
                    {metrics.currentChurn.toFixed(1)}%
                  </span>
                  <Badge 
                    variant={metrics.churnTrend <= 0 ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {metrics.churnTrend > 0 ? '+' : ''}{metrics.churnTrend.toFixed(1)}%
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Retention Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-green-600">
                    {metrics.currentRetention.toFixed(1)}%
                  </span>
                  <Badge 
                    variant={metrics.retentionTrend >= 0 ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {metrics.retentionTrend > 0 ? '+' : ''}{metrics.retentionTrend.toFixed(1)}%
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Avg Churn Rate</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {metrics.avgChurn.toFixed(1)}%
                </span>
                <p className="text-xs text-gray-500 mt-1">Last {selectedTimeframe}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Revenue Loss</span>
                </div>
                <span className="text-2xl font-bold text-purple-600">
                  {formatCurrency(metrics.totalRevenueLoss)}
                </span>
                <p className="text-xs text-gray-500 mt-1">Total impact</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="factors">Retention Factors</TabsTrigger>
          <TabsTrigger value="ai-recommendations">AI Strategies</TabsTrigger>
          <TabsTrigger value="implementation">Implementation</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-6">
          {/* Churn & Retention Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Churn & Retention Trends</CardTitle>
                <CardDescription>Monthly churn and retention rates over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={churnData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [
                          `${Number(value).toFixed(1)}%`,
                          name === 'churnRate' ? 'Churn Rate' : 'Retention Rate'
                        ]}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="churnRate" 
                        stroke="#dc2626" 
                        strokeWidth={2}
                        name="Churn Rate"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="retentionRate" 
                        stroke="#16a34a" 
                        strokeWidth={2}
                        name="Retention Rate"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Member Flow Analysis</CardTitle>
                <CardDescription>New vs lost members and revenue impact</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={churnData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'revenueImpact' ? formatCurrency(Number(value)) : value,
                          name === 'newMembers' ? 'New Members' : 
                          name === 'lostMembers' ? 'Lost Members' : 'Revenue Impact'
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="newMembers" fill="#16a34a" name="New Members" />
                      <Bar dataKey="lostMembers" fill="#dc2626" name="Lost Members" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="factors" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Retention Factors Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Retention Factor Impact</CardTitle>
                <CardDescription>Correlation between factors and member retention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={retentionFactorChart} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis type="category" dataKey="name" width={80} />
                      <Tooltip 
                        formatter={(value, name) => [
                          `${value}%`,
                          name === 'impact' ? 'Impact' : 'Correlation'
                        ]}
                        labelFormatter={(label) => {
                          const factor = retentionFactorChart.find(f => f.name === label)
                          return factor?.fullName || label
                        }}
                      />
                      <Bar dataKey="impact" fill="#2563eb" name="Impact" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Retention Factors List */}
            <Card>
              <CardHeader>
                <CardTitle>Detailed Analysis</CardTitle>
                <CardDescription>Actionable insights for each retention factor</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {retentionFactors.map((factor, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-sm">{factor.factor}</h4>
                        <Badge className={getPriorityColor(factor.priority)}>
                          {factor.priority}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                        <div>
                          <span className="text-gray-600">Impact:</span>
                          <span className="font-medium ml-2">{(factor.impact * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Correlation:</span>
                          <span className="font-medium ml-2">{(factor.correlation * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        💡 {factor.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-recommendations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* AI Strategy Impact Chart */}
            <Card>
              <CardHeader>
                <CardTitle>AI Strategy Impact vs ROI</CardTitle>
                <CardDescription>Expected impact and return on investment for AI initiatives</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={aiImpactData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'impact' ? `${value}%` : 
                          name === 'roi' ? `${value}x` : `PKR ${Number(value) * 1000}`
                        ]}
                      />
                      <Area dataKey="impact" fill="#2563eb" fillOpacity={0.6} stroke="#2563eb" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* AI Recommendations List */}
            <Card>
              <CardHeader>
                <CardTitle>AI-Powered Strategies</CardTitle>
                <CardDescription>Recommended AI techniques for retention improvement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {aiRecommendations.map((rec, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-blue-600" />
                          <h4 className="font-semibold">{rec.strategy}</h4>
                        </div>
                        <Badge className={getDifficultyColor(rec.difficulty)}>
                          {rec.difficulty}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{rec.category}</p>
                      
                      <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                        <div>
                          <span className="text-gray-600">Impact:</span>
                          <span className="font-medium text-green-600 ml-2">+{rec.expectedImpact}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">ROI:</span>
                          <span className="font-medium text-blue-600 ml-2">{rec.roi}x</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Cost:</span>
                          <span className="font-medium ml-2">{formatCurrency(rec.cost)}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Timeline:</span>
                          <span className="font-medium ml-2">{rec.timeline}</span>
                        </div>
                      </div>
                      
                      <div className="bg-blue-50 p-2 rounded text-xs">
                        <strong>AI Technique:</strong> {rec.aiTechnique}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="implementation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                Implementation Roadmap
              </CardTitle>
              <CardDescription>
                Prioritized action plan for retention optimization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Quick Wins */}
                <div>
                  <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    Quick Wins (0-3 months)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-green-200 bg-green-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Automated Retention Campaigns</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        Deploy rule-based AI for immediate churn risk intervention
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 5.1x</span>
                        <span className="text-blue-600">Impact: +42%</span>
                      </div>
                    </div>
                    <div className="border border-green-200 bg-green-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Sentiment Analysis</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        NLP-powered feedback analysis for proactive support
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 2.9x</span>
                        <span className="text-blue-600">Impact: +18%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Medium Term */}
                <div>
                  <h4 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Medium Term (3-6 months)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-blue-200 bg-blue-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Churn Risk Scoring</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        ML ensemble models for predictive churn detection
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 4.2x</span>
                        <span className="text-blue-600">Impact: +35%</span>
                      </div>
                    </div>
                    <div className="border border-blue-200 bg-blue-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">AI Gamification</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        Reinforcement learning for optimal reward systems
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 3.2x</span>
                        <span className="text-blue-600">Impact: +25%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Long Term */}
                <div>
                  <h4 className="font-semibold text-purple-700 mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Long Term (6+ months)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-purple-200 bg-purple-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Personalized Recommendations</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        Deep learning for individualized fitness journeys
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 3.8x</span>
                        <span className="text-blue-600">Impact: +28%</span>
                      </div>
                    </div>
                    <div className="border border-purple-200 bg-purple-50 p-4 rounded-lg">
                      <h5 className="font-medium mb-2">Dynamic Loyalty Programs</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        Multi-armed bandit optimization for rewards
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-green-600 font-medium">ROI: 3.6x</span>
                        <span className="text-blue-600">Impact: +32%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
