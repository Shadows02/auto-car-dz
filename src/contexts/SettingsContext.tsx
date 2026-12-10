import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_WEBSITE_SETTINGS } from '@/lib/defaultSettings';
import { getWebsiteSettings, saveWebsiteSettings } from '@/services/settingsService';
import type { WebsiteSettings } from '@/types';

interface SettingsContextValue {
  settings: WebsiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (next: WebsiteSettings) => Promise<WebsiteSettings>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    const loaded = await getWebsiteSettings();
    setSettings(loaded);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = useCallback(async (next: WebsiteSettings) => {
    const saved = await saveWebsiteSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
