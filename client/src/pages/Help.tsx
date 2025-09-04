import { useState } from "react";
import StatusBar from "@/components/StatusBar";
import NavigationTabs from "@/components/NavigationTabs";
import VoiceAssistant from "@/components/VoiceAssistant";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

export default function Help() {
  const [, setLocation] = useLocation();
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const { t } = useLanguage();

  const faqs = [
    {
      id: 'loan-process',
      question: t('help.faq.loanProcess.question'),
      answer: t('help.faq.loanProcess.answer'),
      icon: 'fas fa-file-alt'
    },
    {
      id: 'documents',
      question: t('help.faq.documents.question'),
      answer: t('help.faq.documents.answer'),
      icon: 'fas fa-id-card'
    },
    {
      id: 'approval-time',
      question: t('help.faq.approvalTime.question'),
      answer: t('help.faq.approvalTime.answer'),
      icon: 'fas fa-clock'
    },
    {
      id: 'repayment',
      question: t('help.faq.repayment.question'),
      answer: t('help.faq.repayment.answer'),
      icon: 'fas fa-credit-card'
    }
  ];

  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const handleFaqClick = (faqId: string) => {
    setExpandedFaq(expandedFaq === faqId ? null : faqId);
    
    // Speak the answer
    const faq = faqs.find(f => f.id === faqId);
    if (faq && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(faq.answer);
      utterance.lang = 'hi-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const handleCallSupport = () => {
    window.location.href = 'tel:+911800123456';
  };

  const handleChatSupport = () => {
    // In a real app, this would open a chat widget
    alert(t('help.chatNotAvailable'));
  };

  return (
    <>
      <StatusBar />
      
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-2xl"></i>
          </Button>
          <h1 className="text-lg font-bold" data-testid="text-page-title">
            {t('help.title')}
          </h1>
          <div className="w-6"></div>
        </div>
      </div>

      <div className="p-6">
        {/* Voice Help */}
        <Card className="bg-gradient-to-r from-accent/10 to-accent/5 border-accent/20 mb-6">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-microphone text-accent text-2xl"></i>
            </div>
            <h2 className="text-lg font-bold mb-2" data-testid="text-voice-help-title">
              {t('help.voiceHelp')}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t('help.askVoiceQuestion')}
            </p>
            <Button
              onClick={() => setShowVoiceAssistant(true)}
              className="bg-accent text-accent-foreground px-6 py-3 rounded-full font-medium shadow-lg btn-touch"
              data-testid="button-ask-voice"
            >
              <i className="fas fa-microphone mr-2"></i>
              {t('help.askQuestion')}
            </Button>
          </CardContent>
        </Card>

        {/* FAQ Categories */}
        <h3 className="text-lg font-bold mb-4" data-testid="text-common-questions">
          {t('help.commonQuestions')}
        </h3>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.id} className="overflow-hidden">
              <CardContent className="p-0">
                <Button
                  variant="ghost"
                  onClick={() => handleFaqClick(faq.id)}
                  className="w-full p-4 text-left flex items-center justify-between group hover:bg-primary/5 btn-touch"
                  data-testid={`button-faq-${faq.id}`}
                >
                  <div className="flex items-center gap-3">
                    <i className={`${faq.icon} text-primary text-lg`}></i>
                    <span className="font-medium">{faq.question}</span>
                  </div>
                  <i className={`fas fa-chevron-${expandedFaq === faq.id ? 'up' : 'down'} text-muted-foreground group-hover:text-primary`}></i>
                </Button>
                
                {expandedFaq === faq.id && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <p className="text-sm" data-testid={`text-faq-answer-${faq.id}`}>
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Support */}
        <Card className="mt-8 bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <h3 className="font-bold text-primary mb-2" data-testid="text-need-help">
              {t('help.stillNeedHelp')}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t('help.talkToTeam')}
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleCallSupport}
                className="flex-1 bg-primary text-primary-foreground btn-touch"
                data-testid="button-call-support"
              >
                <i className="fas fa-phone mr-2"></i>
                {t('help.call')}
              </Button>
              <Button
                onClick={handleChatSupport}
                className="flex-1 bg-secondary text-secondary-foreground btn-touch"
                data-testid="button-chat-support"
              >
                <i className="fas fa-comments mr-2"></i>
                {t('help.chat')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <NavigationTabs />

      <VoiceAssistant
        isOpen={showVoiceAssistant}
        onClose={() => setShowVoiceAssistant(false)}
      />
    </>
  );
}
