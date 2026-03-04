import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Brain, 
  TrendingUp, 
  Users, 
  Target, 
  Star,
  CheckCircle2,
  ArrowRight,
  Zap
} from 'lucide-react'

export function HeroSection() {
  return (
    <div className="relative">
      {/* Hero Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
      
      <div className="relative px-6 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <Zap className="w-4 h-4 mr-2" />
              AI-Powered Fitness Management
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              FitGuidance Pro
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Transform your fitness business with AI-powered analytics, member retention strategies, 
              and predictive insights that drive growth and maximize revenue.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" size="lg">
                View Demo
              </Button>
            </div>
          </div>
          
          {/* Key Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="border-0 shadow-lg bg-white/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI Predictions</h3>
                <p className="text-muted-foreground">
                  Predict member churn, forecast revenue, and optimize business decisions with advanced ML models.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg bg-white/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Revenue Growth</h3>
                <p className="text-muted-foreground">
                  Increase revenue by 25% on average through data-driven member retention and upselling strategies.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg bg-white/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Member Retention</h3>
                <p className="text-muted-foreground">
                  Reduce churn by 40% with automated at-risk member identification and targeted interventions.
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Stats */}
          <div className="bg-white/30 backdrop-blur-sm rounded-2xl p-8 border">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-600">500+</div>
                <div className="text-sm text-muted-foreground">Gyms Served</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">25%</div>
                <div className="text-sm text-muted-foreground">Avg Revenue Increase</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-600">40%</div>
                <div className="text-sm text-muted-foreground">Churn Reduction</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-600">95%</div>
                <div className="text-sm text-muted-foreground">Customer Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
