import { Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { isRetryableApiError } from './api/client';
import { RequireAuth } from './components/auth/RequireAuth';
import { Navbar } from './components/layout/Navbar';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PageTransition, SkeletonBlock } from './components/ui/MotionPrimitives';
import { NetworkStatusBanner } from './components/ui/NetworkStatusBanner';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { lazyWithRetry, routeImporters } from './utils/lazyWithRetry';

// Lazy-loaded route chunks (keeps initial LandingPage bundle small & fast)
const LearningPage = lazyWithRetry(routeImporters.learning);
const SimulationPage = lazyWithRetry(routeImporters.simulation);
const SkbExamPage = lazyWithRetry(routeImporters.skbExam);
const SkbResultPage = lazyWithRetry(routeImporters.skbResult);
const SkbReviewPage = lazyWithRetry(routeImporters.skbReview);
const PracticePage = lazyWithRetry(routeImporters.practice);
const AuthPage = lazyWithRetry(routeImporters.auth);
const BriefingPage = lazyWithRetry(routeImporters.briefing);
const CatExamPage = lazyWithRetry(routeImporters.catExam);
const ResultPage = lazyWithRetry(routeImporters.result);
const ReviewPage = lazyWithRetry(routeImporters.review);
const HistoryPage = lazyWithRetry(routeImporters.history);
const AdminLayout = lazyWithRetry(routeImporters.adminLayout);
const AdminDashboardPage = lazyWithRetry(routeImporters.adminDashboard);
const AdminQuestionsPage = lazyWithRetry(routeImporters.adminQuestions);
const AdminImportPage = lazyWithRetry(routeImporters.adminImport);
const AdminRulesPage = lazyWithRetry(routeImporters.adminRules);
const AdminReportsPage = lazyWithRetry(routeImporters.adminReports);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 2 && isRetryableApiError(error),
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 4000),
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
    },
  },
});

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 sm:px-6">
      <SkeletonBlock className="h-7 w-44" />
      <SkeletonBlock className="h-4 w-72" />
      <div className="grid gap-4 pt-2 sm:grid-cols-2">
        <SkeletonBlock className="h-36 w-full rounded-2xl" />
        <SkeletonBlock className="h-36 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  // Keep AdminLayout mounted when switching between /admin/* sub-routes so the sidebar never flickers.
  const routeKey = location.pathname.startsWith('/admin') ? '/admin' : location.pathname;

  return (
    <ErrorBoundary resetKey={location.pathname}>
      <PageTransition key={routeKey}>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />

            {/* Authenticated-only workspace routes */}
            <Route
              path="/materi"
              element={
                <RequireAuth>
                  <LearningPage />
                </RequireAuth>
              }
            />
            <Route
              path="/simulasi"
              element={
                <RequireAuth>
                  <SimulationPage />
                </RequireAuth>
              }
            />
            <Route
              path="/simulasi/skb/:sessionId"
              element={
                <RequireAuth>
                  <SkbExamPage />
                </RequireAuth>
              }
            />
            <Route
              path="/simulasi/skb/:sessionId/result"
              element={
                <RequireAuth>
                  <SkbResultPage />
                </RequireAuth>
              }
            />
            <Route
              path="/simulasi/skb/:sessionId/review"
              element={
                <RequireAuth>
                  <SkbReviewPage />
                </RequireAuth>
              }
            />
            <Route
              path="/briefing/:mode"
              element={
                <RequireAuth>
                  <BriefingPage />
                </RequireAuth>
              }
            />
            <Route
              path="/drill"
              element={
                <RequireAuth>
                  <PracticePage />
                </RequireAuth>
              }
            />
            <Route
              path="/exam/:sessionId"
              element={
                <RequireAuth>
                  <CatExamPage />
                </RequireAuth>
              }
            />
            <Route
              path="/exam/:sessionId/result"
              element={
                <RequireAuth>
                  <ResultPage />
                </RequireAuth>
              }
            />
            <Route
              path="/exam/:sessionId/review"
              element={
                <RequireAuth>
                  <ReviewPage />
                </RequireAuth>
              }
            />
            <Route
              path="/history"
              element={
                <RequireAuth>
                  <HistoryPage />
                </RequireAuth>
              }
            />

            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AdminLayout />
                </RequireAuth>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="questions" element={<AdminQuestionsPage />} />
              <Route path="import" element={<AdminImportPage />} />
              <Route path="rules" element={<AdminRulesPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </PageTransition>
    </ErrorBoundary>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ScrollToTop />
            <AuthProvider>
              <Navbar />
              <NetworkStatusBanner />
              <AnimatedRoutes />
            </AuthProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
