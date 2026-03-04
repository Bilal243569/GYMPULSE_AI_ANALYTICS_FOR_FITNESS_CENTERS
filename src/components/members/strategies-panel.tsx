import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  AlertTriangle, 
  TrendingUp, 
  Heart, 
  Gift, 
  MessageCircle, 
  Target,
  Star,
  Dumbbell,
  Calendar
} from 'lucide-react'
import { RiskLevel } from '@/lib/types'

interface StrategiesPanelProps {
  selectedRiskLevel: RiskLevel | null
  memberCount: number
}

const strategies = {
  High: {
    icon: AlertTriangle,
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    borderColor: 'border-red-200 dark:border-red-800',
    title: 'High Risk Members',
    description: 'Urgent intervention required to prevent churn',
    actions: [
      {
        icon: Gift,
        title: '20% Discount Offer',
        description: 'Immediate membership renewal discount to incentivize retention',
        priority: 'urgent'
      },
      {
        icon: MessageCircle,
        title: 'Personal Consultation',
        description: 'Schedule one-on-one meeting with fitness advisor',
        priority: 'urgent'
      },
      {
        icon: Heart,
        title: 'Motivational Content',
        description: 'Send success stories and transformation videos',
        priority: 'high'
      },
      {
        icon: Target,
        title: 'Goal Reset Session',
        description: 'Help member redefine and achieve realistic fitness goals',
        priority: 'high'
      }
    ]
  },
  Medium: {
    icon: TrendingUp,
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    title: 'Medium Risk Members',
    description: 'Proactive engagement to maintain motivation',
    actions: [
      {
        icon: Dumbbell,
        title: 'Free Personal Training',
        description: 'Complimentary session to re-engage and motivate',
        priority: 'high'
      },
      {
        icon: Calendar,
        title: 'Group Challenges',
        description: 'Invite to fitness competitions and social events',
        priority: 'medium'
      },
      {
        icon: Star,
        title: 'Workout Tips',
        description: 'Personalized exercise and nutrition recommendations',
        priority: 'medium'
      },
      {
        icon: Gift,
        title: 'Referral Incentive',
        description: 'Offer rewards for bringing friends to the gym',
        priority: 'low'
      }
    ]
  },
  Low: {
    icon: Heart,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-950/30',
    borderColor: 'border-green-200 dark:border-green-800',
    title: 'Low Risk Members',
    description: 'Appreciation and loyalty programs for engaged members',
    actions: [
      {
        icon: Heart,
        title: 'Appreciation Email',
        description: 'Thank loyal members and highlight their achievements',
        priority: 'medium'
      },
      {
        icon: Gift,
        title: 'Loyalty Rewards',
        description: 'Exclusive member perks and early access to new programs',
        priority: 'medium'
      },
      {
        icon: Target,
        title: 'Advanced Programs',
        description: 'Offer specialized training and nutrition coaching',
        priority: 'low'
      },
      {
        icon: Star,
        title: 'Ambassador Program',
        description: 'Invite to become gym ambassadors and mentors',
        priority: 'low'
      }
    ]
  }
}

export function StrategiesPanel({ selectedRiskLevel, memberCount }: StrategiesPanelProps) {
  if (!selectedRiskLevel) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Retention Strategies</CardTitle>
          <CardDescription>
            Select a risk level to view targeted member retention strategies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Click on a member risk level tab to see specific retention strategies
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const strategy = strategies[selectedRiskLevel]
  const IconComponent = strategy.icon

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive" className="text-xs">Urgent</Badge>
      case 'high':
        return <Badge variant="secondary" className="text-xs">High</Badge>
      case 'medium':
        return <Badge variant="outline" className="text-xs">Medium</Badge>
      case 'low':
        return <Badge variant="outline" className="text-xs opacity-60">Low</Badge>
      default:
        return null
    }
  }

  return (
    <Card className={`${strategy.borderColor}`}>
      <CardHeader className={strategy.bgColor}>
        <div className="flex items-center space-x-3">
          <IconComponent className={`w-6 h-6 ${strategy.color}`} />
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span>{strategy.title}</span>
              <Badge variant="outline">{memberCount} members</Badge>
            </CardTitle>
            <CardDescription>{strategy.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {strategy.actions.map((action, index) => {
          const ActionIcon = action.icon
          return (
            <div
              key={index}
              className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <ActionIcon className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-medium text-sm">{action.title}</h4>
                  {getPriorityBadge(action.priority)}
                </div>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
              <Button size="sm" variant="outline" className="text-xs">
                Apply
              </Button>
            </div>
          )
        })}
        
        <div className="pt-4 border-t">
          <div className="flex space-x-2">
            <Button className="flex-1" size="sm">
              Apply All {selectedRiskLevel} Risk Strategies
            </Button>
            <Button variant="outline" size="sm">
              Customize
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
