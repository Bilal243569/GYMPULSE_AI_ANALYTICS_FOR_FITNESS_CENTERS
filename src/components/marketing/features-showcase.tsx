import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Brain, 
  TrendingUp, 
  Users, 
  Mail, 
  BarChart3, 
  Shield,
  Zap,
  Target,
  Calendar,
  DollarSign,
  AlertTriangle,
  Smartphone
} from 'lucide-react'

export function FeaturesShowcase() {
  const features = [
    {
      category: "AI & Machine Learning",
      icon: Brain,
      items: [
        {
          title: "Churn Prediction",
          description: "Identify at-risk members 60 days in advance with 95% accuracy",
          icon: AlertTriangle,
          highlight: true
        },
        {
          title: "Revenue Forecasting",
          description: "Predict future revenue with multiple ML models and confidence intervals",
          icon: TrendingUp,
          highlight: true
        },
        {
          title: "Member Segmentation",
          description: "AI-powered customer segments for targeted marketing campaigns",
          icon: Users,
          highlight: false
        }
      ]
    },
    {
      category: "Analytics & Insights",
      icon: BarChart3,
      items: [
        {
          title: "Real-time Dashboard",
          description: "Live KPIs, trends, and performance metrics updated in real-time",
          icon: Zap,
          highlight: true
        },
        {
          title: "Advanced Reporting",
          description: "Customizable reports with drill-down capabilities and export options",
          icon: BarChart3,
          highlight: false
        },
        {
          title: "Attendance Analytics",
          description: "Heat maps, patterns, and optimization insights for class scheduling",
          icon: Calendar,
          highlight: false
        }
      ]
    },
    {
      category: "Member Engagement",
      icon: Users,
      items: [
        {
          title: "Automated Campaigns",
          description: "Trigger-based email and SMS campaigns based on member behavior",
          icon: Mail,
          highlight: true
        },
        {
          title: "Retention Strategies",
          description: "Personalized intervention plans for different risk levels",
          icon: Target,
          highlight: false
        },
        {
          title: "Mobile Notifications",
          description: "Push notifications and in-app messaging for member engagement",
          icon: Smartphone,
          highlight: false
        }
      ]
    },
    {
      category: "Business Intelligence",
      icon: DollarSign,
      items: [
        {
          title: "Financial Analytics",
          description: "Revenue optimization, cost analysis, and profitability insights",
          icon: DollarSign,
          highlight: true
        },
        {
          title: "Competitive Analysis",
          description: "Market benchmarking and competitive positioning insights",
          icon: TrendingUp,
          highlight: false
        },
        {
          title: "ROI Tracking",
          description: "Campaign effectiveness and return on investment measurement",
          icon: Target,
          highlight: false
        }
      ]
    }
  ]

  return (
    <div className="py-24 px-6 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4">
            <Zap className="w-4 h-4 mr-2" />
            Powerful Features
          </Badge>
          <h2 className="text-4xl font-bold mb-4">
            Everything You Need to Grow Your Fitness Business
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From AI-powered predictions to automated member engagement, 
            our platform provides comprehensive tools for modern gym management.
          </p>
        </div>

        <div className="space-y-12">
          {features.map((category, categoryIndex) => (
            <div key={categoryIndex}>
              {/* Category Header */}
              <div className="flex items-center mb-8">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mr-4">
                  <category.icon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{category.category}</h3>
                  <div className="w-20 h-1 bg-blue-600 rounded-full mt-1" />
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                {category.items.map((feature, featureIndex) => (
                  <Card 
                    key={featureIndex}
                    className={`relative transition-all hover:shadow-lg ${
                      feature.highlight 
                        ? 'border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/30' 
                        : ''
                    }`}
                  >
                    {feature.highlight && (
                      <div className="absolute -top-2 -right-2">
                        <Badge className="bg-blue-500 text-white">Popular</Badge>
                      </div>
                    )}
                    
                    <CardHeader>
                      <CardTitle className="flex items-center text-lg">
                        <feature.icon className="w-5 h-5 mr-2 text-blue-600" />
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent>
                      <CardDescription className="text-base">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Integration Section */}
        <div className="mt-20 p-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-white text-center">
          <Shield className="w-16 h-16 mx-auto mb-6 opacity-80" />
          <h3 className="text-3xl font-bold mb-4">Enterprise-Grade Security & Integrations</h3>
          <p className="text-xl opacity-90 mb-8 max-w-3xl mx-auto">
            GDPR compliant, SOC 2 certified, with seamless integrations to your existing systems.
            API-first architecture for custom integrations and white-label solutions.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold">99.9%</div>
              <div className="text-sm opacity-80">Uptime SLA</div>
            </div>
            <div>
              <div className="text-2xl font-bold">256-bit</div>
              <div className="text-sm opacity-80">SSL Encryption</div>
            </div>
            <div>
              <div className="text-2xl font-bold">50+</div>
              <div className="text-sm opacity-80">Integrations</div>
            </div>
            <div>
              <div className="text-2xl font-bold">24/7</div>
              <div className="text-sm opacity-80">Support</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
