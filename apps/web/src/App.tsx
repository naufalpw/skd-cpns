import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/layout/Navbar';
import { PageTransition } from './components/ui/MotionPrimitives';
import { AuthProvider } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { BriefingPage } from './pages/BriefingPage';
import { CatExamPage } from './pages/CatExamPage';
import { DrillSetupPage } from './pages/DrillSetupPage';
import { HistoryPage } from './pages/HistoryPage';
import { LandingPage } from './pages/LandingPage';
import { ResultPage } from './pages/ResultPage';
import { ReviewPage } from './pages/ReviewPage';
import { StudyHubPage } from './pages/StudyHubPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminImportPage } from './pages/admin/AdminImportPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminQuestionsPage } from './pages/admin/AdminQuestionsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminRulesPage } from './pages/admin/AdminRulesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
    },
  },
});

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  // Keep AdminLayout mounted when switching between /admin/* sub-routes so the sidebar never flickers.
  const routeKey = location.pathname.startsWith('/admin') ? '/admin' : location.pathname;

  return (
    <PageTransition key={routeKey}>
      <Routes location={location}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/materi" element={<StudyHubPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/briefing/:mode" element={<BriefingPage />} />
        <Route path="/drill" element={<DrillSetupPage />} />
        <Route path="/exam/:sessionId" element={<CatExamPage />} />
        <Route path="/exam/:sessionId/result" element={<ResultPage />} />
        <Route path="/exam/:sessionId/review" element={<ReviewPage />} />
        <Route path="/history" element={<HistoryPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="questions" element={<AdminQuestionsPage />} />
          <Route path="import" element={<AdminImportPage />} />
          <Route path="rules" element={<AdminRulesPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageTransition>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <Navbar />
            <AnimatedRoutes />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
