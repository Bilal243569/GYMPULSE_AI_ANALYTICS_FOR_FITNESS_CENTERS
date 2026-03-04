import Papa from 'papaparse'

export interface GymDataRow {
  NEW_EXT: string
  CR: string
  DATE: string
  MEMBERSHIP_PACKAGE: string
  MEMBERSHIP_MONTH: string
  MC_NAME: string
  NAME: string
  CASH_AMOUNT: number | null
  CHEQUE_NUM: string
  CHEQUE_AMOUNT: number | null
  CREDIT_CARD_NUM: string
  CREDIT_CARD_AMOUNT: number | null
  TOTAL_AMOUNT: number
  REG_FEE: number | null
  MEMBERSHIP_FEE: number | null
  MEMB: number | null
  TAX_5_PERCENT: number | null
  TOTAL: number
  DIFF: number | null
  REMARKS: string
  PAYMENT_METHOD: string
}

export interface DataQualityReport {
  totalRows: number
  missingValues: Record<string, number>
  duplicates: number
  dataTypes: Record<string, string>
  outliers: Record<string, number>
  recommendations: string[]
}

export interface CleanedDataset {
  data: GymDataRow[]
  qualityReport: DataQualityReport
  cleaningActions: string[]
}

export class DatasetAnalyzer {
  private rawData: any[] = []
  
