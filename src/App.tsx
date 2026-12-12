import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { UserRole } from '@/types';

import { HomePage } from '@/pages/public/HomePage';
import {
  AboutPage,
  ContactPage,
  CookiePolicyPage,
  FaqPage,
  FeaturesPage,
  HowItWorksPage,
  PricingPage,
  PrivacyPage,
  ServiceDetailPage,
  TermsPage
} from '@/pages/public/MarketingPages';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  VerifyEmailPage
} from '@/pages/auth/AuthPages';
import { CustomerDashboard } from '@/pages/customer/CustomerDashboard';
import { TenderDiscoveryPage } from '@/pages/customer/TenderDiscoveryPage';
import { TenderDetailPage } from '@/pages/customer/TenderDetailPage';
import { QuotationBuilderPage } from '@/pages/customer/QuotationBuilderPage';
import {
  BidPipelinePage,
  DeadlinesPage
} from '@/pages/customer/BidPipelineAndDeadlinesPage';
import {
  AccountSettingsPage,
  BusinessProfilePage,
  DocumentVaultPage
} from '@/pages/customer/DocumentVaultAndProfilePage';
import {
  CustomerAnalyticsPage,
  NotificationCentrePage,
  ReferralsAndGrowthPage,
  SubscriptionBillingPage,
  SupportAndAddonsPage
} from '@/pages/customer/AnalyticsBillingAndGrowthPage';
import {
  AdminDashboardPage,
  AdminSourcesAndTendersPage
} from '@/pages/admin/AdminDashboardAndSourcesPage';
import {
  AdminAutomationPage,
  AdminCampaignsAndLeadsPage,
  AdminCustomersPage,
  AdminExpensesAndCatalogPage,
  AdminRequestsPage,
  AdminSettingsPage,
  AdminSubscriptionsPage
} from '@/pages/admin/AdminOperationsPage';

const RequireAuth: React.FC<{
  allowedRoles: UserRole[];
  adminLoginFallback?: boolean;
  children: React.ReactElement;
}> = ({ allowedRoles, adminLoginFallback = false, children }) => {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={adminLoginFallback ? '/admin/login' : '/login'} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin/dashboard' : '/app/dashboard'}
        replace
      />
    );
  }

  return children;
};

const AppRoutes: React.FC = () => {
  const CUSTOMER_AND_ADMIN: UserRole[] = ['CUSTOMER', 'CUSTOMER_MEMBER', 'ADMIN'];
  const ADMIN_ONLY: UserRole[] = ['ADMIN'];

  return (
    <Routes>
      {/* Public Marketing & Legal Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/services/:serviceCode" element={<ServiceDetailPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/cookies" element={<CookiePolicyPage />} />

      {/* Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<LoginPage adminMode />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ForgotPasswordPage resetMode />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Authenticated Customer Portal */}
      <Route
        path="/app/dashboard"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><CustomerDashboard /></RequireAuth>}
      />
      <Route
        path="/app/tenders"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><TenderDiscoveryPage /></RequireAuth>}
      />
      <Route
        path="/app/tenders/:tenderId"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><TenderDetailPage /></RequireAuth>}
      />
      <Route
        path="/app/quotations"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><QuotationBuilderPage /></RequireAuth>}
      />
      <Route
        path="/app/bids"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><BidPipelinePage /></RequireAuth>}
      />
      <Route
        path="/app/deadlines"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><DeadlinesPage /></RequireAuth>}
      />
      <Route
        path="/app/documents"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><DocumentVaultPage /></RequireAuth>}
      />
      <Route
        path="/app/profile"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><BusinessProfilePage /></RequireAuth>}
      />
      <Route
        path="/app/analytics"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><CustomerAnalyticsPage /></RequireAuth>}
      />
      <Route
        path="/app/subscription"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><SubscriptionBillingPage /></RequireAuth>}
      />
      <Route
        path="/app/referrals"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><ReferralsAndGrowthPage /></RequireAuth>}
      />
      <Route
        path="/app/support"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><SupportAndAddonsPage /></RequireAuth>}
      />
      <Route
        path="/app/notifications"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><NotificationCentrePage /></RequireAuth>}
      />
      <Route
        path="/app/settings"
        element={<RequireAuth allowedRoles={CUSTOMER_AND_ADMIN}><AccountSettingsPage /></RequireAuth>}
      />

      {/* Authenticated Admin Command Center */}
      <Route
        path="/admin/dashboard"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminDashboardPage /></RequireAuth>}
      />
      <Route
        path="/admin/sources"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminSourcesAndTendersPage /></RequireAuth>}
      />
      <Route
        path="/admin/customers"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminCustomersPage /></RequireAuth>}
      />
      <Route
        path="/admin/subscriptions"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminSubscriptionsPage /></RequireAuth>}
      />
      <Route
        path="/admin/expenses"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminExpensesAndCatalogPage /></RequireAuth>}
      />
      <Route
        path="/admin/requests"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminRequestsPage /></RequireAuth>}
      />
      <Route
        path="/admin/campaigns"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminCampaignsAndLeadsPage /></RequireAuth>}
      />
      <Route
        path="/admin/automation"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminAutomationPage /></RequireAuth>}
      />
      <Route
        path="/admin/settings"
        element={<RequireAuth allowedRoles={ADMIN_ONLY} adminLoginFallback><AdminSettingsPage /></RequireAuth>}
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => (
  <ToastProvider>
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  </ToastProvider>
);

export default App;
