import { useMemo, useRef } from 'react'
import { hideGoldenAge } from '@/lib/goldenage'
import { useGoldenAgeEnabled } from './useFeatureFlags'
import { useRawSection } from './useRawSection'

/** GoldenAge Care's own page: only reachable while the programme is on, or in preview. */
const EXEMPT = new Set(['register_parent'])

export function useCMSSection<T>(sectionKey: string, fallback: T): { data: T; loading: boolean } {
  const defaults = useRef(fallback).current
  const { content, loading } = useRawSection(sectionKey)
  const goldenAge = useGoldenAgeEnabled()

  const data = useMemo(() => {
    // Saved content goes over the defaults, so missing keys keep theirs.
    const merged = content ? ({ ...(defaults as object), ...content } as T) : defaults
    return goldenAge || EXEMPT.has(sectionKey) ? merged : hideGoldenAge(merged)
  }, [content, defaults, goldenAge, sectionKey])

  return { data, loading }
}
