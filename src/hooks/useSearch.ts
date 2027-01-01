import { useMemo } from "react";
import { stories as sampleStories } from "@/data/stories";
import { faqs as builtInFaqs } from "@/data/faqs";
import { events as sampleEvents } from "@/data/events";
import { resources as sampleResources } from "@/data/resources";
import { useCMSList } from "./useCMSList";
import { useVisibleContent } from "./useFeatureFlags";

interface Story { slug: string; title: string; excerpt: string; category: string }
interface Faq { question: string; answer: string }
interface EventItem { id: string; title: string; description: string }
interface Resource { title: string; description: string; category: string }

export interface SearchResults {
  stories: Story[];
  faqs: Faq[];
  events: EventItem[];
  resources: Resource[];
  total: number;
}

const PUBLISHED = { filter: { column: "is_published", value: true } };
const has = (q: string, ...fields: (string | null | undefined)[]) =>
  fields.some((f) => f?.toLowerCase().includes(q));

/** Searches what the site currently shows: the CMS lists, or the built-in ones while those are empty. */
export function useSearch(query: string): SearchResults {
  const stories = useVisibleContent(useCMSList<Story>("cms_blog_posts", sampleStories, PUBLISHED).data);
  const faqs = useVisibleContent(useCMSList<Faq>("cms_faqs", builtInFaqs).data);
  const events = useVisibleContent(useCMSList<EventItem>("cms_events", sampleEvents, PUBLISHED).data);
  const resources = useVisibleContent(useCMSList<Resource>("cms_resources", sampleResources).data);

  return useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return { stories: [], faqs: [], events: [], resources: [], total: 0 };

    const found = {
      stories: stories.filter((s) => has(q, s.title, s.excerpt, s.category)),
      faqs: faqs.filter((f) => has(q, f.question, f.answer)),
      events: events.filter((e) => has(q, e.title, e.description)),
      resources: resources.filter((r) => has(q, r.title, r.description, r.category)),
    };
    return {
      ...found,
      total: found.stories.length + found.faqs.length + found.events.length + found.resources.length,
    };
  }, [query, stories, faqs, events, resources]);
}
