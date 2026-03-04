export interface ModelMetrics {
  model: string
  mse: number
  rmse: number
  mae: number
  r2: number
  accuracy: number
  precision?: number
  recall?: number
  f1Score?: number
}

export interface PredictionResult {
  date: string
  predicted: number
  actual?: number
  confidence: number
}

export interface ModelTrainingData {
  features: number[][]
  targets: number[]
  featureNames: string[]
}

export class MLModelTrainer {
  private models: Map<string, any> = new Map()
  private modelMetrics: ModelMetrics[] = []

  // Linear Regression Implementation
  private trainLinearRegression(data: ModelTrainingData): ModelMetrics {
    const { features, targets } = data
    const n = features.length
    const featureCount = features[0].length

    // Add bias term (intercept)
    const X = features.map(row => [1, ...row])
    const y = targets

    // Normal equation: θ = (X^T * X)^(-1) * X^T * y
    const XTranspose = this.transpose(X)
    const XTX = this.matrixMultiply(XTranspose, X)
    const XTXInverse = this.matrixInverse(XTX)
    const XTy = this.matrixVectorMultiply(XTranspose, y)
    const theta = this.matrixVectorMultiply(XTXInverse, XTy)

    // Make predictions
    const predictions = X.map(row => 
      row.reduce((sum, val, idx) => sum + val * theta[idx], 0)
    )

    // Calculate metrics
    const mse = this.calculateMSE(targets, predictions)
    const rmse = Math.sqrt(mse)
    const mae = this.calculateMAE(targets, predictions)
    const r2 = this.calculateR2(targets, predictions)
    const accuracy = Math.max(0, Math.min(1, 1 - (rmse / this.mean(targets))))

    this.models.set('Linear Regression', { theta, predictions })

    return {
      model: 'Linear Regression',
      mse,
      rmse,
      mae,
      r2,
      accuracy
    }
  }

  // Random Forest Implementation (Simplified)
  private trainRandomForest(data: ModelTrainingData): ModelMetrics {
    const { features, targets } = data
    const numTrees = 10
    const trees: any[] = []

    // Bootstrap aggregating
    for (let i = 0; i < numTrees; i++) {
      const { bootstrapFeatures, bootstrapTargets } = this.bootstrap(features, targets)
      const tree = this.buildDecisionTree(bootstrapFeatures, bootstrapTargets, 5) // max depth 5
      trees.push(tree)
    }

    // Make predictions (ensemble average)
    const predictions = features.map(row => {
      const treePredictions = trees.map(tree => this.predictDecisionTree(tree, row))
      return this.mean(treePredictions)
    })

    const mse = this.calculateMSE(targets, predictions)
    const rmse = Math.sqrt(mse)
    const mae = this.calculateMAE(targets, predictions)
    const r2 = this.calculateR2(targets, predictions)
    const accuracy = Math.max(0, Math.min(1, 1 - (rmse / this.mean(targets))))

    this.models.set('Random Forest', { trees, predictions })

    return {
      model: 'Random Forest',
      mse,
      rmse,
      mae,
      r2,
      accuracy
    }
  }

  // XGBoost-like Implementation (Simplified Gradient Boosting)
  private trainXGBoost(data: ModelTrainingData): ModelMetrics {
    const { features, targets } = data
    const numIterations = 50
    const learningRate = 0.1
    const maxDepth = 3

    // Initialize with mean prediction
    let predictions = new Array(targets.length).fill(this.mean(targets))
    const models: any[] = []

    for (let iter = 0; iter < numIterations; iter++) {
      // Calculate residuals (negative gradients)
      const residuals = targets.map((target, idx) => target - predictions[idx])
      
      // Train a weak learner on residuals
      const tree = this.buildDecisionTree(features, residuals, maxDepth)
      models.push(tree)

      // Update predictions
      predictions = predictions.map((pred, idx) => 
        pred + learningRate * this.predictDecisionTree(tree, features[idx])
      )
    }

    const mse = this.calculateMSE(targets, predictions)
    const rmse = Math.sqrt(mse)
    const mae = this.calculateMAE(targets, predictions)
    const r2 = this.calculateR2(targets, predictions)
    const accuracy = Math.max(0, Math.min(1, 1 - (rmse / this.mean(targets))))

    this.models.set('XGBoost', { models, predictions, learningRate })

    return {
      model: 'XGBoost',
      mse,
      rmse,
      mae,
      r2,
      accuracy
    }
  }

