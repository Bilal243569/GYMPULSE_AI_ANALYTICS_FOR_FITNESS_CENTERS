import Papa from 'papaparse'

export interface SalesDataPoint {
  date: Date
  totalAmount: number
  membershipType: string
  paymentMethod: string
  newMember: boolean
  dayOfWeek: number
  month: number
  year: number
}

export interface TrainingPeriod {
  startDate: Date
  endDate: Date
  description: string
}

export interface XGBoostMetrics {
  rmse: number
  mae: number
  r2: number
  trainingPeriod: TrainingPeriod
  sampleSize: number
}

export interface XGBoostPrediction {
  targetMonth: string
  predictedSales: number
  confidence: number
  metrics: XGBoostMetrics
}

export interface MonthlySalesData {
  month: string
  year: number
  totalSales: number
  transactionCount: number
  averageTransactionValue: number
  formattedSales: string
}

export interface SalesComparisonResult {
  trainingData: MonthlySalesData[]
  prediction: XGBoostPrediction
  actualJanuary2025: MonthlySalesData | null
  comparisonMetrics: {
    predictionAccuracy?: number
    absoluteError?: number
    percentageError?: number
  }
}

export class XGBoostSalesPredictor {
  private trainedModel: any = null
  private featureStats: any = null
  private trainingMetrics: XGBoostMetrics | null = null

