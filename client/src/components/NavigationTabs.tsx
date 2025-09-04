import { useLocation } from "wouter";
import { useLanguage } from "@/hooks/useLanguage";

export default function NavigationTabs() {
  const [location, setLocation] = useLocation();
  const { t } = useLanguage();

  const tabs = [
    { path: "/", icon: "fas fa-home", label: t('nav.home'), testId: "tab-home" },
    { path: "/loan-application", icon: "fas fa-file-alt", label: t('nav.application'), testId: "tab-application" },
    { path: "/profile", icon: "fas fa-user", label: t('nav.profile'), testId: "tab-profile" },
    { path: "/help", icon: "fas fa-question-circle", label: t('nav.help'), testId: "tab-help" },
  ];

  return (
    <div className="flex bg-card border-b border-border">
      {tabs.map((tab) => {
        const isActive = location === tab.path;
        return (
          <button
            key={tab.path}
            onClick={() => setLocation(tab.path)}
            className={`flex-1 py-4 px-2 text-center btn-touch ${
              isActive ? 'border-b-2 border-primary' : ''
            }`}
            data-testid={tab.testId}
          >
            <i className={`${tab.icon} text-2xl mb-1 block ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`}></i>
            <span className={`text-xs font-medium ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
