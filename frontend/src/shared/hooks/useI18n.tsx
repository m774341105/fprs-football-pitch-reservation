import React, { createContext, useContext, useEffect, useState } from 'react';
import { Locale, translations } from '../utils/i18n';

interface I18nContextValue {
  locale: Locale;
  isRtl: boolean;
  toggleLocale: () => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem('fprs_locale');
    return saved === 'en' ? 'en' : 'ar';
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('fprs_locale', locale);
  }, [locale]);

  const toggleLocale = () => setLocale((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const t = (key: string) => translations[locale][key] || key;

  return (
    <I18nContext.Provider value={{ locale, isRtl: locale === 'ar', toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