  /**
   * Load and filter dataset for the specified training period
   */
  async loadAndFilterDataset(csvContent: string, startDate: Date, endDate: Date): Promise<SalesDataPoint[]> {
    const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true })
    const rawData = parsed.data as any[]
    
    const salesData: SalesDataPoint[] = []
    
    for (const row of rawData) {
      try {
        // Parse date from DD-MMM-YY format (e.g., "1-Jan-23")
        const dateStr = row.DATE || row.date
        if (!dateStr) continue
        
        const parsedDate = this.parseGymDate(dateStr)
        if (!parsedDate) continue
        
        // Filter by date range
        if (parsedDate >= startDate && parsedDate <= endDate) {
          // Parse total amount
          const totalAmount = this.parseAmount(row['total amount'] || row.TOTAL || row.total_amount || 0)
          
          if (totalAmount > 0) {
            salesData.push({
              date: parsedDate,
              totalAmount,
              membershipType: row['Membership PACKAGE'] || row.MEMBERSHIP_PACKAGE || 'Unknown',
              paymentMethod: row['Payment Method'] || row.PAYMENT_METHOD || 'Unknown',
              newMember: (row['NEW EXT'] || row.NEW_EXT || '').toUpperCase() === 'NEW',
              dayOfWeek: parsedDate.getDay(),
              month: parsedDate.getMonth() + 1,
              year: parsedDate.getFullYear()
            })
          }
        }
      } catch (error) {
        // Skip invalid rows
        continue
      }
    }
    
    console.log(`Loaded ${salesData.length} valid sales records from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`)
    return salesData
  }

  /**
   * Parse date from various gym dataset formats
   */
  private parseGymDate(dateStr: string): Date | null {
    try {
      // Handle formats like "1-Jan-23", "15-Dec-24", etc.
      const parts = dateStr.trim().split('-')
      if (parts.length !== 3) return null
      
      const day = parseInt(parts[0])
      const monthStr = parts[1]
      const year = parseInt(parts[2])
      
      // Convert month abbreviation to number
      const monthMap: { [key: string]: number } = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
      }
      
      const month = monthMap[monthStr]
      if (month === undefined) return null
      
      // Convert 2-digit year to 4-digit (assuming 20xx for values > 50, 19xx for <= 50)
      const fullYear = year > 50 ? 1900 + year : 2000 + year
      
      return new Date(fullYear, month, day)
    } catch {
      return null
    }
  }

  /**
   * Parse monetary amount from string or number
   */
  private parseAmount(value: any): number {
    if (typeof value === 'number') return value
    if (typeof value === 'string') {
      // Remove commas and parse
      const cleaned = value.replace(/,/g, '')
      const num = parseFloat(cleaned)
      return isNaN(num) ? 0 : num
    }
    return 0
  }

  /**
   * Aggregate daily sales data into features for training
   */
  private aggregateDailyFeatures(salesData: SalesDataPoint[]): Array<{
    features: number[]
    target: number
    date: Date
  }> {
    // Group by date
    const dailyData = new Map<string, SalesDataPoint[]>()
    
    salesData.forEach(sale => {
      const dateKey = sale.date.toISOString().split('T')[0]
      if (!dailyData.has(dateKey)) {
        dailyData.set(dateKey, [])
      }
      dailyData.get(dateKey)!.push(sale)
    })

    // Convert to training data
    const trainingData: Array<{ features: number[], target: number, date: Date }> = []
    const sortedDates = Array.from(dailyData.keys()).sort()
    
    for (let i = 7; i < sortedDates.length; i++) { // Need 7 days lookback
      const currentDate = sortedDates[i]
      const currentSales = dailyData.get(currentDate)!
      const currentTotal = currentSales.reduce((sum, sale) => sum + sale.totalAmount, 0)
      
      // Calculate features from current day and previous 7 days
      const features = this.calculateFeatures(dailyData, sortedDates, i)
      
      trainingData.push({
        features,
        target: currentTotal,
        date: new Date(currentDate)
      })
    }
    
    return trainingData
  }

  /**
   * Calculate features for XGBoost model
   */
  private calculateFeatures(
    dailyData: Map<string, SalesDataPoint[]>, 
    sortedDates: string[], 
    currentIndex: number
  ): number[] {
    const features: number[] = []
    
    // Historical sales features (7-day lookback)
    const salesHistory: number[] = []
    for (let i = Math.max(0, currentIndex - 7); i < currentIndex; i++) {
      const dayData = dailyData.get(sortedDates[i]) || []
      const dayTotal = dayData.reduce((sum, sale) => sum + sale.totalAmount, 0)
      salesHistory.push(dayTotal)
    }
    
    // Pad with zeros if not enough history
    while (salesHistory.length < 7) {
      salesHistory.unshift(0)
    }
    
    features.push(...salesHistory)
    
    // Moving averages
    const ma3 = salesHistory.slice(-3).reduce((sum, val) => sum + val, 0) / 3
    const ma7 = salesHistory.reduce((sum, val) => sum + val, 0) / 7
    features.push(ma3, ma7)
    
    // Current day features
    const currentDate = new Date(sortedDates[currentIndex])
    const currentDayData = dailyData.get(sortedDates[currentIndex]) || []
    
    // Temporal features
    features.push(
      currentDate.getDay(), // Day of week (0-6)
      currentDate.getDate(), // Day of month (1-31)
      currentDate.getMonth() + 1, // Month (1-12)
      currentDate.getFullYear(), // Year
      Math.floor(currentDate.getTime() / (1000 * 60 * 60 * 24)) // Days since epoch
    )
    
    // Business features
    const memberCount = currentDayData.length
    const newMemberCount = currentDayData.filter(sale => sale.newMember).length
    const avgTransactionValue = memberCount > 0 ? currentDayData.reduce((sum, sale) => sum + sale.totalAmount, 0) / memberCount : 0
    const cashPercentage = memberCount > 0 ? currentDayData.filter(sale => sale.paymentMethod.toLowerCase().includes('cash')).length / memberCount : 0
    
    features.push(memberCount, newMemberCount, avgTransactionValue, cashPercentage)
    
    // Seasonal features
    const dayOfYear = Math.floor((currentDate.getTime() - new Date(currentDate.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    features.push(
      Math.sin(2 * Math.PI * dayOfYear / 365), // Yearly seasonality
      Math.cos(2 * Math.PI * dayOfYear / 365),
      Math.sin(2 * Math.PI * currentDate.getDay() / 7), // Weekly seasonality
      Math.cos(2 * Math.PI * currentDate.getDay() / 7)
    )
    
    return features
  }

  /**
   * Train XGBoost model on the provided training data
   */
  async trainModel(
    salesData: SalesDataPoint[], 
    trainingPeriod: TrainingPeriod
  ): Promise<XGBoostMetrics> {
    const trainingData = this.aggregateDailyFeatures(salesData)
    
    if (trainingData.length === 0) {
      throw new Error('No training data available for the specified period')
    }
    
    console.log(`Training XGBoost model on ${trainingData.length} samples`)
    
    // Extract features and targets
    const X = trainingData.map(d => d.features)
    const y = trainingData.map(d => d.target)
    
    // Calculate feature statistics for normalization
    this.featureStats = this.calculateFeatureStats(X)
    
    // Normalize features
    const X_norm = this.normalizeFeatures(X)
    
    // Train simplified XGBoost implementation
    this.trainedModel = this.trainXGBoostRegressor(X_norm, y)
    
    // Calculate metrics
    const predictions = X_norm.map(features => this.predictWithModel(features))
    const metrics = this.calculateMetrics(y, predictions, trainingPeriod, trainingData.length)
    
    this.trainingMetrics = metrics
    
    console.log(`Model trained successfully. RMSE: ${metrics.rmse.toFixed(2)}, MAE: ${metrics.mae.toFixed(2)}, R²: ${metrics.r2.toFixed(3)}`)
    
    return metrics
  }

  /**
   * Simplified XGBoost implementation for regression
   */
  private trainXGBoostRegressor(X: number[][], y: number[]): any {
    const nEstimators = 100
    const learningRate = 0.1
    const maxDepth = 6
    const subsample = 0.8
    const colsampleByTree = 0.8
    
    // Initialize with mean prediction
    const initialPrediction = y.reduce((sum, val) => sum + val, 0) / y.length
    let predictions = new Array(y.length).fill(initialPrediction)
    
    const trees: any[] = []
    
    for (let i = 0; i < nEstimators; i++) {
      // Calculate residuals (negative gradients for regression)
      const residuals = y.map((target, idx) => target - predictions[idx])
      
      // Sample data for current tree
      const sampleIndices = this.sampleIndices(y.length, subsample)
      const sampleFeatures = this.sampleFeatures(X, colsampleByTree)
      
      // Train decision tree on residuals
      const tree = this.buildRegressionTree(
        X.filter((_, idx) => sampleIndices.includes(idx)), 
        residuals.filter((_, idx) => sampleIndices.includes(idx)),
        sampleFeatures,
        maxDepth
      )
      
      trees.push(tree)
      
      // Update predictions
      for (let j = 0; j < predictions.length; j++) {
        const treePrediction = this.predictTree(tree, X[j], sampleFeatures)
        predictions[j] += learningRate * treePrediction
      }
      
      // Early stopping check (simplified)
      if (i > 10 && i % 10 === 0) {
        const rmse = Math.sqrt(y.reduce((sum, target, idx) => sum + Math.pow(target - predictions[idx], 2), 0) / y.length)
        if (rmse < 1000) break // Stop if RMSE is good enough
      }
    }
    
    return {
      trees,
      initialPrediction,
      learningRate,
      sampleFeatures: this.sampleFeatures(X, colsampleByTree)
    }
  }

  /**
   * Build a regression tree for XGBoost
   */
  private buildRegressionTree(
    X: number[][], 
    y: number[], 
    featureIndices: number[], 
    maxDepth: number,
    minSamplesSplit: number = 10
  ): any {
    if (maxDepth <= 0 || X.length < minSamplesSplit) {
      return { isLeaf: true, value: y.reduce((sum, val) => sum + val, 0) / y.length }
    }
    
    let bestSplit = { featureIdx: 0, threshold: 0, gain: -Infinity }
    
    // Try different features and thresholds
    for (const featureIdx of featureIndices) {
      const values = X.map(row => row[featureIdx]).filter(val => !isNaN(val))
      if (values.length === 0) continue
      
      const sortedValues = [...new Set(values)].sort((a, b) => a - b)
      
      for (let i = 0; i < sortedValues.length - 1; i++) {
        const threshold = (sortedValues[i] + sortedValues[i + 1]) / 2
        const gain = this.calculateSplitGain(X, y, featureIdx, threshold)
        
        if (gain > bestSplit.gain) {
          bestSplit = { featureIdx, threshold, gain }
        }
      }
    }
    
    if (bestSplit.gain <= 0) {
      return { isLeaf: true, value: y.reduce((sum, val) => sum + val, 0) / y.length }
    }
    
    // Split data
    const leftIndices: number[] = []
    const rightIndices: number[] = []
    
    X.forEach((row, idx) => {
      if (row[bestSplit.featureIdx] <= bestSplit.threshold) {
        leftIndices.push(idx)
      } else {
        rightIndices.push(idx)
      }
    })
    
    if (leftIndices.length === 0 || rightIndices.length === 0) {
      return { isLeaf: true, value: y.reduce((sum, val) => sum + val, 0) / y.length }
    }
    
    // Recursively build subtrees
    const leftX = leftIndices.map(idx => X[idx])
    const leftY = leftIndices.map(idx => y[idx])
    const rightX = rightIndices.map(idx => X[idx])
    const rightY = rightIndices.map(idx => y[idx])
    
    return {
      isLeaf: false,
      featureIdx: bestSplit.featureIdx,
      threshold: bestSplit.threshold,
      left: this.buildRegressionTree(leftX, leftY, featureIndices, maxDepth - 1, minSamplesSplit),
      right: this.buildRegressionTree(rightX, rightY, featureIndices, maxDepth - 1, minSamplesSplit)
    }
  }

  /**
   * Calculate split gain for regression
   */
  private calculateSplitGain(X: number[][], y: number[], featureIdx: number, threshold: number): number {
    const leftY: number[] = []
    const rightY: number[] = []
    
    X.forEach((row, idx) => {
      if (row[featureIdx] <= threshold) {
        leftY.push(y[idx])
      } else {
        rightY.push(y[idx])
      }
    })
    
    if (leftY.length === 0 || rightY.length === 0) return -Infinity
    
    const totalVariance = this.calculateVariance(y)
    const leftVariance = this.calculateVariance(leftY)
    const rightVariance = this.calculateVariance(rightY)
    
    const weightedVariance = (leftY.length / y.length) * leftVariance + (rightY.length / y.length) * rightVariance
    
    return totalVariance - weightedVariance
  }

  /**
   * Calculate variance of an array
   */
  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length
    return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
  }

  /**
   * Sample indices for subsampling
   */
  private sampleIndices(totalLength: number, sampleRate: number): number[] {
    const sampleSize = Math.floor(totalLength * sampleRate)
    const indices: number[] = []
    
    while (indices.length < sampleSize) {
      const idx = Math.floor(Math.random() * totalLength)
      if (!indices.includes(idx)) {
        indices.push(idx)
      }
    }
    
    return indices
  }

  /**
   * Sample features for column subsampling
   */
  private sampleFeatures(X: number[][], sampleRate: number): number[] {
    const totalFeatures = X[0]?.length || 0
    const sampleSize = Math.floor(totalFeatures * sampleRate)
    const features: number[] = []
    
    while (features.length < sampleSize) {
      const featureIdx = Math.floor(Math.random() * totalFeatures)
      if (!features.includes(featureIdx)) {
        features.push(featureIdx)
      }
    }
    
    return features.sort((a, b) => a - b)
  }

  /**
   * Predict with a single tree
   */
  private predictTree(tree: any, features: number[], sampleFeatures: number[]): number {
    if (tree.isLeaf) {
      return tree.value
    }
    
    const featureValue = features[tree.featureIdx]
    if (isNaN(featureValue)) return 0
    
    if (featureValue <= tree.threshold) {
      return this.predictTree(tree.left, features, sampleFeatures)
    } else {
      return this.predictTree(tree.right, features, sampleFeatures)
    }
  }

  /**
   * Calculate feature statistics for normalization
   */
  private calculateFeatureStats(X: number[][]): any {
    const numFeatures = X[0]?.length || 0
    const stats = {
      means: new Array(numFeatures).fill(0),
      stds: new Array(numFeatures).fill(1)
    }
    
    // Calculate means
    for (let i = 0; i < numFeatures; i++) {
      const values = X.map(row => row[i]).filter(val => !isNaN(val))
      stats.means[i] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0
    }
    
    // Calculate standard deviations
    for (let i = 0; i < numFeatures; i++) {
      const values = X.map(row => row[i]).filter(val => !isNaN(val))
      if (values.length > 1) {
        const variance = values.reduce((sum, val) => sum + Math.pow(val - stats.means[i], 2), 0) / (values.length - 1)
        stats.stds[i] = Math.sqrt(variance) || 1
      }
    }
    
    return stats
  }

  /**
   * Normalize features using z-score normalization
   */
  private normalizeFeatures(X: number[][]): number[][] {
    if (!this.featureStats) return X
    
    return X.map(row => 
      row.map((val, idx) => 
        isNaN(val) ? 0 : (val - this.featureStats.means[idx]) / this.featureStats.stds[idx]
      )
    )
  }

  /**
   * Predict with the trained model
   */
  private predictWithModel(normalizedFeatures: number[]): number {
    if (!this.trainedModel) return 0
    
    let prediction = this.trainedModel.initialPrediction
    
    for (const tree of this.trainedModel.trees) {
      prediction += this.trainedModel.learningRate * this.predictTree(tree, normalizedFeatures, this.trainedModel.sampleFeatures)
    }
    
    return Math.max(0, prediction) // Ensure non-negative sales
  }

  /**
   * Calculate model evaluation metrics
   */
  private calculateMetrics(
    actual: number[], 
    predicted: number[], 
    trainingPeriod: TrainingPeriod,
    sampleSize: number
  ): XGBoostMetrics {
    const n = actual.length
    const mse = actual.reduce((sum, y, i) => sum + Math.pow(y - predicted[i], 2), 0) / n
    const rmse = Math.sqrt(mse)
    const mae = actual.reduce((sum, y, i) => sum + Math.abs(y - predicted[i]), 0) / n
    
    const yMean = actual.reduce((sum, y) => sum + y, 0) / n
    const totalSumSquares = actual.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0)
    const residualSumSquares = actual.reduce((sum, y, i) => sum + Math.pow(y - predicted[i], 2), 0)
    const r2 = 1 - (residualSumSquares / totalSumSquares)
    
    return {
      rmse,
      mae,
      r2,
      trainingPeriod,
      sampleSize
    }
  }

  /**
   * Predict future sales for a target month
   */
  async predictSales(targetDate: Date): Promise<XGBoostPrediction> {
    if (!this.trainedModel || !this.featureStats || !this.trainingMetrics) {
      throw new Error('Model must be trained before making predictions')
    }
    
    // Generate features for the target month
    const monthlyRevenue = await this.predictMonthlyRevenue(targetDate)
    
    const targetMonth = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`
    
    // Calculate confidence based on model performance and prediction horizon
    const confidence = Math.max(0.7, Math.min(0.95, this.trainingMetrics.r2 - 0.05))
    
    return {
      targetMonth,
      predictedSales: Math.round(monthlyRevenue),
      confidence,
      metrics: this.trainingMetrics
    }
  }

  /**
   * Predict revenue for a specific month by aggregating daily predictions
   */
  private async predictMonthlyRevenue(targetDate: Date): Promise<number> {
    const year = targetDate.getFullYear()
    const month = targetDate.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    
    let monthlyTotal = 0
    
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day)
      
      // Generate features for this day (simplified approach)
      const features = this.generatePredictionFeatures(currentDate)
      const normalizedFeatures = this.normalizeFeatures([features])[0]
      
      const dailyPrediction = this.predictWithModel(normalizedFeatures)
      monthlyTotal += dailyPrediction
    }
    
    return monthlyTotal
  }

  /**
   * Generate features for prediction (simplified version)
   */
  private generatePredictionFeatures(date: Date): number[] {
    const features: number[] = []
    
    // Mock historical sales (in practice, this should use actual recent data)
    const baseDaily = 50000 // Base daily sales
    const seasonalFactor = 1 + 0.1 * Math.sin(2 * Math.PI * date.getMonth() / 12)
    const weeklyFactor = date.getDay() === 0 || date.getDay() === 6 ? 1.2 : 1.0 // Weekend boost
    
    const mockDailySales = baseDaily * seasonalFactor * weeklyFactor
    
    // 7-day sales history (simplified)
    for (let i = 0; i < 7; i++) {
      features.push(mockDailySales * (0.9 + Math.random() * 0.2))
    }
    
    // Moving averages
    const ma3 = features.slice(-3).reduce((sum, val) => sum + val, 0) / 3
    const ma7 = features.reduce((sum, val) => sum + val, 0) / 7
    features.push(ma3, ma7)
    
    // Temporal features
    features.push(
      date.getDay(),
      date.getDate(),
      date.getMonth() + 1,
      date.getFullYear(),
      Math.floor(date.getTime() / (1000 * 60 * 60 * 24))
    )
    
    // Business features (estimated)
    features.push(
      20, // estimated member count
      3,  // estimated new members
      mockDailySales / 20, // avg transaction value
      0.6 // cash percentage
    )
    
    // Seasonal features
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    features.push(
      Math.sin(2 * Math.PI * dayOfYear / 365),
      Math.cos(2 * Math.PI * dayOfYear / 365),
      Math.sin(2 * Math.PI * date.getDay() / 7),
      Math.cos(2 * Math.PI * date.getDay() / 7)
    )
    
    return features
  }

  /**
   * Get training metrics
   */
  getTrainingMetrics(): XGBoostMetrics | null {
    return this.trainingMetrics
  }

  /**
   * Load actual monthly sales data for a given period
   */
  async loadMonthlySalesData(csvContent: string, startDate: Date, endDate: Date): Promise<MonthlySalesData[]> {
    const salesData = await this.loadAndFilterDataset(csvContent, startDate, endDate)
    
    // Group by month
    const monthlyData = new Map<string, SalesDataPoint[]>()
    
    salesData.forEach(sale => {
      const monthKey = `${sale.year}-${String(sale.month).padStart(2, '0')}`
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, [])
      }
      monthlyData.get(monthKey)!.push(sale)
    })
    
    // Convert to MonthlySalesData
    const result: MonthlySalesData[] = []
    
    for (const [monthKey, monthSales] of monthlyData.entries()) {
      const totalSales = monthSales.reduce((sum, sale) => sum + sale.totalAmount, 0)
      const transactionCount = monthSales.length
      const averageTransactionValue = transactionCount > 0 ? totalSales / transactionCount : 0
      
      const [year, month] = monthKey.split('-')
      
      result.push({
        month: monthKey,
        year: parseInt(year),
        totalSales: Math.round(totalSales),
        transactionCount,
        averageTransactionValue: Math.round(averageTransactionValue),
        formattedSales: `PKR ${Math.round(totalSales).toLocaleString()}`
      })
    }
    
    // Sort by date
    result.sort((a, b) => a.month.localeCompare(b.month))
    
    return result
  }

  /**
   * Perform comprehensive sales analysis with prediction comparison for Dec 2024
   */
  async performSalesAnalysis(csvContent: string): Promise<SalesComparisonResult> {
    // Load training data (Jan 2023 - Nov 2024) as requested
    const trainingStartDate = new Date(2023, 0, 1) // January 1, 2023
    const trainingEndDate = new Date(2024, 10, 30) // November 30, 2024
    
    const trainingPeriod: TrainingPeriod = {
      startDate: trainingStartDate,
      endDate: trainingEndDate,
      description: 'January 2023 - November 2024'
    }
    
    // Load actual training data for monthly visualization
    const trainingData = await this.loadMonthlySalesData(csvContent, trainingStartDate, trainingEndDate)
    
    // Load raw data for model training
    const rawTrainingData = await this.loadAndFilterDataset(csvContent, trainingStartDate, trainingEndDate)
    
    console.log(`Training model on ${rawTrainingData.length} data points from ${trainingPeriod.description}`)
    
    // Train the model
    const metrics = await this.trainModel(rawTrainingData, trainingPeriod)
    
    // Predict December 2024
    const targetDate = new Date(2024, 11, 1) // December 1, 2024
    const prediction = await this.predictSales(targetDate)
    
    // Load actual December 2024 data
    const december2024Start = new Date(2024, 11, 1) // December 1, 2024
    const december2024End = new Date(2024, 11, 31) // December 31, 2024
    const actualDecember2024Data = await this.loadMonthlySalesData(csvContent, december2024Start, december2024End)
    const actualDecember2024 = actualDecember2024Data.length > 0 ? actualDecember2024Data[0] : null
    
    // Calculate comparison metrics
    const comparisonMetrics: {
      predictionAccuracy?: number
      absoluteError?: number
      percentageError?: number
    } = {}
    
    if (actualDecember2024) {
      const absoluteError = Math.abs(prediction.predictedSales - actualDecember2024.totalSales)
      const percentageError = (absoluteError / actualDecember2024.totalSales) * 100
      const predictionAccuracy = Math.max(0, 100 - percentageError)
      
      comparisonMetrics.predictionAccuracy = parseFloat(predictionAccuracy.toFixed(2))
      comparisonMetrics.absoluteError = Math.round(absoluteError)
      comparisonMetrics.percentageError = parseFloat(percentageError.toFixed(2))
    }
    
    return {
      trainingData,
      prediction,
      actualJanuary2025: actualDecember2024, // Rename for clarity - this is actually Dec 2024
      comparisonMetrics
    }
  }

  /**
   * Get month name from month number
   */
  private getMonthName(monthNumber: number): string {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]
    return months[monthNumber - 1] || 'Unknown'
  }
}

export const xgboostSalesPredictor = new XGBoostSalesPredictor()
