/** Paragraphs of a post typed in the CMS: a blank line, or else a new line, starts one. */
export function paragraphs(text?: string | null): string[] {
  const clean = (text ?? "").replace(/\r/g, "").trim();
  if (!clean) return [];
  return clean.split(/\n\s*\n/.test(clean) ? /\n\s*\n/ : /\n/).map((p) => p.trim()).filter(Boolean);
}

/** "3 min read", at 200 words a minute. */
export function readTime(text?: string | null): string {
  const words = (text ?? "").trim().split(/\s+/).filter(Boolean).length;
  return words ? `${Math.max(1, Math.round(words / 200))} min read` : "";
}
