"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Brain, 
  Bot, 
  Zap, 
  Eye, 
  MessageSquare, 
  Target, 
  Gamepad2, 
  Cpu, 
  Sparkles,
  TrendingUp,
  Users,
  Dumbbell,
  Camera,
  Smartphone,
  Headphones,
  Shield,
  Coins,
  BarChart3
} from 'lucide-react'

interface InnovationFeature {
  id: string
  title: string
  description: string
  technology: string
  benefit: string
  complexity: 'Low' | 'Medium' | 'High'
  roi: number
  status: 'Concept' | 'Development' | 'Ready' | 'Implemented'
  category: 'AI' | 'ML' | 'AR/VR' | 'IoT' | 'Blockchain'
  icon: React.ReactNode
}

interface AITechnique {
  name: string
  description: string
  application: string
  benefits: string[]
  implementation: string
  realWorldExample: string
  icon: React.ReactNode
}

export function AIInnovationShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [showDetails, setShowDetails] = useState<string | null>(null)

  const innovationFeatures: InnovationFeature[] = [
    {
      id: 'ai-trainer',
      title: 'AI Personal Trainer Assistant',
      description: 'Computer vision-powered real-time form correction and personalized workout recommendations',
      technology: 'Computer Vision + NLP + Machine Learning',
      benefit: 'Reduces injury risk by 40%, improves workout effectiveness by 60%',
      complexity: 'High',
      roi: 2.8,
      status: 'Development',
      category: 'AI',
      icon: <Brain className="h-6 w-6" />
    },
    {
      id: 'predictive-maintenance',
      title: 'Predictive Equipment Maintenance',
      description: 'IoT sensors with ML algorithms to predict equipment failures before they occur',
      technology: 'IoT Sensors + Predictive Analytics + Edge Computing',
      benefit: 'Prevents 85% of unexpected breakdowns, reduces maintenance costs by 30%',
      complexity: 'Medium',
      roi: 3.5,
      status: 'Ready',
      category: 'IoT',
      icon: <Cpu className="h-6 w-6" />
    },
    {
      id: 'vr-fitness',
      title: 'Virtual Reality Fitness Classes',
      description: 'Immersive VR workout experiences with real-time biometric monitoring',
      technology: 'VR Headsets + Motion Tracking + Biometric Sensors',
      benefit: 'Increases engagement by 70%, enables remote participation',
      complexity: 'High',
      roi: 2.2,
      status: 'Concept',
      category: 'AR/VR',
      icon: <Eye className="h-6 w-6" />
    },
    {
      id: 'blockchain-rewards',
      title: 'Blockchain Loyalty System',
      description: 'Secure, transparent reward points with partner gym integrations',
      technology: 'Blockchain + Smart Contracts + NFT Rewards',
      benefit: 'Increases member retention by 25%, enables ecosystem partnerships',
      complexity: 'Medium',
      roi: 1.9,
      status: 'Concept',
      category: 'Blockchain',
      icon: <Coins className="h-6 w-6" />
    },
    {
      id: 'llm-chatbot',
      title: 'Intelligent Member Support Bot',
      description: 'GPT-powered chatbot for 24/7 member support, workout planning, and nutrition advice',
      technology: 'Large Language Models + RAG + Knowledge Base',
      benefit: 'Reduces support costs by 50%, improves member satisfaction by 35%',
      complexity: 'Medium',
      roi: 4.1,
      status: 'Ready',
      category: 'AI',
      icon: <MessageSquare className="h-6 w-6" />
    },
    {
      id: 'reinforcement-learning',
      title: 'RL-Based Retention Optimization',
      description: 'Reinforcement learning to optimize member retention strategies in real-time',
      technology: 'Reinforcement Learning + Multi-Armed Bandits + A/B Testing',
      benefit: 'Improves retention campaigns effectiveness by 45%',
      complexity: 'High',
      roi: 3.2,
      status: 'Development',
      category: 'ML',
      icon: <Target className="h-6 w-6" />
    },
    {
      id: 'gamification-ai',
      title: 'AI-Powered Gamification Engine',
      description: 'Personalized challenges and achievements based on individual behavior patterns',
      technology: 'Behavioral AI + Game Theory + Psychology Models',
      benefit: 'Increases workout frequency by 55%, improves long-term engagement',
      complexity: 'Medium',
      roi: 2.7,
      status: 'Ready',
      category: 'AI',
      icon: <Gamepad2 className="h-6 w-6" />
    },
    {
      id: 'ar-workout',
      title: 'Augmented Reality Workout Guide',
      description: 'AR overlays showing proper form, rep counting, and real-time feedback',
      technology: 'Augmented Reality + Computer Vision + Mobile SDK',
      benefit: 'Improves workout quality by 50%, reduces need for personal trainers',
      complexity: 'High',
      roi: 2.4,
      status: 'Concept',
      category: 'AR/VR',
      icon: <Camera className="h-6 w-6" />
    }
  ]

  const aiTechniques: AITechnique[] = [
    {
      name: 'Generative AI for Personalized Fitness Plans',
      description: 'Using large language models to create customized workout and nutrition plans',
      application: 'Generate unique fitness routines based on member goals, health conditions, and preferences',
      benefits: [
        'Infinite variety in workout plans',
        'Personalized nutrition recommendations',
        'Adaptive programming based on progress',
        'Natural language interaction for plan modifications'
      ],
      implementation: 'Fine-tuned LLM on fitness data + RAG with exercise database + member profile integration',
      realWorldExample: 'Nike Training Club uses AI to personalize workouts, while MyFitnessPal employs ML for nutrition suggestions',
      icon: <Sparkles className="h-5 w-5" />
    },
    {
      name: 'Reinforcement Learning for Retention',
      description: 'RL algorithms that learn optimal retention strategies through trial and reward',
      application: 'Dynamically adjust member engagement tactics based on real-time behavioral feedback',
      benefits: [
        'Self-improving retention campaigns',
        'Optimal timing for interventions',
        'Personalized incentive structures',
        'Continuous strategy optimization'
      ],
      implementation: 'Multi-armed bandit algorithms + member behavior tracking + reward function optimization',
      realWorldExample: 'Spotify uses RL for playlist recommendations, Netflix for content personalization',
      icon: <Target className="h-5 w-5" />
    },
    {
      name: 'Computer Vision for Form Analysis',
      description: 'Real-time exercise form correction using pose estimation and biomechanical analysis',
      application: 'Monitor member workouts and provide instant feedback on exercise execution',
      benefits: [
        'Injury prevention through proper form',
        'Automated personal training assistance',
        'Progress tracking through movement quality',
        'Data-driven workout optimization'
      ],
      implementation: 'Pose estimation models + biomechanical analysis + real-time video processing',
      realWorldExample: 'Mirror Home Gym and Tonal use computer vision for form feedback and rep counting',
      icon: <Eye className="h-5 w-5" />
    },
    {
      name: 'Predictive Analytics for Churn Prevention',
      description: 'ML models that predict member churn probability and trigger preventive actions',
      application: 'Identify at-risk members before they cancel and deploy targeted retention strategies',
      benefits: [
        'Proactive churn prevention',
        'Higher retention rates',
        'Optimized marketing spend',
        'Improved member lifetime value'
      ],
      implementation: 'Ensemble ML models + feature engineering + automated intervention triggers',
      realWorldExample: 'Planet Fitness and LA Fitness use predictive analytics to reduce member churn',
      icon: <TrendingUp className="h-5 w-5" />
    },
    {
      name: 'Natural Language Processing for Feedback Analysis',
      description: 'Analyze member feedback, reviews, and communications to extract actionable insights',
      application: 'Process unstructured feedback data to identify improvement opportunities and satisfaction drivers',
      benefits: [
        'Automated sentiment analysis',
        'Trend identification in feedback',
        'Priority-based improvement planning',
        'Real-time satisfaction monitoring'
      ],
      implementation: 'Transformer models + sentiment analysis + topic modeling + automated reporting',
      realWorldExample: 'Equinox uses NLP to analyze member feedback and improve service quality',
      icon: <MessageSquare className="h-5 w-5" />
    },
    {
      name: 'IoT and Edge AI for Smart Equipment',
      description: 'Connected gym equipment with embedded AI for personalized experiences',
      application: 'Smart machines that adjust settings, track progress, and provide coaching',
      benefits: [
        'Personalized equipment settings',
        'Automatic progress tracking',
        'Predictive maintenance',
        'Enhanced workout experiences'
      ],
      implementation: 'Edge computing devices + sensor integration + real-time AI inference',
      realWorldExample: 'Life Fitness and Technogym offer AI-enabled equipment with personalization features',
      icon: <Cpu className="h-5 w-5" />
    }
  ]

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Low': return 'bg-green-100 text-green-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'High': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Implemented': return 'bg-green-100 text-green-800'
      case 'Ready': return 'bg-blue-100 text-blue-800'
      case 'Development': return 'bg-yellow-100 text-yellow-800'
      case 'Concept': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'AI': return <Brain className="h-4 w-4" />
      case 'ML': return <BarChart3 className="h-4 w-4" />
      case 'AR/VR': return <Eye className="h-4 w-4" />
      case 'IoT': return <Cpu className="h-4 w-4" />
      case 'Blockchain': return <Coins className="h-4 w-4" />
      default: return <Zap className="h-4 w-4" />
    }
  }

  const filteredFeatures = selectedCategory === 'all' 
    ? innovationFeatures 
    : innovationFeatures.filter(f => f.category === selectedCategory)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">🚀 AI Innovation Showcase</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Cutting-edge AI technologies and innovative techniques revolutionizing gym analytics and member experience
        </p>
      </div>

      <Tabs defaultValue="features" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="features">Innovation Features</TabsTrigger>
          <TabsTrigger value="techniques">AI Techniques & Research</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 justify-center">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
            >
              All Categories
            </Button>
            {['AI', 'ML', 'AR/VR', 'IoT', 'Blockchain'].map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="flex items-center gap-1"
              >
                {getCategoryIcon(category)}
                {category}
              </Button>
            ))}
          </div>

          {/* Innovation Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeatures.map((feature) => (
              <Card key={feature.id} className="relative overflow-hidden group hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-blue-600">
                      {feature.icon}
                      <Badge variant="outline" className="text-xs">
                        {feature.category}
                      </Badge>
                    </div>
                    <Badge className={getStatusColor(feature.status)}>
                      {feature.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <span className="text-xs font-medium text-gray-600">Technology:</span>
                      <p className="text-sm mt-1">{feature.technology}</p>
                    </div>
                    
                    <div>
                      <span className="text-xs font-medium text-gray-600">Key Benefit:</span>
                      <p className="text-sm mt-1 text-green-700">{feature.benefit}</p>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <Badge className={getComplexityColor(feature.complexity)} variant="secondary">
                          {feature.complexity}
                        </Badge>
                        <span className="text-sm font-medium text-blue-600">
                          ROI: {feature.roi}x
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowDetails(showDetails === feature.id ? null : feature.id)}
                      >
                        {showDetails === feature.id ? 'Hide' : 'Details'}
                      </Button>
                    </div>
                    
                    {showDetails === feature.id && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm">
                        <h4 className="font-medium mb-2">Implementation Details:</h4>
                        <p className="text-gray-700 mb-2">
                          This feature leverages {feature.technology.toLowerCase()} to deliver {feature.benefit.toLowerCase()}.
                        </p>
                        <p className="text-gray-700">
                          Expected implementation complexity is {feature.complexity.toLowerCase()} with an estimated ROI of {feature.roi}x within 12-18 months.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="techniques" className="space-y-6">
          <div className="grid gap-6">
            {aiTechniques.map((technique, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                      {technique.icon}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{technique.name}</CardTitle>
                      <CardDescription>{technique.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                          <Dumbbell className="h-4 w-4" />
                          Gym Application
                        </h4>
                        <p className="text-sm text-gray-700">{technique.application}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          Key Benefits
                        </h4>
                        <ul className="space-y-1">
                          {technique.benefits.map((benefit, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="text-green-500 mt-1">•</span>
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-purple-700 mb-2 flex items-center gap-2">
                          <Cpu className="h-4 w-4" />
                          Implementation
                        </h4>
                        <p className="text-sm text-gray-700">{technique.implementation}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-orange-700 mb-2 flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Real-World Example
                        </h4>
                        <p className="text-sm text-gray-700">{technique.realWorldExample}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Future Roadmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Innovation Roadmap 2024-2025
          </CardTitle>
          <CardDescription>
            Strategic implementation timeline for AI-powered gym analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-700 mb-2">Q1 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>• LLM Chatbot Implementation</li>
                  <li>• Predictive Maintenance Setup</li>
                  <li>• Basic Gamification Engine</li>
                </ul>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-700 mb-2">Q2 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>• Computer Vision Form Analysis</li>
                  <li>• RL Retention Optimization</li>
                  <li>• IoT Sensor Network</li>
                </ul>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-700 mb-2">Q3 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>• AR Workout Guide Pilot</li>
                  <li>• Advanced Personalization</li>
                  <li>• Blockchain Rewards Beta</li>
                </ul>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-orange-700 mb-2">Q4 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>• VR Fitness Classes Launch</li>
                  <li>• AI Personal Trainer</li>
                  <li>• Full Ecosystem Integration</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
