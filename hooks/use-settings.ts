"use client"

import { useState, useEffect } from 'react';
import { AppSettings, getSettings, saveSettings } from '@/lib/utils/settings';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(getSettings());

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    saveSettings(newSettings);
    setSettings({ ...settings, ...newSettings });
  };

  return {
    settings,
    updateSettings,
  };
}

