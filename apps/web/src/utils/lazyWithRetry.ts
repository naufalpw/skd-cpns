import { lazy, type ComponentType } from 'react';

const RELOAD_GUARD_KEY = 'skd_chunk_reload_once';

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /failed to fetch dynamically imported module|importing a module script failed|loading chunk|loading css chunk|error loading dynamically imported module/i.test(
    msg,
  );
}

/**
 * Wraps React.lazy with 1x safe reload recovery when a stale deployment chunk
 * is requested after a new Vercel release.
 */
export function lazyWithRetry<T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      try {
        sessionStorage.removeItem(RELOAD_GUARD_KEY);
      } catch {
        // Ignore private browsing storage restrictions
      }
      return mod;
    } catch (err) {
      if (isChunkLoadError(err)) {
        let alreadyReloaded = false;
        try {
          alreadyReloaded = sessionStorage.getItem(RELOAD_GUARD_KEY) === window.location.pathname;
        } catch {
          alreadyReloaded = false;
        }
        if (!alreadyReloaded) {
          try {
            sessionStorage.setItem(RELOAD_GUARD_KEY, window.location.pathname);
          } catch {
            // Ignore storage errors
          }
          window.location.reload();
          return new Promise<{ default: T }>(() => {
            // Keep Suspense fallback visible while the browser reloads
          });
        }
      }
      throw err;
    }
  });
}

// Route chunk importers shared between React.lazy and hover/focus preloading
export const routeImporters = {
  learning: () =>
    import('../pages/LearningPage').then((m) => ({ default: m.LearningPage })),
  studyHub: () =>
    import('../pages/StudyHubPage').then((m) => ({ default: m.StudyHubPage })),
  simulation: () =>
    import('../pages/SimulationPage').then((m) => ({ default: m.SimulationPage })),
  skbExam: () =>
    import('../pages/SkbExamPage').then((m) => ({ default: m.SkbExamPage })),
  skbResult: () =>
    import('../pages/SkbResultPage').then((m) => ({ default: m.SkbResultPage })),
  skbReview: () =>
    import('../pages/SkbReviewPage').then((m) => ({ default: m.SkbReviewPage })),
  practice: () =>
    import('../pages/PracticePage').then((m) => ({ default: m.PracticePage })),
  auth: () => import('../pages/AuthPage').then((m) => ({ default: m.AuthPage })),
  briefing: () =>
    import('../pages/BriefingPage').then((m) => ({ default: m.BriefingPage })),
  drill: () =>
    import('../pages/DrillSetupPage').then((m) => ({ default: m.DrillSetupPage })),
  catExam: () => import('../pages/CatExamPage').then((m) => ({ default: m.CatExamPage })),
  result: () => import('../pages/ResultPage').then((m) => ({ default: m.ResultPage })),
  review: () => import('../pages/ReviewPage').then((m) => ({ default: m.ReviewPage })),
  history: () => import('../pages/HistoryPage').then((m) => ({ default: m.HistoryPage })),
  adminLayout: () =>
    import('../pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
  adminDashboard: () =>
    import('../pages/admin/AdminDashboardPage').then((m) => ({
      default: m.AdminDashboardPage,
    })),
  adminQuestions: () =>
    import('../pages/admin/AdminQuestionsPage').then((m) => ({
      default: m.AdminQuestionsPage,
    })),
  adminImport: () =>
    import('../pages/admin/AdminImportPage').then((m) => ({ default: m.AdminImportPage })),
  adminRules: () =>
    import('../pages/admin/AdminRulesPage').then((m) => ({ default: m.AdminRulesPage })),
  adminReports: () =>
    import('../pages/admin/AdminReportsPage').then((m) => ({
      default: m.AdminReportsPage,
    })),
} as const;

const prefetchedPaths = new Set<string>();

export function prefetchRoute(path: string): void {
  const base = path.split('?')[0] ?? path;
  if (prefetchedPaths.has(base)) return;

  let loader: (() => Promise<unknown>) | null = null;
  if (base.startsWith('/materi')) loader = routeImporters.learning;
  else if (base.startsWith('/simulasi')) loader = routeImporters.simulation;
  else if (base.startsWith('/briefing')) loader = routeImporters.briefing;
  else if (base.startsWith('/drill')) loader = routeImporters.practice;
  else if (base.startsWith('/history')) loader = routeImporters.history;
  else if (base.startsWith('/auth')) loader = routeImporters.auth;
  else if (base.startsWith('/admin')) {
    prefetchedPaths.add(base);
    void routeImporters.adminLayout().catch(() => undefined);
    void routeImporters.adminDashboard().catch(() => undefined);
    return;
  }

  if (loader) {
    prefetchedPaths.add(base);
    void loader().catch(() => {
      prefetchedPaths.delete(base);
    });
  }
}
