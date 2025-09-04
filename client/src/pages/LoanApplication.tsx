import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { z } from "zod";
import StatusBar from "@/components/StatusBar";
import NavigationTabs from "@/components/NavigationTabs";
import VoiceAssistant from "@/components/VoiceAssistant";
import { useLanguage } from "@/hooks/useLanguage";
import { useVoice } from "@/hooks/useVoice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const loanApplicationSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  amount: z.string().min(1, "Loan amount is required"),
  purpose: z.string().optional(),
});

type LoanApplicationForm = z.infer<typeof loanApplicationSchema>;

export default function LoanApplication() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [voiceField, setVoiceField] = useState<string | null>(null);

  const form = useForm<LoanApplicationForm>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      name: "",
      phone: "",
      amount: "",
      purpose: "",
    },
  });

  const createApplicationMutation = useMutation({
    mutationFn: async (data: LoanApplicationForm) => {
      // First create/get user
      const userResponse = await apiRequest('POST', '/api/users', {
        name: data.name,
        phone: data.phone,
        language: 'hi', // Default to Hindi
      });
      const user = await userResponse.json();

      // Then create application
      const appResponse = await apiRequest('POST', '/api/loan-applications', {
        userId: user.id,
        amount: data.amount,
        purpose: data.purpose || "व्यक्तिगत लोन",
      });
      return appResponse.json();
    },
    onSuccess: (application) => {
      toast({
        title: t('application.success'),
        description: t('application.successMessage'),
      });
      setLocation(`/document-upload/${application.id}`);
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('application.errorMessage'),
        variant: "destructive",
      });
    },
  });

  const handleVoiceInput = (field: string) => {
    setVoiceField(field);
    setShowVoiceAssistant(true);
  };

  const handleVoiceResult = (transcript: string) => {
    if (voiceField) {
      form.setValue(voiceField as keyof LoanApplicationForm, transcript);
      setVoiceField(null);
    }
    setShowVoiceAssistant(false);
  };

  const predefinedAmounts = [
    { amount: "25000", label: t('application.smallLoan') },
    { amount: "50000", label: t('application.mediumLoan') },
    { amount: "100000", label: t('application.largeLoan') },
  ];

  const onSubmit = (data: LoanApplicationForm) => {
    createApplicationMutation.mutate(data);
  };

  return (
    <>
      <StatusBar />
      
      {/* Header with Progress */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between mb-4">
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
            {t('application.title')}
          </h1>
          <div className="w-6"></div>
        </div>
        
        {/* Progress Indicator */}
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-foreground text-primary rounded-full flex items-center justify-center font-bold">1</div>
            {t('application.personalInfo')}
          </span>
          <span className="flex-1 h-1 bg-primary-foreground/30 mx-3"></span>
          <span className="flex items-center gap-2 opacity-50">
            <div className="w-6 h-6 border-2 border-primary-foreground/50 rounded-full flex items-center justify-center">2</div>
            {t('application.documents')}
          </span>
        </div>
      </div>

      {/* Voice Guide */}
      <div className="bg-accent/10 border-l-4 border-accent p-4 mx-6 mt-6 rounded-r-lg">
        <div className="flex items-center gap-3">
          <div className="waveform">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p className="text-sm font-medium" data-testid="text-voice-guide">
            {t('application.voiceGuide')}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Name Field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <i className="fas fa-user text-primary"></i>
                    {t('application.name')}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        placeholder={t('application.namePlaceholder')}
                        className="text-lg pr-12 btn-touch"
                        data-testid="input-name"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleVoiceInput('name')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-accent"
                        data-testid="button-voice-name"
                      >
                        <i className="fas fa-microphone text-xl"></i>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone Field */}
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <i className="fas fa-phone text-primary"></i>
                    {t('application.phone')}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type="tel"
                        placeholder={t('application.phonePlaceholder')}
                        className="text-lg pr-12 btn-touch"
                        data-testid="input-phone"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleVoiceInput('phone')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-accent"
                        data-testid="button-voice-phone"
                      >
                        <i className="fas fa-microphone text-xl"></i>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Loan Amount */}
            <div>
              <Label className="flex items-center gap-2 mb-3">
                <i className="fas fa-rupee-sign text-primary"></i>
                {t('application.loanAmount')}
              </Label>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {predefinedAmounts.map((item) => (
                  <Button
                    key={item.amount}
                    type="button"
                    variant={form.watch('amount') === item.amount ? "default" : "outline"}
                    onClick={() => form.setValue('amount', item.amount)}
                    className="p-4 h-auto flex-col gap-1 btn-touch"
                    data-testid={`button-amount-${item.amount}`}
                  >
                    <div className="text-2xl font-bold text-primary">₹{parseInt(item.amount).toLocaleString('en-IN')}</div>
                    <div className="text-sm text-muted-foreground">{item.label}</div>
                  </Button>
                ))}
                <Button
                  type="button"
                  variant={!predefinedAmounts.some(item => item.amount === form.watch('amount')) && form.watch('amount') ? "default" : "outline"}
                  onClick={() => {
                    const customAmount = prompt(t('application.enterCustomAmount'));
                    if (customAmount) {
                      form.setValue('amount', customAmount);
                    }
                  }}
                  className="p-4 h-auto flex-col gap-1 btn-touch"
                  data-testid="button-custom-amount"
                >
                  <div className="text-2xl font-bold text-primary">?</div>
                  <div className="text-sm text-primary">{t('application.customAmount')}</div>
                </Button>
              </div>
              
              {form.watch('amount') && !predefinedAmounts.some(item => item.amount === form.watch('amount')) && (
                <div className="text-center p-2 bg-muted rounded-lg">
                  <span className="font-bold text-lg">₹{parseInt(form.watch('amount') || '0').toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            {/* Continue Button */}
            <Button
              type="submit"
              disabled={createApplicationMutation.isPending}
              className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground p-4 text-lg font-bold btn-touch"
              data-testid="button-continue"
            >
              {createApplicationMutation.isPending ? (
                <i className="fas fa-spinner fa-spin mr-2"></i>
              ) : (
                <>
                  <span>{t('application.continue')}</span>
                  <i className="fas fa-arrow-right ml-3"></i>
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>

      <NavigationTabs />

      <VoiceAssistant
        isOpen={showVoiceAssistant}
        onClose={() => {
          setShowVoiceAssistant(false);
          setVoiceField(null);
        }}
        onAction={handleVoiceResult}
      />
    </>
  );
}
