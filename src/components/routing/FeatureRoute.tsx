// FeatureRoute — keeps a programme's page registered but unreachable while the
// programme is switched off in Admin → GoldenAge Care On / Off.
//
// The route is never removed: the page, its form and its data all stay exactly
// as they are, so switching the flag back on restores it untouched. While the
// flag is off a visitor who types or bookmarks the URL is sent home instead.
//
// While the flag is still loading the route shows the same fallback every
// other lazy route shows, rather than the page: rendering first and redirecting
// after would flash a hidden programme's page on screen, which is exactly what
// switching it off is meant to prevent.
//
// In CMS preview mode the page always opens, so an admin can proof a hidden
// programme from the dashboard before switching it on.

import { Navigate } from 'react-router-dom'
import { isPreviewMode } from '@/lib/cms-preview'
import { useFeatureFlags, type FeatureFlags } from '@/hooks/useFeatureFlags'
import RouteFallback from '@/components/ui/RouteFallback'

interface FeatureRouteProps {
  /** The flag that decides whether this page is public. */
  flag: keyof FeatureFlags
  /** Where to send visitors while the programme is switched off. */
  redirectTo?: string
  children: React.ReactNode
}

const FeatureRoute = ({ flag, redirectTo = '/', children }: FeatureRouteProps) => {
  const { flags, loading } = useFeatureFlags()

  if (isPreviewMode()) return <>{children}</>
  if (loading) return <RouteFallback />
  if (!flags[flag]) return <Navigate to={redirectTo} replace />
  return <>{children}</>
}

export default FeatureRoute
