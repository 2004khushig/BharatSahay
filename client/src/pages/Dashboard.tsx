import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import StatusBar from "@/components/StatusBar";
import NavigationTabs from "@/components/NavigationTabs";
import VoiceAssistant from "@/components/VoiceAssistant";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const { t } = useLanguage();

  // Sample user ID - in real app this would come from auth
  const userId = "user-1";

  const { data: loans } = useQuery({
    queryKey: ['/api/loans/user', userId],
  });

  type Loan = {
    id: string;
    principalAmount: string;
    monthlyEMI: string;
    outstandingAmount: string;
    nextDueDate: string | null;
  };

  const handleVoiceAction = (action: string) => {
    switch (action) {
      case 'new_loan':
        setLocation('/loan-application');
        break;
      case 'check_status':
        // Stay on dashboard, maybe scroll to loan status
        break;
      case 'documents_help':
        setLocation('/help');
        break;
    }
  };

  const currentLoan = (loans as Loan[])?.[0];

  return (
    <>
      <StatusBar />
      <NavigationTabs />
      
      {/* Voice Assistant Header */}
      <div className="bg-gradient-to-r from-primary to-blue-600 text-primary-foreground p-6 text-center">
        <div className="voice-indicator inline-block mb-3">
          <i className="fas fa-microphone text-4xl"></i>
        </div>
        <h1 className="text-xl font-bold mb-2" data-testid="text-assistant-ready">
          {t('dashboard.assistantReady')}
        </h1>
        <p className="text-sm opacity-90">
          {t('dashboard.startVoiceApplication')}
        </p>
        <Button
          onClick={() => setShowVoiceAssistant(true)}
          className="mt-4 bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-3 rounded-full font-medium text-lg shadow-lg"
          data-testid="button-start-voice"
        >
          <i className="fas fa-microphone mr-2"></i>
          {t('dashboard.startSpeaking')}
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="p-6">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <i className="fas fa-bolt text-accent"></i>
          {t('dashboard.quickActions')}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setLocation('/loan-application')}
            className="bg-secondary hover:bg-secondary/90 text-secondary-foreground p-6 rounded-xl h-auto flex-col gap-3 btn-touch"
            data-testid="button-new-loan"
          >
            <i className="fas fa-plus-circle text-3xl"></i>
            <span className="font-medium">{t('dashboard.newLoan')}</span>
          </Button>
          <Button
            onClick={() => {/* Show loan status */}}
            className="bg-primary hover:bg-primary/90 text-primary-foreground p-6 rounded-xl h-auto flex-col gap-3 btn-touch"
            data-testid="button-check-status"
          >
            <i className="fas fa-search text-3xl"></i>
            <span className="font-medium">{t('dashboard.checkStatus')}</span>
          </Button>
        </div>
      </div>

      {/* Current Loan Status */}
      {currentLoan && (
        <div className="px-6 pb-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <i className="fas fa-chart-line text-primary"></i>
            {t('dashboard.yourLoan')}
          </h2>
          <Card>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg" data-testid="text-loan-amount">
                    ₹{parseFloat(currentLoan.principalAmount).toLocaleString('en-IN')}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t('dashboard.personalLoan')}
                  </p>
                </div>
                <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium">
                  {t('dashboard.approved')}
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>{t('dashboard.repaid')}</span>
                  <span data-testid="text-repayment-progress">
                    ₹{(parseFloat(currentLoan.principalAmount) - parseFloat(currentLoan.outstandingAmount)).toLocaleString('en-IN')} / ₹{parseFloat(currentLoan.principalAmount).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-full bg-border rounded-full h-3">
                  <div 
                    className="bg-secondary h-3 rounded-full" 
                    style={{ 
                      width: `${((parseFloat(currentLoan.principalAmount) - parseFloat(currentLoan.outstandingAmount)) / parseFloat(currentLoan.principalAmount)) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
              
              {/* Next Payment */}
              <div className="flex justify-between items-center bg-muted p-4 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">{t('dashboard.nextInstallment')}</p>
                  <p className="font-bold" data-testid="text-next-emi">₹{parseFloat(currentLoan.monthlyEMI).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">{t('dashboard.date')}</p>
                  <p className="font-bold" data-testid="text-due-date">
                    {currentLoan.nextDueDate ? new Date(currentLoan.nextDueDate).toLocaleDateString('hi-IN') : ''}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Help */}
      <div className="px-6 pb-20">
        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-4 flex items-center gap-4">
            <i className="fas fa-headphones text-accent text-2xl"></i>
            <div className="flex-1">
              <h3 className="font-bold text-accent">{t('dashboard.voiceHelp')}</h3>
              <p className="text-sm text-muted-foreground">{t('dashboard.askAnyQuestion')}</p>
            </div>
            <Button
              onClick={() => setShowVoiceAssistant(true)}
              className="bg-accent text-accent-foreground p-3 rounded-full btn-touch"
              data-testid="button-voice-help"
            >
              <i className="fas fa-microphone"></i>
            </Button>
          </CardContent>
        </Card>
      </div>

      <VoiceAssistant
        isOpen={showVoiceAssistant}
        onClose={() => setShowVoiceAssistant(false)}
        onAction={handleVoiceAction}
      />
    </>
  );
}
