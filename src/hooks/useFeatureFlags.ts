// Feature flags — programme-level on/off switches owned by the CMS.
//
// These are NOT content. They decide whether a whole programme is offered to
// the public at all: its nav links, its cards, its entry in the donate
// overlay, and its route. Turning one off hides the programme without
// deleting a single row, so it can be switched back on later unchanged.
//
// The flags live in the `feature_flags` row of `cms_sections`, edited from
// Admin → GoldenAge Care On / Off. Every flag defaults to OFF here on purpose: if the
// row is missing, or the fetch fails, the site must not advertise a programme
// the CMS has not explicitly switched on.

import { useMemo } from 'react'
import { hideGoldenAge } from '@/lib/goldenage'
import { useRawSection } from './useRawSection'

export interface FeatureFlags {
  /** GoldenAge Care — elder-care enrolment for NRK families. */
  goldenage_enabled: boolean
}

const DEFAULT_FLAGS: FeatureFlags = {
  goldenage_enabled: false,
}

export function useFeatureFlags(): { flags: FeatureFlags; loading: boolean } {
  const { content, loading } = useRawSection('feature_flags')
  const saved = { ...DEFAULT_FLAGS, ...content }
  return {
    flags: { goldenage_enabled: saved.goldenage_enabled === true },
    loading,
  }
}

/** Convenience read for the one flag most surfaces care about. */
export function useGoldenAgeEnabled(): boolean {
  return useFeatureFlags().flags.goldenage_enabled
}

/** The route the GoldenAge Care programme lives at. */
export const GOLDENAGE_PATH = '/register-parent'

/** True when a CMS-authored link points at the GoldenAge Care programme. */
export function isGoldenAgePath(path?: string | null): boolean {
  return typeof path === 'string' && path.split('?')[0].replace(/\/+$/, '') === GOLDENAGE_PATH
}

/** Built-in fallback content, minus GoldenAge Care while that is switched off. */
export function useVisibleContent<T>(content: T): T {
  const enabled = useGoldenAgeEnabled()
  return useMemo(() => (enabled ? content : hideGoldenAge(content)), [content, enabled])
}