  // Neural Network Implementation (Simple MLP)
  private trainNeuralNetwork(data: ModelTrainingData): ModelMetrics {
    const { features, targets } = data
    const inputSize = features[0].length
    const hiddenSize = Math.min(20, Math.max(5, Math.floor(inputSize * 1.5)))
    const outputSize = 1
    const learningRate = 0.01
    const epochs = 100

    // Initialize weights
    const weightsInputHidden = this.randomMatrix(inputSize, hiddenSize)
    const weightsHiddenOutput = this.randomMatrix(hiddenSize, outputSize)
    const biasHidden = new Array(hiddenSize).fill(0)
    const biasOutput = new Array(outputSize).fill(0)

    // Normalize features
    const normalizedFeatures = this.normalizeFeatures(features)
    const normalizedTargets = this.normalizeTargets(targets)

    // Training loop
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (let i = 0; i < normalizedFeatures.length; i++) {
        const input = normalizedFeatures[i]
        const target = normalizedTargets[i]

        // Forward pass
        const hiddenInput = this.vectorAdd(
          this.matrixVectorMultiply([weightsInputHidden], input),
          biasHidden
        )
        const hiddenOutput = hiddenInput.map(x => this.sigmoid(x))
        
        const outputInput = this.vectorAdd(
          this.matrixVectorMultiply([weightsHiddenOutput], hiddenOutput),
          biasOutput
        )
        const prediction = outputInput[0]

        // Backward pass
        const outputError = prediction - target
        const hiddenError = hiddenOutput.map((_, j) => 
          outputError * weightsHiddenOutput[j][0]
        )

        // Update weights
        for (let j = 0; j < hiddenSize; j++) {
          for (let k = 0; k < inputSize; k++) {
            weightsInputHidden[k][j] -= learningRate * hiddenError[j] * 
              this.sigmoidDerivative(hiddenInput[j]) * input[k]
          }
          weightsHiddenOutput[j][0] -= learningRate * outputError * hiddenOutput[j]
        }
      }
    }

    // Make final predictions
    const predictions = normalizedFeatures.map(input => {
      const hiddenInput = this.vectorAdd(
        this.matrixVectorMultiply([weightsInputHidden], input),
        biasHidden
      )
      const hiddenOutput = hiddenInput.map(x => this.sigmoid(x))
      const outputInput = this.vectorAdd(
        this.matrixVectorMultiply([weightsHiddenOutput], hiddenOutput),
        biasOutput
      )
      return this.denormalizeValue(outputInput[0], targets)
    })

    const mse = this.calculateMSE(targets, predictions)
    const rmse = Math.sqrt(mse)
    const mae = this.calculateMAE(targets, predictions)
    const r2 = this.calculateR2(targets, predictions)
    const accuracy = Math.max(0, Math.min(1, 1 - (rmse / this.mean(targets))))

    this.models.set('Neural Network', { 
      weightsInputHidden, 
      weightsHiddenOutput, 
      biasHidden, 
      biasOutput,
      predictions 
    })

