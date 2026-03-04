"use client"

import { HeroSection } from '@/components/marketing/hero-section'
import { FeaturesShowcase } from '@/components/marketing/features-showcase'
import { PricingSection } from '@/components/marketing/pricing-section'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Star, 
  ArrowRight, 
  CheckCircle2,
  Users,
  TrendingUp,
  Shield,
  Award
} from 'lucide-react'

export default function LandingPage() {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Owner, FitZone Gym",
      content: "FitGuidance Pro increased our revenue by 30% in just 6 months. The churn prediction is incredibly accurate!",
      rating: 5,
      image: "SJ"
    },
    {
      name: "Mike Chen",
      role: "Chain Manager, PowerFit",
      content: "Managing 12 locations is now effortless. The AI insights help us make data-driven decisions across all gyms.",
      rating: 5,
      image: "MC"
    },
    {
      name: "Elena Rodriguez",
      role: "Operations Director, FlexFit",
      content: "The automated member retention campaigns saved us countless hours and dramatically improved our retention rates.",
      rating: 5,
      image: "ER"
    }
  ]

  const stats = [
    { value: "500+", label: "Gyms Trust Us" },
    { value: "25%", label: "Average Revenue Increase" },
    { value: "40%", label: "Churn Reduction" },
    { value: "99.9%", label: "Uptime Guarantee" }
  ]

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">FitGuidance Pro</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground">Features</a>
              <a href="#pricing" className="text-muted-foreground hover:text-foreground">Pricing</a>
              <a href="#testimonials" className="text-muted-foreground hover:text-foreground">Reviews</a>
              <Button>Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <HeroSection />

      {/* Social Proof */}
      <section className="py-16 px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-muted-foreground mb-8">Trusted by leading fitness businesses worldwide</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-3xl font-bold text-blue-600">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features">
        <FeaturesShowcase />
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              <Award className="w-4 h-4 mr-2" />
              Why Choose Us
            </Badge>
            <h2 className="text-4xl font-bold mb-4">
              Transform Your Gym Business Today
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-6">
                Stop Losing Members. Start Growing Revenue.
              </h3>
              <div className="space-y-4">
                {[
                  "Predict which members will cancel before they do",
                  "Automate personalized retention campaigns",
                  "Optimize pricing and class schedules with AI",
                  "Get actionable insights, not just pretty charts",
                  "Scale your business with confidence"
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mr-3" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
              <Button size="lg" className="mt-8">
                Start Your Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl transform rotate-6" />
              <Card className="relative bg-white shadow-xl">
                <CardHeader>
                  <CardTitle>Live Demo Dashboard</CardTitle>
                  <CardDescription>See real-time insights in action</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium">Revenue This Month</span>
                      <span className="text-green-600 font-bold">+25% ↗</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Active Members</span>
                      <span className="text-blue-600 font-bold">1,247</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <span className="text-sm font-medium">At-Risk Members</span>
                      <span className="text-orange-600 font-bold">18 (-60%)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              <Star className="w-4 h-4 mr-2" />
              Customer Stories
            </Badge>
            <h2 className="text-4xl font-bold mb-4">
              Join Hundreds of Successful Gym Owners
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 italic">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                      <span className="font-semibold text-blue-600">
                        {testimonial.image}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing">
        <PricingSection />
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your Gym Business?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Join 500+ successful gym owners who've increased revenue by 25% with AI-powered insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
              Start 14-Day Free Trial
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
              Book a Demo
            </Button>
          </div>
          <p className="text-sm opacity-75 mt-4">
            No credit card required • Setup in 5 minutes • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="font-bold">FitGuidance Pro</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered fitness business management platform
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Features</li>
                <li>Pricing</li>
                <li>API</li>
                <li>Integrations</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Documentation</li>
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Status</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>About</li>
                <li>Blog</li>
                <li>Careers</li>
                <li>Privacy</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2024 FitGuidance Pro. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
