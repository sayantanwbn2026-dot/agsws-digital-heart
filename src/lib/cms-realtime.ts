// Shared Supabase Realtime subscription manager for CMS tables.
//
// React hooks call subscribeRealtime() to register a refetch callback against a
// Postgres table. All subscribers for a table share ONE channel, torn down when
// the last of them leaves.
//
// The client (and its WebSocket) is loaded only once the page has settled: live
// updates are a nicety and must not compete with the first paint. Someone who
// leaves within those few seconds never opens a connection at all.

import type { RealtimeChannel } from '@supabase/supabase-js'
import { invalidateDedupe } from './request-dedupe'

type Listener = () => void

const START_DELAY_MS = 6000

const listeners = new Map<string, Set<Listener>>()
const channels = new Map<string, RealtimeChannel>()
let client: typeof import('@/integrations/supabase/client').supabase | null = null
let starting = false

function open(table: string) {
  if (!client || channels.has(table)) return
  const channel = client
    .channel(`cms-rt-${table}`)
    .on('postgres_changes' as any, { event: '*', schema: 'public', table }, () => {
      // Once per change, so the listeners below share a single refetch.
      invalidateDedupe('cms-')
      listeners.get(table)?.forEach((fn) => {
        try { fn() } catch { /* ignore */ }
      })
    })
    .subscribe()
  channels.set(table, channel)
}

function start() {
  if (starting) return
  starting = true
  window.setTimeout(() => {
    import('@/integrations/supabase/client')
      .then(({ supabase }) => {
        client = supabase
        listeners.forEach((_, table) => open(table))
      })
      .catch(() => { starting = false })
  }, START_DELAY_MS)
}

export function subscribeRealtime(table: string, listener: Listener): () => void {
  let set = listeners.get(table)
  if (!set) listeners.set(table, (set = new Set()))
  set.add(listener)
  if (client) open(table)
  else start()

  return () => {
    const current = listeners.get(table)
    if (!current) return
    current.delete(listener)
    if (current.size > 0) return
    listeners.delete(table)
    const channel = channels.get(table)
    if (channel) {
      channels.delete(table)
      try { client?.removeChannel(channel) } catch { /* ignore */ }
    }
  }
}
