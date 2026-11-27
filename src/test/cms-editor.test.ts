import { describe, it, expect } from "vitest";
import { slugify } from "@/pages/admin/components/CMSContentEditor";

describe("slugify", () => {
  it("builds a URL-safe slug from a title", () => {
    expect(slugify("Our 2026 Impact Report!")).toBe("our-2026-impact-report");
  });

  it("collapses punctuation and repeated separators", () => {
    expect(slugify("  Medical  Aid — Kolkata??  ")).toBe("medical-aid-kolkata");
  });

  it("strips leading and trailing dashes", () => {
    expect(slugify("--hello--")).toBe("hello");
  });

  it("handles empty input", () => {
    expect(slugify("")).toBe("");
  });
});

/**
 * Mirrors the rule used when a title changes: the slug keeps following the
 * title until an editor types their own, which must then never be clobbered.
 */
function nextSlug(oldTitle: string, currentSlug: string, newTitle: string) {
  const prevAuto = slugify(oldTitle);
  return !currentSlug || currentSlug === prevAuto ? slugify(newTitle) : currentSlug;
}

describe("auto-slug from title", () => {
  it("fills an empty slug", () => {
    expect(nextSlug("", "", "New Story")).toBe("new-story");
  });

  it("keeps following the title while untouched", () => {
    expect(nextSlug("Old Story", "old-story", "New Story")).toBe("new-story");
  });

  it("never overwrites a hand-written slug", () => {
    expect(nextSlug("Old Story", "custom-url", "New Story")).toBe("custom-url");
  });
});
