import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import SurveyPage from "@/pages/survey";
import ThankYouPage from "@/pages/thank-you";
import CustomerSurveyPage from "@/pages/customer-survey";
import CustomerThankYouPage from "@/pages/customer-thank-you";
import AdminLoginPage from "@/pages/admin/login";
import AdminDashboardPage from "@/pages/admin/dashboard";
import AdminResponsesPage from "@/pages/admin/responses";
import AdminAnalyticsPage from "@/pages/admin/analytics";
import AdminDepartmentsPage from "@/pages/admin/departments";
import AdminQRCodesPage from "@/pages/admin/qr-codes";
import { getGetAdminMeQueryKey, useGetAdminMe } from "@workspace/api-client-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function AdminGuard({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();
  const { data, isLoading } = useGetAdminMe({
    query: { queryKey: getGetAdminMeQueryKey(), retry: false },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Loading...</div>
      </div>
    );
  }

  if (!data) {
    navigate("/admin/login");
    return null;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={SurveyPage} />
      <Route path="/thank-you" component={ThankYouPage} />
      <Route path="/customer" component={CustomerSurveyPage} />
      <Route path="/customer/thank-you" component={CustomerThankYouPage} />
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/dashboard">
        <AdminGuard><AdminDashboardPage /></AdminGuard>
      </Route>
      <Route path="/admin/responses">
        <AdminGuard><AdminResponsesPage /></AdminGuard>
      </Route>
      <Route path="/admin/analytics">
        <AdminGuard><AdminAnalyticsPage /></AdminGuard>
      </Route>
      <Route path="/admin/departments">
        <AdminGuard><AdminDepartmentsPage /></AdminGuard>
      </Route>
      <Route path="/admin/qr-codes">
        <AdminGuard><AdminQRCodesPage /></AdminGuard>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
