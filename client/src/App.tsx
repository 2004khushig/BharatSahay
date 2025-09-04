import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/Dashboard";
import LoanApplication from "@/pages/LoanApplication";
import DocumentUpload from "@/pages/DocumentUpload";
import Help from "@/pages/Help";
import Profile from "@/pages/Profile";
import { LanguageProvider } from "@/hooks/useLanguage";
import { VoiceProvider } from "@/hooks/useVoice";
import { useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/loan-application" component={LoanApplication} />
      <Route path="/loan-application/:id" component={LoanApplication} />
      <Route path="/document-upload/:id" component={DocumentUpload} />
      <Route path="/help" component={Help} />
      <Route path="/profile" component={Profile} />
      <Route component={Dashboard} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <VoiceProvider>
            <div className="max-w-md mx-auto bg-card shadow-lg min-h-screen relative">
              <Toaster />
              <Router />
            </div>
          </VoiceProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
