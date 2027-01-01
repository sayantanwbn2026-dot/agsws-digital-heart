// Public CMS reads, without the Supabase client.
//
// Every page only ever *reads* published rows, which is a plain GET. Doing that
// with fetch keeps the ~55 KB (gzip) client out of the first download; it is
// loaded later, for realtime updates and form submissions.
//
// Two more things happen here:
//  • All page sections (`cms_sections`) come from one shared request. Each
//    section used to fetch its own row, so the home page alone made ten.
//  • The last good answer is kept in localStorage. A returning visitor sees the
//    real content at once instead of the built-in defaults, while a fresh copy
//    loads behind it.

import { dedupeRequest } from './request-dedupe'

const URL_BASE = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const TTL_MS = 5000
const STORE_PREFIX = 'agsws_cms_v1:'
/** Long lists (galleries, blogs) aren't worth a slice of localStorage. */
const MAX_STORED_CHARS = 120_000

export interface ListQuery {
  filter?: { column: string; value: unknown }
  orderBy?: { column: string; ascending?: boolean; nullsFirst?: boolean }
  limit?: number
}

const memory = new Map<string, unknown>()

/** The last successful answer for a request, or undefined if there is none. */
export function readStored<T>(key: string): T | undefined {
  if (memory.has(key)) return memory.get(key) as T
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key)
    if (!raw) return undefined
    const value = JSON.parse(raw) as T
    memory.set(key, value)
    return value
  } catch {
    return undefined
  }
}

function store(key: string, value: unknown) {
  memory.set(key, value)
  try {
    const raw = JSON.stringify(value)
    if (raw.length <= MAX_STORED_CHARS) localStorage.setItem(STORE_PREFIX + key, raw)
    else localStorage.removeItem(STORE_PREFIX + key)
  } catch {
    /* storage full or blocked: the in-memory copy still serves this visit */
  }
}

export function tablePath(table: string, q: ListQuery = {}): string {
  const params = new URLSearchParams({ select: '*' })
  if (q.filter) params.set(q.filter.column, `eq.${q.filter.value}`)
  if (q.orderBy) {
    const { column, ascending = true, nullsFirst = false } = q.orderBy
    params.set('order', `${column}.${ascending ? 'asc' : 'desc'}.${nullsFirst ? 'nullsfirst' : 'nullslast'}`)
  }
  if (q.limit) params.set('limit', String(q.limit))
  return `${table}?${params}`
}

/** Fetch rows. Resolves to null on any failure, so callers keep what they have. */
async function getRows<T>(path: string): Promise<T[] | null> {
  try {
    const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
    })
    if (!res.ok) return null
    const rows = await res.json()
    return Array.isArray(rows) ? rows : null
  } catch {
    return null
  }
}

export function fetchTable<T>(table: string, q?: ListQuery): Promise<T[] | null> {
  const path = tablePath(table, q)
  return dedupeRequest(`cms-rest:${path}`, async () => {
    const rows = await getRows<T>(path)
    if (rows) store(path, rows)
    return rows
  }, { ttlMs: TTL_MS })
}

export type SectionMap = Record<string, unknown>
export const SECTIONS_KEY = 'sections'

/** Every row of `cms_sections`, keyed by section. */
export function fetchSections(): Promise<SectionMap | null> {
  return dedupeRequest('cms-rest:sections', async () => {
    const rows = await getRows<{ section_key: string; content: unknown }>('cms_sections?select=section_key,content')
    if (!rows) return null
    const map: SectionMap = {}
    rows.forEach((r) => { map[r.section_key] = r.content })
    store(SECTIONS_KEY, map)
    return map
  }, { ttlMs: TTL_MS })
}
