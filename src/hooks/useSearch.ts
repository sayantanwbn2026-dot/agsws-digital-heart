import { useMemo } from "react";
import { stories as allStories } from "@/data/stories";
import { faqs as allFaqs } from "@/data/faqs";
import { events as allEvents } from "@/data/events";
import { resources as allResources } from "@/data/resources";
import { hideGoldenAge } from "@/lib/goldenage";
import { useGoldenAgeEnabled } from "./useFeatureFlags";

export interface SearchResults {
  stories: typeof allStories;
  faqs: typeof allFaqs;
  events: typeof allEvents;
  resources: typeof allResources;
  total: number;
}

export function useSearch(query: string): SearchResults {
  const goldenAge = useGoldenAgeEnabled();
  return useMemo(() => {
    const visible = <T,>(items: T): T => (goldenAge ? items : hideGoldenAge(items));
    const stories = visible(allStories);
    const faqs = visible(allFaqs);
    const events = visible(allEvents);
    const resources = visible(allResources);
    const q = query.toLowerCase().trim();
    if (!q) return { stories: [], faqs: [], events: [], resources: [], total: 0 };

    const matchedStories = stories.filter(s =>
      s.title.toLowerCase().includes(q) || s.excerpt.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
    const matchedFaqs = faqs.filter(f =>
      f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
    const matchedEvents = events.filter(e =>
      e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
    const matchedResources = resources.filter(r =>
      r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );

    return {
      stories: matchedStories,
      faqs: matchedFaqs,
      events: matchedEvents,
      resources: matchedResources,
      total: matchedStories.length + matchedFaqs.length + matchedEvents.length + matchedResources.length,
    };
  }, [query, goldenAge]);
}
