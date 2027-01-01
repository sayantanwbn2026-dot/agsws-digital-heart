import { useMemo, useRef } from 'react'
import { useCMSList } from './useCMSList'

const ONE_ROW = { limit: 1 }

/** The single row of a one-row table such as `cms_site_settings`. */
export function useCMSData<T>(table: string, fallback: T) {
  const defaults = useRef(fallback).current
  const { data: rows, loading, refetch } = useCMSList<T>(table, [], ONE_ROW)
  const data = useMemo(() => rows[0] ?? defaults, [rows, defaults])
  return { data, loading, refetch }
}
