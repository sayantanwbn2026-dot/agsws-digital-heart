import { SITE_URL } from "./site";

interface CalendarEvent { id: string; title: string; date: string; description?: string; location?: string }

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const text = (s = "") => s.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** An .ics file for one event. No end time is stored, so two hours are reserved. */
export function buildIcs(event: CalendarEvent, now = new Date()): string {
  const start = new Date(event.date);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AGSWS//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@agsws`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + 2 * 3_600_000))}`,
    `SUMMARY:${text(event.title)}`,
    `DESCRIPTION:${text(event.description)}`,
    `LOCATION:${text(event.location)}`,
    `URL:${SITE_URL}/events`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(event: CalendarEvent) {
  const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "event.ics" });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
