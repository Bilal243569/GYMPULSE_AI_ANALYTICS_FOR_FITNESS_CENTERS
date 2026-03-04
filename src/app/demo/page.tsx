"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { 
  ArrowLeft,
  Star, 
  TrendingUp, 
  Users, 
  DollarSign,
  Brain,
  Zap,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  AlertTriangle
} from 'lucide-react'

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">FitGuidance Pro</span>
            </div>
            
            <Button asChild>
              <Link href="/landing">Full Marketing Site</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <Zap className="w-4 h-4 mr-2" />
              Product Demo
            </Badge>
            
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Transform Your Gym Business
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              See how FitGuidance Pro uses AI to increase revenue by 25% and reduce churn by 40%
            </p>
          </div>

          {/* Demo Dashboard */}
          <Card className="mb-12 shadow-2xl">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-6 h-6 mr-2" />
                Live Demo Dashboard
              </CardTitle>
              <CardDescription>
                Real-time insights from your actual gym data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border-l-4 border-green-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                      <p className="text-2xl font-bold text-green-600">PKR45,231</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-xs text-green-600 mt-1">+25% increase</p>
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border-l-4 border-blue-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Members</p>
                      <p className="text-2xl font-bold text-blue-600">1,247</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-500" />
                  </div>
                  <p className="text-xs text-blue-600 mt-1">142 this month</p>
                </div>

                <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg border-l-4 border-orange-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">At-Risk Members</p>
                      <p className="text-2xl font-bold text-orange-600">18</p>
                    </div>
                    <AlertTriangle className="w-8 h-8 text-orange-500" />
                  </div>
                  <p className="text-xs text-orange-600 mt-1">-60% from last month</p>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border-l-4 border-purple-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Predicted Revenue</p>
                      <p className="text-2xl font-bold text-purple-600">$52K</p>
                    </div>
                    <Brain className="w-8 h-8 text-purple-500" />
                  </div>
                  <p className="text-xs text-purple-600 mt-1">Next 30 days</p>
                </div>
              </div>

              <div className="text-center">
                <Button asChild>
                  <Link href="/">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Try the Full Dashboard
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Key Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center">
              <CardContent className="p-6">
                <Brain className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">AI Predictions</h3>
                <p className="text-muted-foreground">
                  Predict member churn 60 days in advance with 95% accuracy
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Revenue Growth</h3>
                <p className="text-muted-foreground">
                  Increase revenue by 25% with data-driven insights
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <Users className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Member Retention</h3>
                <p className="text-muted-foreground">
                  Reduce churn by 40% with automated interventions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Benefits */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>Why Gym Owners Choose FitGuidance Pro</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {[
                    "Predict which members will cancel before they do",
                    "Automate personalized retention campaigns",
                    "Optimize pricing and class schedules with AI",
                    "Get actionable insights, not just pretty charts"
                  ].map((benefit, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mr-3" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
                  <div className="text-muted-foreground">Gyms Trust Us</div>
                  <div className="flex justify-center mt-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">4.9/5 Customer Rating</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <div className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-12">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Business?</h2>
            <p className="text-xl opacity-90 mb-8">
              Join 500+ successful gym owners. Start your 14-day free trial today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100" asChild>
                <Link href="/landing">
                  View Full Marketing Site
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600" asChild>
                <Link href="/">
                  Try Live Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}