  async loadDataset(csvContent: string): Promise<void> {
    return new Promise((resolve, reject) => {
      Papa.parse(csvContent, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          this.rawData = results.data
          resolve()
        },
        error: (error) => {
          reject(error)
        }
      })
    })
  }

  analyzeDataQuality(): DataQualityReport {
    const totalRows = this.rawData.length
    const missingValues: Record<string, number> = {}
    const dataTypes: Record<string, string> = {}
    const outliers: Record<string, number> = {}
    
    // Analyze each column
    const sampleRow = this.rawData[0]
    Object.keys(sampleRow).forEach(column => {
      // Count missing values
      const missing = this.rawData.filter(row => 
        !row[column] || row[column] === '' || row[column] === null || row[column] === undefined
      ).length
      missingValues[column] = missing

      // Determine data type
      const nonEmptyValues = this.rawData
        .filter(row => row[column] && row[column] !== '')
        .map(row => row[column])
      
      if (nonEmptyValues.length > 0) {
        const sample = nonEmptyValues[0]
        if (!isNaN(Number(sample)) && sample !== '') {
          dataTypes[column] = 'numeric'
          
          // Check for outliers in numeric columns
          const numericValues = nonEmptyValues.map(v => Number(v)).filter(v => !isNaN(v))
          if (numericValues.length > 0) {
            const q1 = this.quantile(numericValues, 0.25)
            const q3 = this.quantile(numericValues, 0.75)
            const iqr = q3 - q1
            const lowerBound = q1 - 1.5 * iqr
            const upperBound = q3 + 1.5 * iqr
            
            outliers[column] = numericValues.filter(v => v < lowerBound || v > upperBound).length
          }
        } else if (this.isDate(sample)) {
          dataTypes[column] = 'date'
        } else {
          dataTypes[column] = 'text'
        }
      }
    })

    // Check for duplicates
    const duplicates = this.rawData.length - new Set(this.rawData.map(row => JSON.stringify(row))).size

    // Generate recommendations
    const recommendations: string[] = []
    
    Object.entries(missingValues).forEach(([column, count]) => {
      if (count > totalRows * 0.1) {
        recommendations.push(`Column "${column}" has ${count} missing values (${((count/totalRows)*100).toFixed(1)}%) - consider imputation or removal`)
      }
    })

    if (duplicates > 0) {
      recommendations.push(`Found ${duplicates} duplicate rows - recommend deduplication`)
    }

    Object.entries(outliers).forEach(([column, count]) => {
      if (count > 0) {
        recommendations.push(`Column "${column}" has ${count} outliers - review for data entry errors`)
      }
    })

    return {
      totalRows,
      missingValues,
      duplicates,
      dataTypes,
      outliers,
      recommendations
    }
  }

  cleanDataset(): CleanedDataset {
    const cleaningActions: string[] = []
    let cleanedData = [...this.rawData]

    // 1. Remove duplicates
    const originalLength = cleanedData.length
    cleanedData = cleanedData.filter((row, index, self) => 
      index === self.findIndex(r => JSON.stringify(r) === JSON.stringify(row))
    )
    if (originalLength !== cleanedData.length) {
      cleaningActions.push(`Removed ${originalLength - cleanedData.length} duplicate rows`)
    }

    // 2. Clean and standardize column names
    cleanedData = cleanedData.map(row => {
      const cleanedRow: any = {}
      Object.entries(row).forEach(([key, value]) => {
        const cleanKey = key.replace(/[^\w]/g, '_').toUpperCase()
        cleanedRow[cleanKey] = value
      })
      return cleanedRow
    })
    cleaningActions.push('Standardized column names')

    // 3. Handle missing values and convert data types
    cleanedData = cleanedData.map(row => {
      const processedRow: any = { ...row }
      
      // Convert numeric fields
      const numericFields = ['CASH_AMOUNT', 'CHEQUE_AMOUNT', 'CREDIT_CARD_AMOUNT', 'TOTAL_AMOUNT', 'REG_FEE', 'MEMBERSHIP_FEE', 'MEMB_', '_5___TAX', 'TOTAL', 'DIFF_']
      numericFields.forEach(field => {
        if (processedRow[field] !== undefined && processedRow[field] !== '' && processedRow[field] !== null) {
          const numValue = Number(processedRow[field])
          processedRow[field] = isNaN(numValue) ? 0 : numValue
        } else {
          processedRow[field] = 0
        }
      })

      // Clean date field
      if (processedRow.DATE) {
        processedRow.DATE = this.standardizeDate(processedRow.DATE)
      }

      // Ensure total amount consistency
      if (processedRow.TOTAL_AMOUNT === 0 && processedRow.TOTAL > 0) {
        processedRow.TOTAL_AMOUNT = processedRow.TOTAL
      }

      return processedRow
    })

    cleaningActions.push('Handled missing values and converted data types')

    // 4. Remove rows with critical missing data
    const beforeFilter = cleanedData.length
    cleanedData = cleanedData.filter(row => 
      row.DATE && row.NAME && (row.TOTAL_AMOUNT > 0 || row.TOTAL > 0)
    )
    if (beforeFilter !== cleanedData.length) {
      cleaningActions.push(`Removed ${beforeFilter - cleanedData.length} rows with critical missing data`)
    }

    const qualityReport = this.analyzeDataQuality()

    return {
      data: cleanedData as GymDataRow[],
      qualityReport,
      cleaningActions
    }
  }

  private quantile(arr: number[], q: number): number {
    const sorted = arr.sort((a, b) => a - b)
    const index = (sorted.length - 1) * q
    const lower = Math.floor(index)
    const upper = Math.ceil(index)
    const weight = index % 1

    return sorted[lower] * (1 - weight) + sorted[upper] * weight
  }

  private isDate(value: string): boolean {
    return !isNaN(Date.parse(value))
  }

  private standardizeDate(dateStr: string): string {
    try {
      const date = new Date(dateStr)
      return date.toISOString().split('T')[0]
    } catch {
      return dateStr
    }
  }

  // Enhanced analytics methods
  getMembershipTrends(data: GymDataRow[]): any {
    const monthlyData = data.reduce((acc, row) => {
      const date = new Date(row.DATE)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthKey,
          revenue: 0,
          members: 0,
          newMembers: 0,
          avgTransaction: 0
        }
      }
      
      acc[monthKey].revenue += row.TOTAL_AMOUNT
      acc[monthKey].members += 1
      if (row.NEW_EXT === 'NEW') {
        acc[monthKey].newMembers += 1
      }
      
      return acc
    }, {} as Record<string, any>)

    // Calculate average transaction
    Object.values(monthlyData).forEach((month: any) => {
      month.avgTransaction = month.revenue / month.members
    })

    return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))
  }

  getMemberRiskAnalysis(data: GymDataRow[]): any {
    const memberActivity = data.reduce((acc, row) => {
      const memberName = row.NAME.trim()
      if (!acc[memberName]) {
        acc[memberName] = {
          name: memberName,
          totalSpent: 0,
          transactionCount: 0,
          lastVisit: row.DATE,
          membershipType: row.MEMBERSHIP_PACKAGE,
          avgMonthlySpend: 0,
          daysSinceLastVisit: 0
        }
      }
      
      acc[memberName].totalSpent += row.TOTAL_AMOUNT
      acc[memberName].transactionCount += 1
      
      if (new Date(row.DATE) > new Date(acc[memberName].lastVisit)) {
        acc[memberName].lastVisit = row.DATE
      }
      
      return acc
    }, {} as Record<string, any>)

    // Calculate risk scores
    const now = new Date()
    const memberRisks = Object.values(memberActivity).map((member: any) => {
      const daysSinceLastVisit = Math.floor((now.getTime() - new Date(member.lastVisit).getTime()) / (1000 * 60 * 60 * 24))
      const avgMonthlySpend = member.totalSpent / Math.max(1, member.transactionCount)
      
      let riskScore = 0
      
      // Days since last visit factor (0-40 points)
      if (daysSinceLastVisit > 90) riskScore += 40
      else if (daysSinceLastVisit > 60) riskScore += 30
      else if (daysSinceLastVisit > 30) riskScore += 20
      else if (daysSinceLastVisit > 14) riskScore += 10
      
      // Spending pattern factor (0-30 points)
      if (avgMonthlySpend < 5000) riskScore += 30
      else if (avgMonthlySpend < 10000) riskScore += 20
      else if (avgMonthlySpend < 20000) riskScore += 10
      
      // Transaction frequency factor (0-30 points)
      if (member.transactionCount === 1) riskScore += 30
      else if (member.transactionCount < 3) riskScore += 20
      else if (member.transactionCount < 6) riskScore += 10

      let riskLevel = 'Low'
      if (riskScore >= 70) riskLevel = 'High'
      else if (riskScore >= 40) riskLevel = 'Medium'

      let activityStatus = 'Active'
      if (daysSinceLastVisit > 30) activityStatus = 'Non-Active'

      return {
        ...member,
        daysSinceLastVisit,
        avgMonthlySpend,
        riskScore,
        riskLevel,
        activityStatus
      }
    })

    return memberRisks
  }

  calculateChurnMetrics(memberRisks: any[]): any {
    const total = memberRisks.length
    const churned = memberRisks.filter(m => m.activityStatus === 'Non-Active').length
    const highRisk = memberRisks.filter(m => m.riskLevel === 'High').length
    const mediumRisk = memberRisks.filter(m => m.riskLevel === 'Medium').length
    const lowRisk = memberRisks.filter(m => m.riskLevel === 'Low').length

    return {
      totalMembers: total,
      churnedMembers: churned,
      churnRate: (churned / total * 100).toFixed(2),
      retentionRate: ((total - churned) / total * 100).toFixed(2),
      highRiskMembers: highRisk,
      mediumRiskMembers: mediumRisk,
      lowRiskMembers: lowRisk,
      riskDistribution: {
        high: (highRisk / total * 100).toFixed(1),
        medium: (mediumRisk / total * 100).toFixed(1),
        low: (lowRisk / total * 100).toFixed(1)
      }
    }
  }
}

export const datasetAnalyzer = new DatasetAnalyzer()
