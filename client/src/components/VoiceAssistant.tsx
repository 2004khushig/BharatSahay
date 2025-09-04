import { useVoice } from "@/hooks/useVoice";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VoiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onAction?: (action: string) => void;
}

export default function VoiceAssistant({ isOpen, onClose, onAction }: VoiceAssistantProps) {
  const { isListening, startListening, stopListening, transcript } = useVoice();
  const { language, t } = useLanguage();
  const { toast } = useToast();

  const handleStartListening = async () => {
    try {
      await startListening();
    } catch (error) {
      toast({
        title: t('voice.error'),
        description: t('voice.errorMessage'),
        variant: "destructive",
      });
    }
  };

  const handleStopListening = async () => {
    stopListening();
    
    if (transcript) {
      try {
        const response = await apiRequest('POST', '/api/voice/process', {
          text: transcript,
          language
        });
        
        const result = await response.json();
        
        // Speak the response
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(result.response);
          utterance.lang = language === 'hi' ? 'hi-IN' : `${language}-IN`;
          speechSynthesis.speak(utterance);
        }
        
        // Execute action if provided
        if (result.action && onAction) {
          onAction(result.action);
        }
        
        toast({
          title: t('voice.understood'),
          description: result.response,
        });
      } catch (error) {
        toast({
          title: t('voice.error'),
          description: t('voice.processingError'),
          variant: "destructive",
        });
      }
    }
    
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl max-w-sm w-full p-8 text-center">
        <div className="voice-indicator mb-6">
          <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className={`fas fa-microphone text-accent text-4xl ${isListening ? 'voice-indicator' : ''}`}></i>
          </div>
          {isListening && (
            <div className="waveform justify-center mb-4">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
        </div>
        
        <h3 className="text-lg font-bold mb-2" data-testid="text-voice-status">
          {isListening ? t('voice.listening') : t('voice.ready')}
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          {isListening ? t('voice.speakNow') : t('voice.instruction')}
        </p>
        
        {transcript && (
          <div className="bg-muted p-3 rounded-lg mb-4">
            <p className="text-sm" data-testid="text-transcript">{transcript}</p>
          </div>
        )}
        
        <div className="flex gap-3">
          {!isListening ? (
            <>
              <Button
                onClick={handleStartListening}
                className="flex-1 bg-accent hover:bg-accent/90"
                data-testid="button-start-listening"
              >
                <i className="fas fa-microphone mr-2"></i>
                {t('voice.start')}
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
                data-testid="button-close-voice"
              >
                {t('common.close')}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleStopListening}
                variant="destructive"
                className="flex-1"
                data-testid="button-stop-listening"
              >
                <i className="fas fa-stop mr-2"></i>
                {t('voice.stop')}
              </Button>
              <Button
                onClick={stopListening}
                variant="outline"
                className="flex-1"
                data-testid="button-pause-listening"
              >
                <i className="fas fa-pause mr-2"></i>
                {t('voice.pause')}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
