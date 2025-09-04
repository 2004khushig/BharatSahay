import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import StatusBar from "@/components/StatusBar";
import NavigationTabs from "@/components/NavigationTabs";
import LanguageSelector from "@/components/LanguageSelector";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  // Sample user ID - in real app this would come from auth
  const userId = "user-1";

  type User = {
    id: string;
    name: string;
    phone: string;
    language: string;
    createdAt: string;
  };

  type Application = {
    id: string;
    amount: string;
    status: string;
    submittedAt: string;
  };

  type Loan = {
    principalAmount: string;
  };

  const { data: user } = useQuery({
    queryKey: ['/api/users', userId],
  }) as { data: User | undefined };

  const { data: applications } = useQuery({
    queryKey: ['/api/loan-applications/user', userId],
  }) as { data: Application[] | undefined };

  const { data: loans } = useQuery({
    queryKey: ['/api/loans/user', userId],
  }) as { data: Loan[] | undefined };

  const updateLanguageMutation = useMutation({
    mutationFn: async (newLanguage: string) => {
      const response = await apiRequest('PATCH', `/api/users/${userId}`, {
        language: newLanguage
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', userId] });
      toast({
        title: t('profile.updated'),
        description: t('profile.languageUpdated'),
      });
    },
  });

  const profileStats = [
    {
      title: t('profile.totalApplications'),
      value: applications?.length || 0,
      icon: 'fas fa-file-alt',
      color: 'primary'
    },
    {
      title: t('profile.activeLoans'),
      value: loans?.length || 0,
      icon: 'fas fa-coins',
      color: 'secondary'
    },
    {
      title: t('profile.totalBorrowed'),
      value: loans?.reduce((sum: number, loan: Loan) => sum + parseFloat(loan.principalAmount), 0) || 0,
      icon: 'fas fa-rupee-sign',
      color: 'accent',
      isAmount: true
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'disbursed':
        return 'text-secondary';
      case 'pending':
        return 'text-accent';
      case 'rejected':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return t('status.approved');
      case 'pending':
        return t('status.pending');
      case 'rejected':
        return t('status.rejected');
      case 'disbursed':
        return t('status.disbursed');
      default:
        return status;
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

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
            {t('profile.title')}
          </h1>
          <div className="w-6"></div>
        </div>
      </div>

      <div className="p-6">
        {/* User Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="w-16 h-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold" data-testid="text-user-name">
                  {user.name}
                </h2>
                <p className="text-muted-foreground" data-testid="text-user-phone">
                  {user.phone}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t('profile.memberSince')}: {new Date(user.createdAt).toLocaleDateString('hi-IN')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 mb-6">
          {profileStats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`w-12 h-12 bg-${stat.color}/10 rounded-full flex items-center justify-center`}>
                  <i className={`${stat.icon} text-${stat.color} text-xl`}></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold" data-testid={`text-stat-${index}`}>
                    {stat.isAmount ? `₹${stat.value.toLocaleString('en-IN')}` : stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <i className="fas fa-cog text-primary"></i>
              {t('profile.settings')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              onClick={() => setShowLanguageSelector(true)}
              className="w-full justify-between btn-touch"
              data-testid="button-change-language"
            >
              <span className="flex items-center gap-2">
                <i className="fas fa-language"></i>
                {t('profile.language')}
              </span>
              <span className="text-muted-foreground">{user.language}</span>
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                // In real app, this would handle notifications
                toast({
                  title: t('profile.feature'),
                  description: t('profile.comingSoon'),
                });
              }}
              className="w-full justify-between btn-touch"
              data-testid="button-notifications"
            >
              <span className="flex items-center gap-2">
                <i className="fas fa-bell"></i>
                {t('profile.notifications')}
              </span>
              <i className="fas fa-chevron-right text-muted-foreground"></i>
            </Button>
          </CardContent>
        </Card>

        {/* Application History */}
        {applications && applications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <i className="fas fa-history text-primary"></i>
                {t('profile.applicationHistory')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {applications.map((app: Application) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  data-testid={`item-application-${app.id}`}
                >
                  <div className="flex-1">
                    <p className="font-medium">₹{parseFloat(app.amount).toLocaleString('en-IN')}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(app.submittedAt).toLocaleDateString('hi-IN')}
                    </p>
                  </div>
                  <span className={`text-sm font-medium ${getStatusColor(app.status)}`}>
                    {getStatusText(app.status)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <NavigationTabs />

      <LanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
    </>
  );
}
