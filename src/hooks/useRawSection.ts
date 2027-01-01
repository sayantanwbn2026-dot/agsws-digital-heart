import { useCallback, useState } from 'react'
import { isPreviewMode, previewFetchTable } from '@/lib/cms-preview'
import { fetchSections, readStored, SECTIONS_KEY, type SectionMap } from '@/lib/cms-rest'
import { useCMSRefresh } from './useCMSRefresh'

type Content = Record<string, unknown>

const asContent = (value: unknown): Content | undefined =>
  value && typeof value === 'object' ? (value as Content) : undefined

/**
 * One section's saved content, exactly as the CMS holds it. `loading` stays true
 * until the server has answered, even when a stored copy is already showing.
 * Pages should use useCMSSection, which adds defaults and programme switches.
 */
export function useRawSection(sectionKey: string): { content?: Content; loading: boolean } {
  const [content, setContent] = useState<Content | undefined>(() =>
    isPreviewMode() ? undefined : asContent(readStored<SectionMap>(SECTIONS_KEY)?.[sectionKey])
  )
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    const request: Promise<SectionMap | null> = isPreviewMode()
      ? previewFetchTable<{ section_key: string; content: unknown }>('cms_sections').then((rows) =>
          rows && Object.fromEntries(rows.map((r) => [r.section_key, r.content])))
      : fetchSections()
    request.then((sections) => {
      if (sections) setContent(asContent(sections[sectionKey]))
      setLoading(false)
    })
  }, [sectionKey])

  useCMSRefresh('cms_sections', load)
  return { content, loading }
}
