import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { translations } from "@/lib/translations";

interface LanguageContextType {
  language: string;
  changeLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('app-language') || 'hi';
  });

  useEffect(() => {
    localStorage.setItem('app-language', language);
  }, [language]);

  const changeLanguage = useCallback((lang: string) => {
    setLanguage(lang);
  }, []);

  const t = useCallback((key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language as keyof typeof translations];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  }, [language]);

  const value = {
    language,
    changeLanguage,
    t
  };

  return React.createElement(LanguageContext.Provider, { value: value }, children);
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}