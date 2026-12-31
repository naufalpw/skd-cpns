import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SkeletonBlock } from '../ui/MotionPrimitives';

interface RequireAuthProps {
  children: ReactNode;
}

/**
 * Protects authenticated app routes from unauthenticated visitors.
 * Renders a lightweight skeleton while auth state resolves, and redirects
 * guests to /auth?next=<intended>&reason=auth_required before lazy route
 * chunks (question banks / study modules) are even loaded.
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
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

  if (!user) {
    const intended = `${location.pathname}${location.search}`;
    const target = `/auth?next=${encodeURIComponent(intended)}&reason=auth_required`;
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