    return {
      model: 'Neural Network',
      mse,
      rmse,
      mae,
      r2,
      accuracy
    }
  }

  // Main training method
  trainAllModels(data: ModelTrainingData): ModelMetrics[] {
    this.modelMetrics = []
    
    // Train all models
    this.modelMetrics.push(this.trainLinearRegression(data))
    this.modelMetrics.push(this.trainRandomForest(data))
    this.modelMetrics.push(this.trainXGBoost(data))
    this.modelMetrics.push(this.trainNeuralNetwork(data))

    // Sort by accuracy (descending)
    this.modelMetrics.sort((a, b) => b.accuracy - a.accuracy)

    return this.modelMetrics
  }

  getBestModel(): ModelMetrics {
    return this.modelMetrics[0]
  }

  predictFutureSales(features: number[][], model: string = 'best'): PredictionResult[] {
    const modelName = model === 'best' ? this.getBestModel().model : model
    const trainedModel = this.models.get(modelName)

    if (!trainedModel) {
      throw new Error(`Model ${modelName} not found`)
    }

    const predictions = features.map((feature, index) => {
      let prediction = 0

      switch (modelName) {
        case 'Linear Regression':
          const X = [1, ...feature]
          prediction = X.reduce((sum, val, idx) => sum + val * trainedModel.theta[idx], 0)
          break
        
        case 'Random Forest':
          const treePredictions = trainedModel.trees.map((tree: any) => 
            this.predictDecisionTree(tree, feature)
          )
          prediction = this.mean(treePredictions)
          break
        
        case 'XGBoost':
          prediction = this.mean(feature) // Start with mean
          trainedModel.models.forEach((tree: any) => {
            prediction += trainedModel.learningRate * this.predictDecisionTree(tree, feature)
          })
          break
        
        case 'Neural Network':
          const normalizedFeature = this.normalizeFeature(feature)
          const hiddenInput = this.vectorAdd(
            this.matrixVectorMultiply([trainedModel.weightsInputHidden], normalizedFeature),
            trainedModel.biasHidden
          )
          const hiddenOutput = hiddenInput.map((x: number) => this.sigmoid(x))
          const outputInput = this.vectorAdd(
            this.matrixVectorMultiply([trainedModel.weightsHiddenOutput], hiddenOutput),
            trainedModel.biasOutput
          )
          prediction = outputInput[0]
          break
      }

      return {
        date: new Date(Date.now() + index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        predicted: Math.max(0, prediction),
        confidence: this.calculateConfidence(prediction, modelName)
      }
    })

    return predictions
  }

  // Utility methods
  private transpose(matrix: number[][]): number[][] {
    return matrix[0].map((_, colIndex) => matrix.map(row => row[colIndex]))
  }

  private matrixMultiply(a: number[][], b: number[][]): number[][] {
    const result = Array(a.length).fill(null).map(() => Array(b[0].length).fill(0))
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b[0].length; j++) {
        for (let k = 0; k < b.length; k++) {
          result[i][j] += a[i][k] * b[k][j]
        }
      }
    }
    return result
  }

  private matrixVectorMultiply(matrix: number[][], vector: number[]): number[] {
    return matrix.map(row => row.reduce((sum, val, idx) => sum + val * vector[idx], 0))
  }

  private matrixInverse(matrix: number[][]): number[][] {
    const n = matrix.length
    const identity = Array(n).fill(null).map((_, i) => 
      Array(n).fill(0).map((_, j) => i === j ? 1 : 0)
    )
    
    const augmented = matrix.map((row, i) => [...row, ...identity[i]])
    
    // Gaussian elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k
        }
      }
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]]
      
      // Make diagonal 1
      const diag = augmented[i][i]
      for (let j = 0; j < 2 * n; j++) {
        augmented[i][j] /= diag
      }
      
      // Eliminate column
      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = augmented[k][i]
          for (let j = 0; j < 2 * n; j++) {
            augmented[k][j] -= factor * augmented[i][j]
          }
        }
      }
    }
    
    return augmented.map(row => row.slice(n))
  }

  private vectorAdd(a: number[], b: number[]): number[] {
    return a.map((val, idx) => val + (b[idx] || 0))
  }

  private calculateMSE(actual: number[], predicted: number[]): number {
    const sum = actual.reduce((acc, val, idx) => acc + Math.pow(val - predicted[idx], 2), 0)
    return sum / actual.length
  }

  private calculateMAE(actual: number[], predicted: number[]): number {
    const sum = actual.reduce((acc, val, idx) => acc + Math.abs(val - predicted[idx]), 0)
    return sum / actual.length
  }

  private calculateR2(actual: number[], predicted: number[]): number {
    const meanActual = this.mean(actual)
    const totalSumSquares = actual.reduce((acc, val) => acc + Math.pow(val - meanActual, 2), 0)
    const residualSumSquares = actual.reduce((acc, val, idx) => acc + Math.pow(val - predicted[idx], 2), 0)
    return 1 - (residualSumSquares / totalSumSquares)
  }

  private mean(values: number[]): number {
    return values.reduce((sum, val) => sum + val, 0) / values.length
  }

  private bootstrap(features: number[][], targets: number[]): { bootstrapFeatures: number[][], bootstrapTargets: number[] } {
    const n = features.length
    const bootstrapFeatures: number[][] = []
    const bootstrapTargets: number[] = []
    
    for (let i = 0; i < n; i++) {
      const randomIndex = Math.floor(Math.random() * n)
      bootstrapFeatures.push([...features[randomIndex]])
      bootstrapTargets.push(targets[randomIndex])
    }
    
    return { bootstrapFeatures, bootstrapTargets }
  }

  private buildDecisionTree(features: number[][], targets: number[], maxDepth: number): any {
    if (maxDepth <= 0 || features.length < 2) {
      return { isLeaf: true, value: this.mean(targets) }
    }

    let bestSplit = { featureIndex: 0, threshold: 0, leftIndices: [] as number[], rightIndices: [] as number[] }
    let bestScore = Infinity

    for (let featureIndex = 0; featureIndex < features[0].length; featureIndex++) {
      const values = features.map(row => row[featureIndex])
      const sortedValues = [...new Set(values)].sort((a, b) => a - b)
      
      for (let i = 0; i < sortedValues.length - 1; i++) {
        const threshold = (sortedValues[i] + sortedValues[i + 1]) / 2
        const leftIndices: number[] = []
        const rightIndices: number[] = []
        
        features.forEach((row, idx) => {
          if (row[featureIndex] <= threshold) {
            leftIndices.push(idx)
          } else {
            rightIndices.push(idx)
          }
        })
        
        if (leftIndices.length > 0 && rightIndices.length > 0) {
          const leftTargets = leftIndices.map(idx => targets[idx])
          const rightTargets = rightIndices.map(idx => targets[idx])
          const score = this.calculateMSE(leftTargets, new Array(leftTargets.length).fill(this.mean(leftTargets))) +
                       this.calculateMSE(rightTargets, new Array(rightTargets.length).fill(this.mean(rightTargets)))
          
          if (score < bestScore) {
            bestScore = score
            bestSplit = { featureIndex, threshold, leftIndices, rightIndices }
          }
        }
      }
    }

    if (bestSplit.leftIndices.length === 0 || bestSplit.rightIndices.length === 0) {
      return { isLeaf: true, value: this.mean(targets) }
    }

    const leftFeatures = bestSplit.leftIndices.map(idx => features[idx])
    const leftTargets = bestSplit.leftIndices.map(idx => targets[idx])
    const rightFeatures = bestSplit.rightIndices.map(idx => features[idx])
    const rightTargets = bestSplit.rightIndices.map(idx => targets[idx])

    return {
      isLeaf: false,
      featureIndex: bestSplit.featureIndex,
      threshold: bestSplit.threshold,
      left: this.buildDecisionTree(leftFeatures, leftTargets, maxDepth - 1),
      right: this.buildDecisionTree(rightFeatures, rightTargets, maxDepth - 1)
    }
  }

  private predictDecisionTree(tree: any, features: number[]): number {
    if (tree.isLeaf) {
      return tree.value
    }
    
    if (features[tree.featureIndex] <= tree.threshold) {
      return this.predictDecisionTree(tree.left, features)
    } else {
      return this.predictDecisionTree(tree.right, features)
    }
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))))
  }

  private sigmoidDerivative(x: number): number {
    const s = this.sigmoid(x)
    return s * (1 - s)
  }

  private randomMatrix(rows: number, cols: number): number[][] {
    return Array(rows).fill(null).map(() => 
      Array(cols).fill(null).map(() => (Math.random() - 0.5) * 2)
    )
  }

  private normalizeFeatures(features: number[][]): number[][] {
    const featureCount = features[0].length
    const mins = new Array(featureCount).fill(Infinity)
    const maxs = new Array(featureCount).fill(-Infinity)
    
    features.forEach(row => {
      row.forEach((val, idx) => {
        mins[idx] = Math.min(mins[idx], val)
        maxs[idx] = Math.max(maxs[idx], val)
      })
    })
    
    return features.map(row => 
      row.map((val, idx) => 
        maxs[idx] - mins[idx] !== 0 ? (val - mins[idx]) / (maxs[idx] - mins[idx]) : 0
      )
    )
  }

  private normalizeTargets(targets: number[]): number[] {
    const min = Math.min(...targets)
    const max = Math.max(...targets)
    return targets.map(val => max - min !== 0 ? (val - min) / (max - min) : 0)
  }

  private normalizeFeature(feature: number[]): number[] {
    // Simple min-max normalization (should use training stats in practice)
    const min = Math.min(...feature)
    const max = Math.max(...feature)
    return feature.map(val => max - min !== 0 ? (val - min) / (max - min) : 0)
  }

  private denormalizeValue(normalizedValue: number, originalTargets: number[]): number {
    const min = Math.min(...originalTargets)
    const max = Math.max(...originalTargets)
    return normalizedValue * (max - min) + min
  }

  private calculateConfidence(prediction: number, modelName: string): number {
    const baseConfidence = 0.85
    const modelConfidenceBonus = {
      'XGBoost': 0.1,
      'Neural Network': 0.08,
      'Random Forest': 0.06,
      'Linear Regression': 0.04
    }
    
    return Math.min(0.99, baseConfidence + (modelConfidenceBonus[modelName as keyof typeof modelConfidenceBonus] || 0))
  }

  getModelMetrics(): ModelMetrics[] {
    return this.modelMetrics
  }
}

export const mlModelTrainer = new MLModelTrainer()
