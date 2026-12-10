import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary } from '@/i18n/translations';
import { useSettings } from '@/contexts/SettingsContext';
import type { Language } from '@/types';

const LANG_STORAGE_KEY = 'autocardz_lang';

interface LanguageContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  enabledLanguages: Language[];
  t: ReturnType<typeof getDictionary>;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings, loading: settingsLoading } = useSettings();
  const [lang, setLangState] = useState<Language>(() => {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    return stored === 'fr' || stored === 'ar' ? stored : 'ar';
  });

  // Respect website settings default language & enabled languages once loaded
  useEffect(() => {
    if (settingsLoading) return;
    const stored = localStorage.getItem(LANG_STORAGE_KEY) as Language | null;
    if (stored && settings.enabled_languages.includes(stored)) {
      setLangState(stored);
    } else {
      const fallback = settings.enabled_languages.includes(settings.default_language)
        ? settings.default_language
        : settings.enabled_languages[0] || 'ar';
      setLangState(fallback);
    }
  }, [settingsLoading, settings.default_language, settings.enabled_languages]);

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang]);

  const setLang = useCallback(
    (next: Language) => {
      if (!settings.enabled_languages.includes(next)) return;
      localStorage.setItem(LANG_STORAGE_KEY, next);
      setLangState(next);
    },
    [settings.enabled_languages],
  );

  const toggleLang = useCallback(() => {
    const next: Language = lang === 'ar' ? 'fr' : 'ar';
    if (settings.enabled_languages.includes(next)) {
      setLang(next);
    }
  }, [lang, setLang, settings.enabled_languages]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      setLang,
      toggleLang,
      enabledLanguages: settings.enabled_languages,
      t: getDictionary(lang),
    }),
    [lang, setLang, toggleLang, settings.enabled_languages],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
