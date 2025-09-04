import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LanguageSelector({ isOpen, onClose }: LanguageSelectorProps) {
  const { language, changeLanguage, t } = useLanguage();

  const languages = [
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'en', name: 'English' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
  ];

  const handleLanguageSelect = (langCode: string) => {
    changeLanguage(langCode);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center" data-testid="text-language-title">
            {t('language.choose')}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              onClick={() => handleLanguageSelect(lang.code)}
              variant={language === lang.code ? "default" : "outline"}
              className="w-full justify-between btn-touch"
              data-testid={`button-language-${lang.code}`}
            >
              <span>{lang.name}</span>
              {language === lang.code && <i className="fas fa-check"></i>}
            </Button>
          ))}
        </div>
        
        <Button
          onClick={onClose}
          variant="outline"
          className="w-full mt-4"
          data-testid="button-close-language"
        >
          {t('common.close')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
