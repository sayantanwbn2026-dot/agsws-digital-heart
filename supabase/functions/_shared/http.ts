// Helpers shared by the public edge functions.

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

/** Logs the real error for staff and answers with a message that reveals nothing. */
export function serverError(where: string, err: unknown) {
  console.error(`[${where}]`, err)
  return json({ error: 'Something went wrong. Please try again in a moment.' }, 500)
}

/** One line of visitor input: trimmed, no control characters, at most `max` long. */
export const line = (value: unknown, max: number): string =>
  String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max)

/** Longer visitor input. Line breaks are kept. */
export const multiline = (value: unknown, max: number): string =>
  String(value ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, max)

export const isEmail = (value: string): boolean =>
  value.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(value)

export const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)

const hits = new Map<string, number[]>()

/**
 * True when this visitor has made more than `limit` calls in `windowMs`. Counted
 * per running instance, so it slows a script down but is not an exact quota.
 */
export function tooMany(req: Request, scope: string, limit: number, windowMs: number): boolean {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const key = `${scope}:${ip}`
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > limit
}

/** Compares two secrets without revealing, through timing, where they differ. */
export async function sameSecret(a: string, b: string): Promise<boolean> {
  const digest = async (s: string) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
  const [x, y] = await Promise.all([digest(a), digest(b)])
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0
}
