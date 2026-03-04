/**
 * Settings management for the application
 */

export interface AppSettings {
  forecastModel: 'simple' | 'random_forest' | 'xgboost' | 'linear_regression';
  churnModel: 'rule_based' | 'ml_model';
  predictionInterval: number;
  notifications: {
    highRiskAlerts: boolean;
    dailySummary: boolean;
    modelPerformanceAlerts: boolean;
  };
  user: {
    displayName: string;
    email: string;
    role: string;
  };
  dataSource: {
    lastSync: string;
    autoRefresh: boolean;
    refreshInterval: number; // minutes
  };
}

const DEFAULT_SETTINGS: AppSettings = {
  forecastModel: 'simple',
  churnModel: 'rule_based',
  predictionInterval: 30,
  notifications: {
    highRiskAlerts: true,
    dailySummary: true,
    modelPerformanceAlerts: false,
  },
  user: {
    displayName: 'Gym Administrator',
    email: 'admin@fitnessgym.com',
    role: 'System Administrator',
  },
  dataSource: {
    lastSync: new Date().toISOString(),
    autoRefresh: true,
    refreshInterval: 5,
  },
};

class SettingsManager {
  private settings: AppSettings;
  private listeners: Set<(settings: AppSettings) => void> = new Set();

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): AppSettings {
    if (typeof window === 'undefined') {
      return DEFAULT_SETTINGS;
    }

    try {
      const stored = localStorage.getItem('fitguidance-settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    }

    return DEFAULT_SETTINGS;
  }

  private saveSettings(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem('fitguidance-settings', JSON.stringify(this.settings));
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.settings);
      } catch (error) {
        console.error('Error in settings listener:', error);
      }
    });
  }

  getSettings(): AppSettings {
    return { ...this.settings };
  }

  updateSettings(updates: Partial<AppSettings>): void {
    this.settings = { ...this.settings, ...updates };
    this.saveSettings();
  }

  updateNestedSettings<K extends keyof AppSettings>(
    key: K,
    updates: Partial<AppSettings[K]>
  ): void {
    this.settings = {
      ...this.settings,
      [key]: { ...this.settings[key], ...updates }
    };
    this.saveSettings();
  }

  subscribe(listener: (settings: AppSettings) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  resetToDefaults(): void {
    this.settings = { ...DEFAULT_SETTINGS };
    this.saveSettings();
  }

  // Specific getters for commonly used settings
  getPredictionInterval(): number {
    return this.settings.predictionInterval;
  }

  getForecastModel(): string {
    return this.settings.forecastModel;
  }

  getChurnModel(): string {
    return this.settings.churnModel;
  }
}

// Singleton instance
export const settingsManager = new SettingsManager();

// React hook for using settings
export function useSettings() {
  const [settings, setSettings] = React.useState<AppSettings>(() => 
    settingsManager.getSettings()
  );

  React.useEffect(() => {
    const unsubscribe = settingsManager.subscribe(setSettings);
    return unsubscribe;
  }, []);

  const updateSettings = React.useCallback((updates: Partial<AppSettings>) => {
    settingsManager.updateSettings(updates);
  }, []);

  const updateNestedSettings = React.useCallback(<K extends keyof AppSettings>(
    key: K,
    updates: Partial<AppSettings[K]>
  ) => {
    settingsManager.updateNestedSettings(key, updates);
  }, []);

  return {
    settings,
    updateSettings,
    updateNestedSettings,
    resetToDefaults: settingsManager.resetToDefaults.bind(settingsManager),
  };
}

// Import React for the hook
import * as React from 'react';
