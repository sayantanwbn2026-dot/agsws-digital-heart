/**
 * Sample content for the client prototype.
 *
 * The prototype (VITE_DEMO_MODE="true") is filled with invented figures, names,
 * partners and stories so every section can be reviewed. None of that may ever
 * reach a live site: a charity must not publish numbers or testimonials that
 * are not real. So every invented value goes through `sample()`, which returns
 * it only in the prototype. A live build gets `live` instead: an honest default,
 * or nothing, in which case the section stays hidden until the CMS has content.
 */
import { IS_DEMO } from "@/lib/demo-mode";

export function sample<T>(demo: T, live: T): T {
  return IS_DEMO ? demo : live;
}

/** Sample rows for a list: everything in the prototype, nothing when live. */
export function sampleList<T>(rows: T[]): T[] {
  return IS_DEMO ? rows : [];
}

// Contact details that shipped with the template. They may already be saved in
// the CMS, so they are recognised and hidden there too.
const PLACEHOLDER = /98765\s?432[01]\d|98765\s?00000|123 park street|AAATA1234Q|XXXX/i;

/** A saved contact detail, or "" when it is empty or still the template's. */
export function realValue(value?: string | null): string {
  const text = (value ?? "").trim();
  return !text || (!IS_DEMO && PLACEHOLDER.test(text)) ? "" : text;
}
