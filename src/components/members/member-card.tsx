import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Mail, Gift, Target, User, Calendar, TrendingDown } from 'lucide-react'
import { Member } from '@/lib/types'
import { analyticsService } from '@/lib/analytics-service'
import { cn } from '@/lib/utils'

interface MemberCardProps {
  member: Member
  onSendEmail: (member: Member) => void
  onSendOffer: (member: Member) => void
  onRecommendPlan: (member: Member) => void
}

export function MemberCard({ member, onSendEmail, onSendOffer, onRecommendPlan }: MemberCardProps) {
  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High':
        return 'destructive'
      case 'Medium':
        return 'secondary'
      case 'Low':
        return 'default'
      default:
        return 'outline'
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Active':
        return 'default'
      case 'At-Risk':
        return 'secondary'
      case 'Inactive':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const formatCurrency = (amount: number) => {
    return analyticsService.formatCurrency(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysSinceLastVisit = () => {
    const lastVisit = new Date(member.lastVisit)
    const today = new Date()
    const diffTime = Math.abs(today.getTime() - lastVisit.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const daysSinceLastVisit = getDaysSinceLastVisit()

  return (
    <Card className={cn(
      "transition-all hover:shadow-md",
      member.riskLevel === 'High' && "border-red-200 dark:border-red-800",
      member.status === 'Inactive' && "border-red-200 dark:border-red-800 bg-red-50/30 dark:bg-red-950/30"
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Badge variant={getStatusBadgeVariant(member.status)}>
              {member.status}
            </Badge>
            <Badge variant={getRiskBadgeVariant(member.riskLevel)}>
              Risk: {member.riskLevel}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div>
            <div className="text-muted-foreground">Membership</div>
            <div className="font-medium">{member.membershipType}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Total Spent</div>
            <div className="font-medium">{formatCurrency(member.totalSpent)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Attendance</div>
            <div className="font-medium">{member.attendanceCount} visits</div>
          </div>
          <div>
            <div className="text-muted-foreground">Last Visit</div>
            <div className={cn(
              "font-medium",
              daysSinceLastVisit > 14 && "text-orange-600 dark:text-orange-400",
              daysSinceLastVisit > 30 && "text-red-600 dark:text-red-400"
            )}>
              {formatDate(member.lastVisit)}
              {daysSinceLastVisit > 7 && (
                <span className="text-xs ml-1">
                  ({daysSinceLastVisit} days ago)
                </span>
              )}
            </div>
          </div>
        </div>

        {member.riskLevel === 'High' && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center space-x-2 text-red-800 dark:text-red-200">
              <TrendingDown className="w-4 h-4" />
              <span className="text-sm font-medium">High churn risk detected</span>
            </div>
            <p className="text-xs text-red-700 dark:text-red-300 mt-1">
              Member hasn't visited in {daysSinceLastVisit} days and shows declining engagement.
            </p>
          </div>
        )}

        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onSendEmail(member)}
            className="flex-1"
          >
            <Mail className="w-4 h-4 mr-2" />
            Email
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onSendOffer(member)}
            className="flex-1"
          >
            <Gift className="w-4 h-4 mr-2" />
            Offer
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onRecommendPlan(member)}
            className="flex-1"
          >
            <Target className="w-4 h-4 mr-2" />
            Plan
          </Button>
        </div>

        <div className="mt-3 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>Joined {formatDate(member.joinDate)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
