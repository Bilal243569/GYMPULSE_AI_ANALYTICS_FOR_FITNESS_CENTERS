interface AnalyticsData {
  kpis: {
    totalSales: number
    forecastedSales: number
    activeMembers: number
    atRiskMembers: number
    salesGrowth: number
    memberGrowth: number
    totalMembers: number
    averageSpendPerMember: number
    churnRate: number
    retentionRate: number
  }
  memberAnalytics: {
    totalMembers: number
    activeMembers: number
    atRiskMembers: number
    inactiveMembers: number
    churnRate: number
    retentionRate: number
    riskDistribution: {
      high: number
      medium: number
      low: number
    }
  }
  members: any[]
}

class AnalyticsService {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>()
  
  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data as T
    }
    return null
  }
  
  private setCachedData<T>(key: string, data: T, ttlMinutes: number = 5): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000
    })
  }

  async getAnalyticsData(): Promise<AnalyticsData> {
    const cacheKey = 'analytics-data'
    const cached = this.getCachedData<AnalyticsData>(cacheKey)
    if (cached) return cached

    try {
      const [kpisResponse, membersResponse] = await Promise.all([
        fetch('/api/kpis'),
        fetch('/api/members')
      ])

      const kpisResult = await kpisResponse.json()
      const membersResult = await membersResponse.json()

      if (!kpisResult.success || !membersResult.success) {
        throw new Error('Failed to fetch analytics data')
      }

      const members = membersResult.data
      const kpis = kpisResult.data

      // Calculate additional analytics
      const activeMembers = members.filter((m: any) => m.status === 'Active').length
      const atRiskMembers = members.filter((m: any) => m.status === 'At-Risk').length
      const inactiveMembers = members.filter((m: any) => m.status === 'Inactive').length
      const totalMembers = members.length

      // Calculate risk distribution
      const riskDistribution = {
        high: (members.filter((m: any) => m.riskLevel === 'High').length / totalMembers) * 100,
        medium: (members.filter((m: any) => m.riskLevel === 'Medium').length / totalMembers) * 100,
        low: (members.filter((m: any) => m.riskLevel === 'Low').length / totalMembers) * 100
      }

      // Calculate churn and retention rates
      const churnRate = totalMembers > 0 ? (inactiveMembers / totalMembers) * 100 : 0
      const retentionRate = totalMembers > 0 ? (activeMembers / totalMembers) * 100 : 0

      const analyticsData: AnalyticsData = {
        kpis: {
          ...kpis,
          churnRate: Math.round(churnRate * 10) / 10,
          retentionRate: Math.round(retentionRate * 10) / 10
        },
        memberAnalytics: {
          totalMembers,
          activeMembers,
          atRiskMembers,
          inactiveMembers,
          churnRate: Math.round(churnRate * 10) / 10,
          retentionRate: Math.round(retentionRate * 10) / 10,
          riskDistribution: {
            high: Math.round(riskDistribution.high * 10) / 10,
            medium: Math.round(riskDistribution.medium * 10) / 10,
            low: Math.round(riskDistribution.low * 10) / 10
          }
        },
        members
      }

      this.setCachedData(cacheKey, analyticsData)
      return analyticsData
    } catch (error) {
      console.error('Error fetching analytics data:', error)
      throw error
    }
  }

  async getDashboardKPIs() {
    const analytics = await this.getAnalyticsData()
    return analytics.kpis
  }

  async getMemberAnalytics() {
    const analytics = await this.getAnalyticsData()
    return analytics.memberAnalytics
  }

  async getMembers() {
    const analytics = await this.getAnalyticsData()
    return analytics.members
  }

  // Currency formatting utility for PKR
  formatCurrency(amount: number): string {
    return `PKR ${amount.toLocaleString()}`
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear()
  }
}

export const analyticsService = new AnalyticsService()
export type { AnalyticsData }
