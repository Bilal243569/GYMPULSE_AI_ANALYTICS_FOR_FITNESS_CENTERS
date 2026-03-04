"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useSettings } from '@/lib/settings'
import { 
  Settings as SettingsIcon, 
  Database, 
  Bell, 
  User, 
  Shield,
  Download,
  Upload,
  RefreshCw,
  Save,
  RotateCcw
} from 'lucide-react'

export default function SettingsPage() {
  const { settings, updateSettings, updateNestedSettings, resetToDefaults } = useSettings()
  const [localSettings, setLocalSettings] = useState(settings)
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLocalSettings(settings)
  }, [settings])

  const handleInputChange = (key: string, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const handleNestedChange = (section: string, key: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [section]: { ...prev[section as keyof typeof prev], [key]: value }
    }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Update settings
      updateSettings(localSettings)
      setHasChanges(false)
      
      // Force refresh forecast data with new interval
      if (localSettings.predictionInterval !== settings.predictionInterval) {
        // Clear any cached forecast data
        if (typeof window !== 'undefined') {
          const keys = Object.keys(localStorage).filter(key => key.includes('forecast'))
          keys.forEach(key => localStorage.removeItem(key))
        }
      }
      
      setTimeout(() => setSaving(false), 1000)
    } catch (error) {
      console.error('Error saving settings:', error)
      setSaving(false)
    }
  }

  const handleReset = () => {
    resetToDefaults()
    setLocalSettings(settings)
    setHasChanges(false)
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Configure your AI-powered fitness guidance system
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        )}
      </div>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>Data Management</span>
          </CardTitle>
          <CardDescription>
            Manage your gym dataset and AI model configurations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Gym Dataset Status</label>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">gym_dataset.csv</Badge>
                <Badge variant="secondary">16,074 records</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Last updated: Current session
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Model Metrics</label>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">model_metrics.json</Badge>
                <Badge variant="secondary">Mock data</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Upload your trained model metrics
              </p>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <Button size="sm" variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Upload New Dataset
            </Button>
            <Button size="sm" variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
            <Button size="sm" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Processed Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Model Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>AI Model Configuration</span>
          </CardTitle>
          <CardDescription>
            Configure machine learning models and prediction settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Forecasting Model</label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input 
                    type="radio" 
                    name="forecast" 
                    id="simple" 
                    checked={localSettings.forecastModel === 'simple'}
                    onChange={() => handleInputChange('forecastModel', 'simple')}
                  />
                  <label htmlFor="simple" className="text-sm">Simple Moving Average</label>
                  {localSettings.forecastModel === 'simple' && <Badge variant="outline">Active</Badge>}
                </div>
                <div className="flex items-center space-x-2">
                  <input 
                    type="radio" 
                    name="forecast" 
                    id="rf" 
                    checked={localSettings.forecastModel === 'random_forest'}
                    onChange={() => handleInputChange('forecastModel', 'random_forest')}
                  />
                  <label htmlFor="rf" className="text-sm">Random Forest</label>
                  {localSettings.forecastModel === 'random_forest' ? 
                    <Badge variant="outline">Active</Badge> : 
                    <Badge variant="secondary">Available</Badge>
                  }
                </div>
                <div className="flex items-center space-x-2">
                  <input 
                    type="radio" 
                    name="forecast" 
                    id="xgb" 
                    checked={localSettings.forecastModel === 'xgboost'}
                    onChange={() => handleInputChange('forecastModel', 'xgboost')}
                  />
                  <label htmlFor="xgb" className="text-sm">XGBoost</label>
                  {localSettings.forecastModel === 'xgboost' ? 
                    <Badge variant="outline">Active</Badge> : 
                    <Badge variant="secondary">Available</Badge>
                  }
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Churn Prediction</label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input 
                    type="radio" 
                    name="churn" 
                    id="rule-based" 
                    checked={localSettings.churnModel === 'rule_based'}
                    onChange={() => handleInputChange('churnModel', 'rule_based')}
                  />
                  <label htmlFor="rule-based" className="text-sm">Rule-based</label>
                  {localSettings.churnModel === 'rule_based' && <Badge variant="outline">Active</Badge>}
                </div>
                <div className="flex items-center space-x-2">
                  <input 
                    type="radio" 
                    name="churn" 
                    id="ml-churn" 
                    checked={localSettings.churnModel === 'ml_model'}
                    onChange={() => handleInputChange('churnModel', 'ml_model')}
                  />
                  <label htmlFor="ml-churn" className="text-sm">ML Model</label>
                  {localSettings.churnModel === 'ml_model' ? 
                    <Badge variant="outline">Active</Badge> : 
                    <Badge variant="secondary">Available</Badge>
                  }
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Prediction Interval</label>
              <Input 
                type="number" 
                value={localSettings.predictionInterval} 
                onChange={(e) => handleInputChange('predictionInterval', parseInt(e.target.value) || 30)}
                className="w-24" 
                min="1"
                max="365"
              />
              <p className="text-xs text-muted-foreground">Days ahead to forecast</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5" />
            <span>Notifications</span>
          </CardTitle>
          <CardDescription>
            Configure email and alert preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">High-risk member alerts</p>
                <p className="text-sm text-muted-foreground">Get notified when members reach high churn risk</p>
              </div>
              <input 
                type="checkbox" 
                checked={localSettings.notifications.highRiskAlerts}
                onChange={(e) => handleNestedChange('notifications', 'highRiskAlerts', e.target.checked)}
                className="rounded" 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Daily analytics summary</p>
                <p className="text-sm text-muted-foreground">Receive daily KPI and performance reports</p>
              </div>
              <input 
                type="checkbox" 
                checked={localSettings.notifications.dailySummary}
                onChange={(e) => handleNestedChange('notifications', 'dailySummary', e.target.checked)}
                className="rounded" 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Model performance alerts</p>
                <p className="text-sm text-muted-foreground">Alert when model accuracy drops below threshold</p>
              </div>
              <input 
                type="checkbox" 
                checked={localSettings.notifications.modelPerformanceAlerts}
                onChange={(e) => handleNestedChange('notifications', 'modelPerformanceAlerts', e.target.checked)}
                className="rounded" 
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Notification Email</label>
            <Input 
              type="email" 
              value={localSettings.user.email}
              onChange={(e) => handleNestedChange('user', 'email', e.target.value)}
              placeholder="admin@fitnessgym.com" 
            />
          </div>
        </CardContent>
      </Card>

      {/* User Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>User Profile</span>
          </CardTitle>
          <CardDescription>
            Manage your account and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Display Name</label>
              <Input 
                value={localSettings.user.displayName}
                onChange={(e) => handleNestedChange('user', 'displayName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Input 
                value={localSettings.user.role}
                onChange={(e) => handleNestedChange('user', 'role', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle>System Information</CardTitle>
          <CardDescription>Current system status and version information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Application Version</p>
              <p className="text-sm text-muted-foreground">v1.0.0</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Last Data Sync</p>
              <p className="text-sm text-muted-foreground">{new Date(localSettings.dataSource.lastSync).toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Active Models</p>
              <p className="text-sm text-muted-foreground">
                {localSettings.forecastModel === 'simple' ? 'Simple forecasting' : 
                 localSettings.forecastModel === 'random_forest' ? 'Random Forest forecasting' :
                 localSettings.forecastModel === 'xgboost' ? 'XGBoost forecasting' : 'Linear Regression forecasting'}, {' '}
                {localSettings.churnModel === 'rule_based' ? 'Rule-based churn' : 'ML-based churn'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Prediction Interval</p>
              <p className="text-sm text-muted-foreground">{localSettings.predictionInterval} days</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Data Source</p>
              <p className="text-sm text-muted-foreground">Local CSV (Dataset/Gym dataset.csv)</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Notifications</p>
              <p className="text-sm text-muted-foreground">
                {Object.values(localSettings.notifications).filter(Boolean).length} of 3 enabled
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {hasChanges && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            ⚠️ You have unsaved changes. Click "Save Changes" to apply your settings.
          </p>
        </div>
      )}
    </div>
  )
}
