"use client"

export interface AppSettings {
  defaultCurrency: string;
  dateFormat: 'dd MMM yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';
  distanceUnit: 'km' | 'miles';
  fuelUnit: 'L' | 'gal';
}

const SETTINGS_KEY = 'fueltrack_settings';

const DEFAULT_SETTINGS: AppSettings = {
  defaultCurrency: 'INR',
  dateFormat: 'dd MMM yyyy',
  distanceUnit: 'km',
  fuelUnit: 'L',
};

export function getSettings(): AppSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS;
  }

  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }

  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Partial<AppSettings>): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const current = getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export function resetSettings(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch (error) {
    console.error('Error resetting settings:', error);
  }
}

