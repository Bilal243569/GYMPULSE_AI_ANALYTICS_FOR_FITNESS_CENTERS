"use client"

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { MemberCard } from '@/components/members/member-card'
import { StrategiesPanel } from '@/components/members/strategies-panel'
import { 
  Users, 
  AlertTriangle, 
  UserX, 
  Search, 
  Filter,
  Download,
  Mail,
  Gift,
  Target
} from 'lucide-react'
import { Member, RiskLevel } from '@/lib/types'
import { analyticsService } from '@/lib/analytics-service'

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [memberAnalytics, setMemberAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<RiskLevel | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'active' | 'at-risk' | 'inactive'>('overview')

  useEffect(() => {
    const fetchMembersData = async () => {
      try {
        const [membersData, analyticsData] = await Promise.all([
          analyticsService.getMembers(),
          analyticsService.getMemberAnalytics()
        ])
        
        setMembers(membersData)
        setMemberAnalytics(analyticsData)
      } catch (error) {
        console.error('Error fetching members data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMembersData()
  }, [])

  const filterMembers = (status: 'Active' | 'At-Risk' | 'Inactive') => {
    return members.filter(member => {
      const matchesStatus = member.status === status
      const matchesSearch = searchTerm === '' || 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesStatus && matchesSearch
    })
  }

  const getMembersByRiskLevel = (riskLevel: RiskLevel) => {
    return members.filter(member => member.riskLevel === riskLevel)
  }

  const handleSendEmail = async (member: Member) => {
    try {
      const emailData = {
        to: member.email,
        subject: `Hello ${member.name}! We miss you at the gym`,
        message: getEmailMessage(member),
        type: getEmailType(member)
      }

      const response = await fetch('/api/actions/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData)
      })

      const result = await response.json()
      
      if (result.success) {
        alert(`Email sent successfully to ${member.name}!`)
      } else {
        alert('Failed to send email. Please try again.')
      }
    } catch (error) {
      console.error('Error sending email:', error)
      alert('Error sending email. Please try again.')
    }
  }

  const handleSendOffer = async (member: Member) => {
    try {
      const offerData = {
        to: member.email,
        subject: `Special Offer for ${member.name} - Limited Time!`,
        message: getOfferMessage(member),
        type: 'offer'
      }

      const response = await fetch('/api/actions/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerData)
      })

      const result = await response.json()
      
      if (result.success) {
        alert(`Special offer sent to ${member.name}!`)
      } else {
        alert('Failed to send offer. Please try again.')
      }
    } catch (error) {
      console.error('Error sending offer:', error)
      alert('Error sending offer. Please try again.')
    }
  }

  const handleRecommendPlan = async (member: Member) => {
    try {
      const planData = {
        to: member.email,
        subject: `Personalized Fitness Plan for ${member.name}`,
        message: getPlanRecommendation(member),
        type: 'recommendation'
      }

      const response = await fetch('/api/actions/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData)
      })

      const result = await response.json()
      
      if (result.success) {
        alert(`Plan recommendation sent to ${member.name}!`)
      } else {
        alert('Failed to send recommendation. Please try again.')
      }
    } catch (error) {
      console.error('Error sending recommendation:', error)
      alert('Error sending recommendation. Please try again.')
    }
  }

  const getEmailMessage = (member: Member) => {
    if (member.riskLevel === 'High') {
      return `Hi ${member.name},\n\nWe noticed you haven't been to the gym recently and we miss you! Your health and fitness journey is important to us. Would you like to schedule a consultation to discuss how we can better support your goals?\n\nBest regards,\nYour Fitness Team`
    } else if (member.riskLevel === 'Medium') {
      return `Hi ${member.name},\n\nWe hope you're doing well! We'd love to help you stay motivated on your fitness journey. Have you considered trying our group classes or working with a personal trainer?\n\nBest regards,\nYour Fitness Team`
    } else {
      return `Hi ${member.name},\n\nThank you for being such a dedicated member! Your commitment to fitness is inspiring. Keep up the great work!\n\nBest regards,\nYour Fitness Team`
    }
  }

  const getOfferMessage = (member: Member) => {
    if (member.riskLevel === 'High') {
      return `Hi ${member.name},\n\nWe have a special offer just for you! Enjoy 20% off your next membership renewal and a complimentary personal training session. This offer expires in 7 days.\n\nWe'd love to welcome you back!\nYour Fitness Team`
    } else if (member.riskLevel === 'Medium') {
      return `Hi ${member.name},\n\nTake advantage of our limited-time offer: Get a free personal training session and 10% off any additional training packages!\n\nLet's take your fitness to the next level!\nYour Fitness Team`
    } else {
      return `Hi ${member.name},\n\nAs a valued member, enjoy exclusive access to our premium classes and 15% off any friend referrals!\n\nThank you for your loyalty!\nYour Fitness Team`
    }
  }

  const getPlanRecommendation = (member: Member) => {
    const recommendations = {
      'GYM': 'We recommend our strength training program with progressive overload.',
      'PT': 'Your personal training sessions can focus on HIIT and functional movement.',
      'GYM + POOL': 'Consider alternating between pool workouts and strength training.',
      'D/W': 'Daily variety with different workout styles would be perfect for you.'
    }

    return `Hi ${member.name},\n\nBased on your membership type (${member.membershipType}) and fitness goals, ${recommendations[member.membershipType as keyof typeof recommendations] || 'we have a customized plan for you.'}\n\nLet's schedule a consultation to discuss your personalized plan!\n\nBest regards,\nYour Fitness Team`
  }

  const getEmailType = (member: Member) => {
    if (member.riskLevel === 'High') return 'churn_prevention'
    if (member.riskLevel === 'Medium') return 'reminder'
    return 'appreciation'
  }

  const exportMembers = (status: string) => {
    const membersToExport = filterMembers(status as any)
    const csvContent = [
      ['Name', 'Email', 'Membership Type', 'Status', 'Risk Level', 'Last Visit', 'Total Spent'],
      ...membersToExport.map(member => [
        member.name,
        member.email,
        member.membershipType,
        member.status,
        member.riskLevel,
        member.lastVisit,
        member.totalSpent.toString()
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${status.toLowerCase()}_members.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Members</h1>
          <p className="text-muted-foreground">Loading member data...</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  const activeMembers = filterMembers('Active')
  const atRiskMembers = filterMembers('At-Risk')
  const inactiveMembers = filterMembers('Inactive')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Members</h1>
        <p className="text-muted-foreground">
          Manage member relationships and retention strategies
        </p>
      </div>

      {/* Enhanced Overview Cards with Analytics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{memberAnalytics?.totalMembers || members.length}</div>
            <p className="text-xs text-muted-foreground">All members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{memberAnalytics?.activeMembers || activeMembers.length}</div>
            <p className="text-xs text-muted-foreground">
              {memberAnalytics?.retentionRate ? `${memberAnalytics.retentionRate}% retention rate` : 'Regularly attending'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At-Risk Members</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{memberAnalytics?.atRiskMembers || atRiskMembers.length}</div>
            <p className="text-xs text-muted-foreground">
              {memberAnalytics?.riskDistribution?.high ? `${memberAnalytics.riskDistribution.high}% high risk` : 'Need intervention'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <UserX className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {memberAnalytics?.churnRate ? `${memberAnalytics.churnRate}%` : `${inactiveMembers.length} inactive`}
            </div>
            <p className="text-xs text-muted-foreground">
              {memberAnalytics?.inactiveMembers ? `${memberAnalytics.inactiveMembers} inactive members` : 'Haven\'t visited recently'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Risk Distribution and Analytics */}
      {memberAnalytics && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">High Risk</span>
                  <Badge variant="destructive">{memberAnalytics.riskDistribution.high}%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Medium Risk</span>
                  <Badge variant="secondary">{memberAnalytics.riskDistribution.medium}%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Low Risk</span>
                  <Badge variant="default">{memberAnalytics.riskDistribution.low}%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Retention Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Retention Rate</span>
                  <Badge variant="default">{memberAnalytics.retentionRate}%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Churn Rate</span>
                  <Badge variant="destructive">{memberAnalytics.churnRate}%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Active Members</span>
                  <Badge variant="default">{memberAnalytics.activeMembers}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Member Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Active</span>
                  <Badge variant="default">{memberAnalytics.activeMembers}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">At-Risk</span>
                  <Badge variant="secondary">{memberAnalytics.atRiskMembers}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Inactive</span>
                  <Badge variant="destructive">{memberAnalytics.inactiveMembers}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Members Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="overview" className="space-x-2">
              <Target className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="active" className="space-x-2">
              <Users className="w-4 h-4" />
              <span>Active ({activeMembers.length})</span>
            </TabsTrigger>
            <TabsTrigger value="at-risk" className="space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>At-Risk ({atRiskMembers.length})</span>
            </TabsTrigger>
            <TabsTrigger value="inactive" className="space-x-2">
              <UserX className="w-4 h-4" />
              <span>Inactive ({inactiveMembers.length})</span>
            </TabsTrigger>
          </TabsList>
          
          <Button variant="outline" size="sm" onClick={() => exportMembers(activeTab)}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TabsContent value="overview">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Member Analytics Overview</CardTitle>
                    <CardDescription>Comprehensive insights into member behavior and retention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-4">
                        <h4 className="font-semibold">Key Metrics</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Total Members:</span>
                            <span className="font-bold">{memberAnalytics?.totalMembers || members.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Active Members:</span>
                            <span className="font-bold text-green-600">{memberAnalytics?.activeMembers || activeMembers.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>At-Risk Members:</span>
                            <span className="font-bold text-yellow-600">{memberAnalytics?.atRiskMembers || atRiskMembers.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Inactive Members:</span>
                            <span className="font-bold text-red-600">{memberAnalytics?.inactiveMembers || inactiveMembers.length}</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Performance Indicators</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Retention Rate:</span>
                            <Badge variant="default">{memberAnalytics?.retentionRate || 0}%</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Churn Rate:</span>
                            <Badge variant="destructive">{memberAnalytics?.churnRate || 0}%</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>High Risk:</span>
                            <Badge variant="destructive">{memberAnalytics?.riskDistribution?.high || 0}%</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Medium Risk:</span>
                            <Badge variant="secondary">{memberAnalytics?.riskDistribution?.medium || 0}%</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Immediate actions to improve member retention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
                        <Mail className="w-6 h-6" />
                        <span className="text-sm">Send Retention Emails</span>
                        <span className="text-xs text-muted-foreground">Target at-risk members</span>
                      </Button>
                      <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
                        <Gift className="w-6 h-6" />
                        <span className="text-sm">Special Offers</span>
                        <span className="text-xs text-muted-foreground">Win back inactive members</span>
                      </Button>
                      <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
                        <Target className="w-6 h-6" />
                        <span className="text-sm">Risk Assessment</span>
                        <span className="text-xs text-muted-foreground">Review high-risk members</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="active">
              <div className="grid gap-4">
                {activeMembers.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No active members found</p>
                    </CardContent>
                  </Card>
                ) : (
                  activeMembers.map((member) => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      onSendEmail={handleSendEmail}
                      onSendOffer={handleSendOffer}
                      onRecommendPlan={handleRecommendPlan}
                    />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="at-risk">
              <div className="space-y-4">
                {/* Risk Level Subtabs */}
                <div className="flex space-x-2">
                  {(['High', 'Medium', 'Low'] as RiskLevel[]).map((risk) => {
                    const count = getMembersByRiskLevel(risk).filter(m => m.status === 'At-Risk').length
                    return (
                      <Button
                        key={risk}
                        variant={selectedRiskLevel === risk ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedRiskLevel(selectedRiskLevel === risk ? null : risk)}
                        className="space-x-2"
                      >
                        <span>{risk} Risk</span>
                        <Badge variant="secondary">{count}</Badge>
                      </Button>
                    )
                  })}
                </div>

                <div className="grid gap-4">
                  {atRiskMembers.length === 0 ? (
                    <Card>
                      <CardContent className="text-center py-8">
                        <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No at-risk members found</p>
                      </CardContent>
                    </Card>
                  ) : (
                    atRiskMembers
                      .filter(member => !selectedRiskLevel || member.riskLevel === selectedRiskLevel)
                      .map((member) => (
                        <MemberCard
                          key={member.id}
                          member={member}
                          onSendEmail={handleSendEmail}
                          onSendOffer={handleSendOffer}
                          onRecommendPlan={handleRecommendPlan}
                        />
                      ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="inactive">
              <div className="grid gap-4">
                {inactiveMembers.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <UserX className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No inactive members found</p>
                    </CardContent>
                  </Card>
                ) : (
                  inactiveMembers.map((member) => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      onSendEmail={handleSendEmail}
                      onSendOffer={handleSendOffer}
                      onRecommendPlan={handleRecommendPlan}
                    />
                  ))
                )}
              </div>
            </TabsContent>
          </div>

          {/* Strategies Panel */}
          <div className="lg:col-span-1">
            <StrategiesPanel
              selectedRiskLevel={selectedRiskLevel}
              memberCount={selectedRiskLevel ? getMembersByRiskLevel(selectedRiskLevel).length : 0}
            />
          </div>
        </div>
      </Tabs>
    </div>
  )
}
