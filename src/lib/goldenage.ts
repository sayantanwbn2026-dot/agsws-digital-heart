// Keeps every mention of GoldenAge Care off the public site while the programme
// is switched off in the CMS.
//
// Links and cards are easy to hide by their path, but editors also name the
// programme in prose ("medical aid, education, or GoldenAge Care"). This cleans
// content on its way to the page. The CMS copy is never changed, so switching
// the programme back on brings every word back.

/** It is also written up under its earlier name, "Parent Registration". */
const NAME = /golden\s?age|parent registration/i
const ABOUT_PROGRAMME = /golden\s?age|parent registration|register-parent/i

/** Fields that say what an item *is*, as opposed to prose that may mention it. */
const IDENTITY = ['title', 'label', 'name', 'event', 'question', 'category', 'path', 'link', 'detailLink', 'detail_link', 'to', 'href']

/** True when an item (a card, FAQ, link or post) is itself about the programme. */
export function isAboutGoldenAge(item: unknown): boolean {
  if (typeof item === 'string') return ABOUT_PROGRAMME.test(item)
  if (!item || typeof item !== 'object') return false
  const fields = item as Record<string, unknown>
  return IDENTITY.some((key) => typeof fields[key] === 'string' && ABOUT_PROGRAMME.test(fields[key] as string))
}

const PROGRAMME = String.raw`(?:our\s+)?(?:parent registration|golden\s?age(?:\s+(?:elderly|elder|senior))?(?:\s+care)?)(?:\s+programme|\s+program)?`

/** Take the programme out of a list of causes; failing that, drop the sentence. */
export function stripGoldenAge(text: string): string {
  // Markup can't be cut up by sentence safely, so it is left alone.
  if (!NAME.test(text) || /<[a-z]/i.test(text)) return text

  const edited = text
    // "a, b, and GoldenAge Care" → "a and b"
    .replace(new RegExp(String.raw`,\s*([^,.;:!?]+?),?\s+(and|or|&)\s+${PROGRAMME}\b`, 'gi'), ' $2 $1')
    // "a and GoldenAge Care" → "a"
    .replace(new RegExp(String.raw`\s*,?\s+(?:and|or|&)\s+${PROGRAMME}\b`, 'gi'), '')
    // "a, GoldenAge Care, and b" → "a and b"
    .replace(new RegExp(String.raw`,\s*${PROGRAMME},\s*(and|or|&)\s`, 'gi'), ' $1 ')
    // "a, GoldenAge Care, b, and c" → "a, b, and c"
    .replace(new RegExp(String.raw`,\s*${PROGRAMME}(?=,)`, 'gi'), '')

  if (!NAME.test(edited)) return edited
  return edited
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !NAME.test(sentence))
    .join(' ')
}

/** A copy of CMS content with the programme's items dropped and prose cleaned. */
export function hideGoldenAge<T>(value: T): T {
  if (typeof value === 'string') return stripGoldenAge(value) as T
  if (Array.isArray(value)) {
    return value.filter((item) => !isAboutGoldenAge(item)).map((item) => hideGoldenAge(item)) as T
  }
  // Plain data only: defaults can carry icon components, which must stay as is.
  if (value && Object.getPrototypeOf(value) === Object.prototype && !('$$typeof' in (value as object))) {
    return Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, hideGoldenAge(v)])) as T
  }
  return value
}
