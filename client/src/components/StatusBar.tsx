import { useLanguage } from "@/hooks/useLanguage";
import { useEffect, useState } from "react";

export default function StatusBar() {
  const { language, changeLanguage, t } = useLanguage();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const languageNames: Record<string, string> = {
    hi: 'हिंदी',
    en: 'English',
    ta: 'தமிழ்',
    te: 'తెలుగు'
  };

  return (
    <div className="flex justify-between items-center p-4 bg-primary text-primary-foreground">
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${isOnline ? 'online-indicator' : 'offline-indicator'}`}></div>
        <span className="text-sm font-medium" data-testid="status-online">
          {isOnline ? t('online') : t('offline')}
        </span>
      </div>
      <button
        onClick={() => {
          const languages = ['hi', 'en', 'ta', 'te'];
          const currentIndex = languages.indexOf(language);
          const nextIndex = (currentIndex + 1) % languages.length;
          changeLanguage(languages[nextIndex]);
        }}
        className="flex items-center gap-2"
        data-testid="button-language-toggle"
      >
        <i className="fas fa-language text-lg"></i>
        <span className="text-sm">{languageNames[language]}</span>
      </button>
    </div>
  );
}
