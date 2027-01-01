import { useCallback, useMemo, useRef, useState } from 'react'
import { isPreviewMode, previewFetchTable } from '@/lib/cms-preview'
import { fetchTable, readStored, tablePath, type ListQuery } from '@/lib/cms-rest'
import { hideGoldenAge } from '@/lib/goldenage'
import { stableStringify } from '@/lib/request-dedupe'
import { useCMSRefresh } from './useCMSRefresh'
import { useGoldenAgeEnabled } from './useFeatureFlags'

/** Preview returns whole tables, so the query is applied here instead. */
function applyQuery(rows: any[], { filter, orderBy, limit }: ListQuery): any[] {
  let result = rows
  if (filter) result = result.filter((r) => r[filter.column] === filter.value)
  if (orderBy) {
    const { column, ascending = true, nullsFirst = false } = orderBy
    result = [...result].sort((a, b) => {
      const av = a[column]; const bv = b[column]
      if (av == null && bv == null) return 0
      if (av == null) return nullsFirst ? -1 : 1
      if (bv == null) return nullsFirst ? 1 : -1
      if (av < bv) return ascending ? -1 : 1
      if (av > bv) return ascending ? 1 : -1
      return 0
    })
  }
  return limit ? result.slice(0, limit) : result
}

export function useCMSList<T>(table: string, fallback: T[], options?: ListQuery) {
  const optionsKey = stableStringify(options ?? {})
  const defaults = useRef(fallback).current

  const [rows, setRows] = useState<T[] | undefined>(() =>
    isPreviewMode() ? undefined : readStored<T[]>(tablePath(table, options))
  )
  const [loading, setLoading] = useState(!rows)

  const refetch = useCallback(() => {
    const query = JSON.parse(optionsKey) as ListQuery
    const request = isPreviewMode()
      ? previewFetchTable<T>(table).then((all) => all && (applyQuery(all, query) as T[]))
      : fetchTable<T>(table, query)
    request.then((next) => {
      if (next) setRows(next)
      setLoading(false)
    })
  }, [table, optionsKey])

  useCMSRefresh(table, refetch)

  const goldenAge = useGoldenAgeEnabled()
  const data = useMemo(() => {
    const list = rows?.length ? rows : defaults
    return goldenAge ? list : hideGoldenAge(list)
  }, [rows, defaults, goldenAge])

  return { data, loading, refetch }
}
