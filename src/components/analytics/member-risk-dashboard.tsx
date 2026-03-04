"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts'
import { AlertTriangle, Users, TrendingDown, Shield, Activity, Phone, Mail, Gift } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface MemberRisk {
  memberId: string
  memberName: string
  riskScore: number
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  daysSinceLastVisit: number
  avgMonthlySpend: number
  activityStatus: 'Active' | 'Non-Active'
  recommendedActions: string[]
}

interface RiskAnalytics {
  totalMembers: number
  churnedMembers: number
  churnRate: number
  retentionRate: number
  riskDistribution: {
    high: number
    medium: number
    low: number
    critical?: number
  }
}

export function MemberRiskDashboard() {
  const [memberRisks, setMemberRisks] = useState<MemberRisk[]>([])
  const [analytics, setAnalytics] = useState<RiskAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'riskScore' | 'spend' | 'lastVisit'>('riskScore')

  useEffect(() => {
    fetchRiskData()
  }, [])

  const fetchRiskData = async () => {
    try {
      setLoading(true)
      
      // Simulate API call - in real app, this would fetch from /api/risk-analysis
      const mockRiskData = generateMockRiskData()
      setMemberRisks(mockRiskData.members)
      setAnalytics(mockRiskData.analytics)
      
    } catch (error) {
      console.error('Error fetching risk data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMockRiskData = () => {
    const members: MemberRisk[] = [
      {
        memberId: 'M001',
        memberName: 'Ahmed Khan',
        riskScore: 85,
        riskLevel: 'High',
        daysSinceLastVisit: 45,
        avgMonthlySpend: 8000,
        activityStatus: 'Non-Active',
        recommendedActions: ['Immediate personal outreach', 'Offer 30% discount', 'Free fitness consultation']
      },
      {
        memberId: 'M002',
        memberName: 'Fatima Ali',
        riskScore: 65,
        riskLevel: 'Medium',
        daysSinceLastVisit: 20,
        avgMonthlySpend: 15000,
        activityStatus: 'Active',
        recommendedActions: ['Send workout tips', 'Invite to group classes', 'Check-in reminder']
      },
      {
        memberId: 'M003',
        memberName: 'Hassan Sheikh',
        riskScore: 25,
        riskLevel: 'Low',
        daysSinceLastVisit: 3,
        avgMonthlySpend: 25000,
        activityStatus: 'Active',
        recommendedActions: ['Loyalty rewards', 'VIP treatment', 'Referral program']
      },
      {
        memberId: 'M004',
        memberName: 'Ayesha Malik',
        riskScore: 90,
        riskLevel: 'Critical',
        daysSinceLastVisit: 60,
        avgMonthlySpend: 5000,
        activityStatus: 'Non-Active',
        recommendedActions: ['Emergency intervention', 'Win-back campaign', 'Personal trainer contact']
      },
      {
        memberId: 'M005',
        memberName: 'Omar Chaudhry',
        riskScore: 40,
        riskLevel: 'Medium',
        daysSinceLastVisit: 15,
        avgMonthlySpend: 18000,
        activityStatus: 'Active',
        recommendedActions: ['Engagement boost', 'New program suggestions', 'Social challenges']
      }
    ]

    // Add more mock members
    for (let i = 6; i <= 50; i++) {
      const riskScore = Math.floor(Math.random() * 100)
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
      
      if (riskScore >= 85) riskLevel = 'Critical'
      else if (riskScore >= 70) riskLevel = 'High'
      else if (riskScore >= 40) riskLevel = 'Medium'
      else riskLevel = 'Low'

      members.push({
        memberId: `M${String(i).padStart(3, '0')}`,
        memberName: `Member ${i}`,
        riskScore,
        riskLevel,
        daysSinceLastVisit: Math.floor(Math.random() * 90),
        avgMonthlySpend: 5000 + Math.floor(Math.random() * 25000),
        activityStatus: Math.random() > 0.3 ? 'Active' : 'Non-Active',
        recommendedActions: getRecommendedActions(riskLevel)
      })
    }

    const analytics: RiskAnalytics = {
      totalMembers: members.length,
      churnedMembers: members.filter(m => m.activityStatus === 'Non-Active').length,
      churnRate: (members.filter(m => m.activityStatus === 'Non-Active').length / members.length) * 100,
      retentionRate: (members.filter(m => m.activityStatus === 'Active').length / members.length) * 100,
      riskDistribution: {
        critical: (members.filter(m => m.riskLevel === 'Critical').length / members.length) * 100,
        high: (members.filter(m => m.riskLevel === 'High').length / members.length) * 100,
        medium: (members.filter(m => m.riskLevel === 'Medium').length / members.length) * 100,
        low: (members.filter(m => m.riskLevel === 'Low').length / members.length) * 100
      }
    }

    return { members, analytics }
  }

  const getRecommendedActions = (riskLevel: string): string[] => {
    const actions = {
      'Critical': ['Emergency intervention', 'Win-back campaign', 'Personal outreach'],
      'High': ['Immediate retention campaign', 'Discount offers', 'Free consultation'],
      'Medium': ['Engagement boost', 'Group programs', 'Check-in reminders'],
      'Low': ['Loyalty rewards', 'VIP treatment', 'Referral program']
    }
    return actions[riskLevel as keyof typeof actions] || []
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Critical': return '#dc2626'
      case 'High': return '#ea580c'
      case 'Medium': return '#ca8a04'
      case 'Low': return '#16a34a'
      default: return '#6b7280'
    }
  }

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Critical': return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'High': return <TrendingDown className="h-4 w-4 text-orange-600" />
      case 'Medium': return <Activity className="h-4 w-4 text-yellow-600" />
      case 'Low': return <Shield className="h-4 w-4 text-green-600" />
      default: return <Users className="h-4 w-4 text-gray-600" />
    }
  }

  const getFilteredMembers = () => {
    let filtered = memberRisks
    
    if (selectedRiskLevel !== 'all') {
      filtered = filtered.filter(m => m.riskLevel.toLowerCase() === selectedRiskLevel)
    }
    
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'riskScore': return b.riskScore - a.riskScore
        case 'spend': return b.avgMonthlySpend - a.avgMonthlySpend
        case 'lastVisit': return b.daysSinceLastVisit - a.daysSinceLastVisit
        default: return 0
      }
    })
  }

  const pieData = analytics ? [
    { name: 'Low Risk', value: analytics.riskDistribution.low, color: '#16a34a' },
    { name: 'Medium Risk', value: analytics.riskDistribution.medium, color: '#ca8a04' },
    { name: 'High Risk', value: analytics.riskDistribution.high, color: '#ea580c' },
    { name: 'Critical Risk', value: analytics.riskDistribution.critical || 0, color: '#dc2626' }
  ] : []

  const scatterData = memberRisks.map(member => ({
    x: member.daysSinceLastVisit,
    y: member.avgMonthlySpend,
    z: member.riskScore,
    name: member.memberName,
    riskLevel: member.riskLevel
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
    <div className="space-y-6">
      {/* Overview Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Members</span>
              </div>
              <p className="text-2xl font-bold">{analytics.totalMembers}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium">Churn Rate</span>
              </div>
              <p className="text-2xl font-bold text-red-600">{analytics.churnRate.toFixed(1)}%</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Retention Rate</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{analytics.retentionRate.toFixed(1)}%</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium">High Risk</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">
                {Math.round((analytics.riskDistribution.high + (analytics.riskDistribution.critical || 0)))}%
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Member risk level breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ value }) => `${value.toFixed(1)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Risk vs Spending Scatter Plot */}
        <Card>
          <CardHeader>
            <CardTitle>Risk vs Spending Analysis</CardTitle>
            <CardDescription>Member spending patterns by activity and risk</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart data={scatterData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="x" 
                    name="Days Since Last Visit"
                    label={{ value: 'Days Since Last Visit', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis 
                    dataKey="y" 
                    name="Monthly Spend"
                    label={{ value: 'Monthly Spend (PKR)', angle: -90, position: 'insideLeft' }}
                    tickFormatter={(value) => `PKR ${value.toLocaleString()}`}
                  />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'Monthly Spend' ? `PKR ${value.toLocaleString()}` : value,
                      name
                    ]}
                  />
                  <Scatter 
                    dataKey="y" 
                    fill="#2563eb"
                    fillOpacity={0.6}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Member List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Member Risk Analysis</CardTitle>
              <CardDescription>Detailed member risk assessment and recommended actions</CardDescription>
            </div>
            <div className="flex gap-2">
              <select 
                value={selectedRiskLevel} 
                onChange={(e) => setSelectedRiskLevel(e.target.value)}
                className="px-3 py-1 border rounded text-sm"
              >
                <option value="all">All Risk Levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1 border rounded text-sm"
              >
                <option value="riskScore">Sort by Risk Score</option>
                <option value="spend">Sort by Spending</option>
                <option value="lastVisit">Sort by Last Visit</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {getFilteredMembers().slice(0, 20).map((member) => (
              <div key={member.memberId} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getRiskIcon(member.riskLevel)}
                    <div>
                      <h4 className="font-semibold">{member.memberName}</h4>
                      <p className="text-sm text-gray-600">{member.memberId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge 
                      style={{ backgroundColor: getRiskColor(member.riskLevel), color: 'white' }}
                    >
                      {member.riskLevel} Risk
                    </Badge>
                    <Badge variant={member.activityStatus === 'Active' ? 'default' : 'secondary'}>
                      {member.activityStatus}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div>
                    <span className="text-sm text-gray-600">Risk Score:</span>
                    <p className="font-semibold">{member.riskScore}/100</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Monthly Spend:</span>
                    <p className="font-semibold">PKR {member.avgMonthlySpend.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Last Visit:</span>
                    <p className="font-semibold">{member.daysSinceLastVisit} days ago</p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <span className="text-sm text-gray-600 mb-2 block">Recommended Actions:</span>
                  <div className="flex flex-wrap gap-2">
                    {member.recommendedActions.map((action, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {action}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Phone className="h-3 w-3 mr-1" />
                    Call
                  </Button>
                  <Button size="sm" variant="outline">
                    <Mail className="h-3 w-3 mr-1" />
                    Email
                  </Button>
                  <Button size="sm" variant="outline">
                    <Gift className="h-3 w-3 mr-1" />
                    Send Offer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
