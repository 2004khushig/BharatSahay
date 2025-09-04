import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import StatusBar from "@/components/StatusBar";
import NavigationTabs from "@/components/NavigationTabs";
import { useLanguage } from "@/hooks/useLanguage";
import { useCamera } from "@/hooks/useCamera";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function DocumentUpload() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { t } = useLanguage();
  const { capturePhoto } = useCamera();
  const { toast } = useToast();
  const [uploadProgress, setUploadProgress] = useState(0);

  const applicationId = params.id;

  type Document = {
    id: string;
    type: string;
    extractedData: string | null;
  };

  const { data: documents, refetch: refetchDocuments } = useQuery({
    queryKey: ['/api/documents/application', applicationId],
    enabled: !!applicationId,
  });

  const { data: application } = useQuery({
    queryKey: ['/api/loan-applications', applicationId],
    enabled: !!applicationId,
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ file, type }: { file: File; type: string }) => {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('applicationId', applicationId!);
      formData.append('type', type);
      
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      refetchDocuments();
      toast({
        title: t('documents.uploaded'),
        description: t('documents.uploadSuccess'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('documents.uploadError'),
        variant: "destructive",
      });
    },
  });

  const handleCapture = async (documentType: string) => {
    try {
      const file = await capturePhoto();
      if (file) {
        uploadMutation.mutate({ file, type: documentType });
      }
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('camera.error'),
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate({ file, type: documentType });
    }
  };

  const submitApplication = async () => {
    try {
      await apiRequest('PATCH', `/api/loan-applications/${applicationId}`, {
        currentStep: 'review',
        status: 'submitted'
      });
      
      toast({
        title: t('application.submitted'),
        description: t('application.submittedMessage'),
      });
      
      setLocation('/');
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('application.submitError'),
        variant: "destructive",
      });
    }
  };

  const getUploadedDocument = (type: string) => {
    return (documents as Document[])?.find((doc) => doc.type === type);
  };

  const documentTypes = [
    {
      type: 'aadhaar_front',
      title: t('documents.aadhaar'),
      description: t('documents.aadhaarDesc'),
      icon: 'fas fa-id-card',
      color: 'primary'
    },
    {
      type: 'pan',
      title: t('documents.pan'),
      description: t('documents.panDesc'),
      icon: 'fas fa-credit-card',
      color: 'secondary'
    }
  ];

  if (!applicationId) {
    return <div>Application not found</div>;
  }

  return (
    <>
      <StatusBar />
      
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/loan-application')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-2xl"></i>
          </Button>
          <h1 className="text-lg font-bold" data-testid="text-page-title">
            {t('documents.title')}
          </h1>
          <div className="w-6"></div>
        </div>
        
        {/* Progress Indicator */}
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 opacity-50">
            <div className="w-6 h-6 bg-primary-foreground text-primary rounded-full flex items-center justify-center font-bold">✓</div>
            {t('application.personalInfo')}
          </span>
          <span className="flex-1 h-1 bg-primary-foreground mx-3"></span>
          <span className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-foreground text-primary rounded-full flex items-center justify-center font-bold">2</div>
            {t('application.documents')}
          </span>
        </div>
      </div>

      {/* Voice Guide */}
      <div className="bg-accent/10 border-l-4 border-accent p-4 mx-6 mt-6 rounded-r-lg">
        <div className="flex items-center gap-3">
          <i className="fas fa-camera text-accent text-xl"></i>
          <p className="text-sm font-medium" data-testid="text-upload-guide">
            {t('documents.guide')}
          </p>
        </div>
      </div>

      {/* Document Upload Cards */}
      <div className="p-6 space-y-4">
        {documentTypes.map((docType) => {
          const uploadedDoc = getUploadedDocument(docType.type);
          
          return (
            <Card 
              key={docType.type}
              className={`border-2 ${uploadedDoc ? 'border-secondary bg-secondary/5' : 'border-dashed border-border'}`}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 ${uploadedDoc ? 'bg-secondary/10' : `bg-${docType.color}/10`} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  {uploadedDoc ? (
                    <i className="fas fa-check-circle text-secondary text-2xl"></i>
                  ) : (
                    <i className={`${docType.icon} text-${docType.color} text-2xl`}></i>
                  )}
                </div>
                
                <h3 className="font-bold mb-2" data-testid={`text-${docType.type}-title`}>
                  {docType.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {docType.description}
                </p>
                
                {uploadedDoc ? (
                  <div className="bg-secondary/10 border border-secondary/20 rounded-lg p-3 mb-4">
                    <p className="text-sm font-medium text-secondary mb-1">
                      {t('documents.uploaded')}
                    </p>
                    {uploadedDoc.extractedData && (
                      <div className="text-xs text-muted-foreground">
                        {JSON.parse(uploadedDoc.extractedData).name && (
                          <p data-testid={`text-${docType.type}-name`}>
                            {t('documents.name')}: {JSON.parse(uploadedDoc.extractedData).name}
                          </p>
                        )}
                        {JSON.parse(uploadedDoc.extractedData).number && (
                          <p data-testid={`text-${docType.type}-number`}>
                            {t('documents.number')}: {JSON.parse(uploadedDoc.extractedData).number}
                          </p>
                        )}
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCapture(docType.type)}
                      className="mt-2"
                      data-testid={`button-retry-${docType.type}`}
                    >
                      <i className="fas fa-redo mr-2"></i>
                      {t('documents.retry')}
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleCapture(docType.type)}
                      disabled={uploadMutation.isPending}
                      className="flex-1 bg-primary text-primary-foreground btn-touch"
                      data-testid={`button-capture-${docType.type}`}
                    >
                      <i className="fas fa-camera mr-2"></i>
                      {t('documents.capture')}
                    </Button>
                    <label className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, docType.type)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={uploadMutation.isPending}
                        className="w-full btn-touch"
                        data-testid={`button-upload-${docType.type}`}
                        onClick={() => {
                          const input = document.querySelector(`input[type="file"]`) as HTMLInputElement;
                          input?.click();
                        }}
                      >
                        <i className="fas fa-upload mr-2"></i>
                        {t('documents.upload')}
                      </Button>
                    </label>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {/* AI Processing Status */}
        {uploadMutation.isPending && (
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
                <span className="font-medium text-accent" data-testid="text-processing">
                  {t('documents.processing')}
                </span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Submit Button */}
      <div className="fixed bottom-20 left-0 right-0 p-6 bg-background">
        <Button
          onClick={submitApplication}
          disabled={!documents || (documents as Document[]).length < 2}
          className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground p-4 text-lg font-bold btn-touch"
          data-testid="button-submit-application"
        >
          <span>{t('application.submit')}</span>
          <i className="fas fa-paper-plane ml-3"></i>
        </Button>
      </div>

      <NavigationTabs />
    </>
  );
}
