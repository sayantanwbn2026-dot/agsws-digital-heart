import { useEffect } from 'react'
import { CMS_UPDATE_EVENT, CMS_UPDATE_KEY } from '@/lib/cms-sync'
import { subscribeRealtime } from '@/lib/cms-realtime'
import { invalidateDedupe } from '@/lib/request-dedupe'

let lastSeenUpdate: string | null = null

/** Load now, and again whenever the CMS says this table has changed. */
export function useCMSRefresh(table: string, load: () => void) {
  useEffect(() => {
    load()
    // Another tab saved something. Every hook hears this, but only the first
    // may clear the cache, or each would trigger its own request.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CMS_UPDATE_KEY) return
      if (e.newValue !== lastSeenUpdate) {
        lastSeenUpdate = e.newValue
        invalidateDedupe('cms-')
      }
      load()
    }

    window.addEventListener(CMS_UPDATE_EVENT, load)
    window.addEventListener('agsws-preview-changed', load)
    window.addEventListener('storage', onStorage)
    const unsubscribe = subscribeRealtime(table, load)
    return () => {
      window.removeEventListener(CMS_UPDATE_EVENT, load)
      window.removeEventListener('agsws-preview-changed', load)
      window.removeEventListener('storage', onStorage)
      unsubscribe()
    }
  }, [table, load])
}
