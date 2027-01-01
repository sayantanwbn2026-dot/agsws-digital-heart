import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { events as builtInEvents, eventTypeLabels, eventTypeColors, type AGSWSEvent } from "@/data/events";
import { useCMSList } from "@/hooks/useCMSList";
import { useVisibleContent } from "@/hooks/useFeatureFlags";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/ui/EmptyState";
import { sampleList } from "@/lib/sample-content";
import ModalPortal from "@/components/ui/ModalPortal";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Clock, X, ChevronLeft, ChevronRight, Calendar, Users, ArrowRight, Sparkles, Images } from "lucide-react";

const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const EventCard = ({ event, onClick, index, compact = false }: { event: AGSWSEvent; onClick: () => void; index: number; compact?: boolean }) => {
  const d = new Date(event.date);
  const spotsLeft = event.capacity - event.registered;
  const pct = event.capacity ? (event.registered / event.capacity) * 100 : 0;

  const typeGradients: Record<string, string> = {
    medical: "from-[var(--teal)] to-[var(--teal-dark)]",
    education: "from-[var(--purple)] to-[#4A48A0]",
    registration: "from-[var(--yellow)] to-[#D9A404]",
    awareness: "from-[var(--beige)] to-[#9A8A6E]",
    volunteer: "from-[var(--teal-dark)] to-[#0D1B1C]",
  };

  if (compact) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        whileHover={{ y: -3 }}
        data-spotlight
        className="group relative w-full text-left bg-white rounded-2xl border border-[var(--border-color)] shadow-[var(--shadow-card)] overflow-hidden p-4 flex items-center gap-4 hover:shadow-[var(--shadow-lg)] transition-shadow"
      >
        <div className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${typeGradients[event.type] || typeGradients.medical} flex flex-col items-center justify-center text-white`}>
          <span className="font-[800] text-[18px] leading-none">{d.getDate()}</span>
          <span className="text-white/75 text-[9px] font-[600] uppercase mt-0.5">{months[d.getMonth()]?.slice(0, 3)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-[700] text-[14px] text-[var(--dark)] leading-tight tracking-[-0.01em] line-clamp-1">{event.title}</h3>
          <p className="text-[11.5px] text-[var(--mid)] mt-1 flex items-center gap-1.5"><MapPin size={10} className="text-[var(--teal)]" />{event.venue || event.location}</p>
        </div>
        <span className="flex-shrink-0 text-[10px] font-[600] text-[var(--light)] bg-[var(--bg)] px-2.5 py-1 rounded-full uppercase tracking-[0.04em]">Completed</span>
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -5 }}
      data-spotlight
      className={`group relative bg-white rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] overflow-hidden transition-shadow duration-300 hover:shadow-[var(--shadow-lg)] ${event.isPast ? "opacity-60" : ""}`}
    >
      <div className={`h-1 bg-gradient-to-r ${typeGradients[event.type] || typeGradients.medical}`} />
      <div className="p-6">
        <div className="flex items-start gap-5">
          <div className={`flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br ${typeGradients[event.type] || typeGradients.medical} flex flex-col items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.1)]`}>
            <span className="text-white font-[800] text-[22px] leading-none">{d.getDate()}</span>
            <span className="text-white/70 text-[9px] font-[600] uppercase mt-0.5">{months[d.getMonth()]?.slice(0, 3)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-[600] px-2.5 py-1 rounded-full uppercase tracking-[0.04em] ${eventTypeColors[event.type] || 'bg-teal text-primary-foreground'}`}>
                {eventTypeLabels[event.type] || event.type}
              </span>
              {!event.isPast && event.registered > 0 && spotsLeft < 20 && (
                <span className="text-[10px] font-[600] px-2 py-0.5 rounded-full bg-red-50 text-red-600">{spotsLeft} spots left</span>
              )}
            </div>
            <h3 className="font-[700] text-[17px] text-[var(--dark)] mb-2 tracking-[-0.01em] line-clamp-1">{event.title}</h3>
            <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-4 text-[12px] text-[var(--mid)]">
              <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[var(--teal)]" />{event.venue || event.location}</span>
              <span className="flex items-center gap-1.5"><Clock size={12} className="text-[var(--teal)]" />{event.time}</span>
            </div>
          </div>
        </div>
        <p className="text-[13px] text-[var(--mid)] line-clamp-2 mt-4 leading-relaxed">{event.description}</p>
        {!event.isPast && event.registered === 0 && event.capacity > 0 && (
          <p className="mt-4 flex items-center gap-1.5 text-[12px] font-[500] text-[var(--mid)]"><Users size={12} className="text-[var(--teal)]" />{event.capacity} places</p>
        )}
        {!event.isPast && event.registered > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-[500] text-[var(--light)] mb-1.5">
              <span>{event.registered} registered</span>
              <span>{Math.round(pct)}% full</span>
            </div>
            <div className="h-1.5 bg-[var(--bg)] rounded-full overflow-hidden">
              <motion.div className={`h-full rounded-full bg-gradient-to-r ${typeGradients[event.type] || typeGradients.medical}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }} />
            </div>
          </div>
        )}
        <div className="flex items-center gap-3 mt-5">
          {!event.isPast ? (
            <Link to={`/events/register?event=${encodeURIComponent(event.id)}`} className="flex items-center gap-1.5 text-[13px] font-[700] text-white bg-gradient-to-r from-[var(--teal)] to-[var(--teal-dark)] px-5 py-2.5 rounded-full hover:shadow-[0_8px_20px_rgba(31,154,168,0.25)] transition-shadow">Register Free <ArrowRight size={14} /></Link>
          ) : (
            <span className="text-[12px] font-[600] text-[var(--light)] bg-[var(--bg)] px-4 py-2 rounded-full">Completed</span>
          )}
          <button onClick={onClick} className="text-[13px] font-[600] text-[var(--teal)] hover:underline transition-colors">Details</button>
        </div>
      </div>
    </motion.div>
  );
};

const MiniCalendar = ({ month, year, events: evts, onChangeMonth }: {
  month: number; year: number; events: AGSWSEvent[]; onChangeMonth: (d: number) => void;
}) => {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const eventDates = new Set(evts.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  }).map(e => new Date(e.date).getDate()));

  return (
    <div className="bg-white rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] p-6">
      <div className="flex items-center justify-between mb-5">
        <button aria-label="Previous month" onClick={() => onChangeMonth(-1)} className="w-8 h-8 rounded-lg hover:bg-[var(--bg)] flex items-center justify-center transition-colors"><ChevronLeft size={16} /></button>
        <span className="font-[700] text-[14px] text-[var(--dark)]">{months[month]} {year}</span>
        <button aria-label="Next month" onClick={() => onChangeMonth(1)} className="w-8 h-8 rounded-lg hover:bg-[var(--bg)] flex items-center justify-center transition-colors"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["S","M","T","W","T","F","S"].map((d, i) => (<span key={i} className="text-[10px] font-[600] text-[var(--light)] py-1.5 uppercase">{d}</span>))}
        {Array.from({ length: firstDay }).map((_, i) => <span key={`e-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          const hasEvent = eventDates.has(day);
          return (
            <span key={day} className={`relative inline-flex items-center justify-center w-9 h-9 text-[12px] rounded-xl transition-all duration-200 ${isToday ? "bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] text-white font-[700] shadow-sm" : "text-[var(--dark)]"}`}>
              {day}
              {hasEvent && !isToday && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--teal)]" />}
            </span>
          );
        })}
      </div>
      <div className="mt-6 pt-5 border-t border-[var(--border-color)]">
        <p className="text-[10px] font-[600] uppercase tracking-[0.08em] text-[var(--teal)] mb-3">Next Up</p>
        {evts.every(e => e.isPast) && <p className="text-[12px] text-[var(--mid)]">Nothing scheduled yet.</p>}
        {evts.filter(e => !e.isPast).slice(0, 2).map(e => (
          <div key={e.id} className="flex items-center gap-3 py-2">
            <div className="w-2 h-2 rounded-full bg-[var(--teal)] flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-[12px] font-[600] text-[var(--dark)] truncate">{e.title}</p>
              <p className="text-[11px] text-[var(--light)]">{new Date(e.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Events = () => {
  const fallbackEvents = useVisibleContent(builtInEvents);
  useSEO("Events & Campaigns", "Medical camps, school programmes, and community drives in Kolkata by AGSWS.");
  // Pull events ordered by event_date descending (newest first). Past vs upcoming
  // is then derived from the date locally so the same query feeds both sections.
  const { data: cmsEvents, loading: eventsLoading } = useCMSList<any>('cms_events', [], { orderBy: { column: 'event_date', ascending: false } });

  const events: AGSWSEvent[] = useMemo(() => {
    // While we're still fetching from the CMS, render nothing instead of
    // flashing the hard-coded fallback list. Once loading resolves, use
    // fallback ONLY if the CMS legitimately has no rows.
    if (eventsLoading) return [];
    if (cmsEvents.length === 0) return fallbackEvents;
    // Defensive de-duplication: if the same title + event_date appears twice,
    // keep the earliest-created copy. Prevents the UI from listing duplicate
    // cards if the data is ever re-imported.
    const seen = new Set<string>();
    const cleaned = cmsEvents
      .filter((e: any) => e.is_published !== false)
      .filter((e: any) => {
        const key = `${(e.title || '').trim().toLowerCase()}|${e.event_date || ''}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    return cleaned.map((e: any) => ({
      id: e.id,
      title: e.title,
      type: 'general' as const,
      date: e.event_date || e.created_at,
      time: e.event_date
        ? new Date(e.event_date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        : '',
      venue: e.location || '',
      location: e.location || '',
      description: e.description || '',
      capacity: e.capacity || 0,
      registered: 0,
      isPast: e.event_date ? new Date(e.event_date) < new Date() : false,
    }));
  }, [cmsEvents, eventsLoading, fallbackEvents]);

  // One tab for each kind of event there is.
  const types = useMemo(() => [...new Set(events.map((e) => e.type))], [events]);
  const [filter, setFilter] = useState<string>("all");
  const [selectedEvent, setSelectedEvent] = useState<AGSWSEvent | null>(null);
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());

  // Lock scroll while the dialog is open so the modal scrolls instead of the
  // page. We pause Lenis too — with smooth-scroll running, `overflow:hidden`
  // alone doesn't stop wheel/touch momentum behind the overlay.
  useEffect(() => {
    if (!selectedEvent) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.lenis?.stop();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedEvent(null); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      window.lenis?.start();
    };
  }, [selectedEvent]);

  // Sorting guarantees (frontend safety-net mirroring the backend rules):
  //   • Upcoming  → soonest first (date ASC)
  //   • Past      → most-recent first (date DESC)
  //   • Tie-break → title alphabetical, then id (so list never re-shuffles)
  const tieBreak = (a: AGSWSEvent, b: AGSWSEvent) =>
    (a.title || '').localeCompare(b.title || '') ||
    (a.id || '').localeCompare(b.id || '');

  const upcoming = useMemo(() => events
    .filter(e => !e.isPast && (filter === "all" || e.type === filter))
    .sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return diff !== 0 ? diff : tieBreak(a, b);
    }),
    [filter, events]);
  const past = useMemo(() => events
    .filter(e => e.isPast && (filter === "all" || e.type === filter))
    .sort((a, b) => {
      const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
      return diff !== 0 ? diff : tieBreak(a, b);
    }),
    [filter, events]);

  const changeMonth = (dir: number) => {
    let m = calMonth + dir;
    let y = calYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCalMonth(m);
    setCalYear(y);
  };

  return (
    <main id="main-content">
      <PageHero title="Events & Campaigns" label="Community" subtitle="Medical camps, school programmes, and community drives — happening near you in Kolkata." size="md" bgVariant="teal" />
      {upcoming.length + past.length > 0 && <div className="bg-white border-b border-[var(--border-color)]">
        <div className="max-w-[var(--container)] mx-auto px-[var(--container-px)] py-5 flex justify-center gap-8 sm:flex sm:flex-wrap sm:justify-center sm:gap-8">
          {[
            { icon: Calendar, value: upcoming.length.toString(), label: "Upcoming" },
            ...sampleList([{ icon: Users, value: "2,400+", label: "Attendees" }]),
            { icon: Sparkles, value: past.length.toString(), label: "Completed" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-3 sm:text-left">
              <div className="w-9 h-9 rounded-xl bg-[var(--teal-light)] flex items-center justify-center flex-shrink-0"><Icon size={16} className="text-[var(--teal)]" /></div>
              <div>
                <p className="text-[16px] font-[800] text-[var(--dark)] leading-none">{value}</p>
                <p className="text-[11px] text-[var(--light)] font-[500] mt-0.5 sm:mt-0">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>}
      {types.length > 1 && <div className="sticky top-[calc(var(--nav-h)+var(--bar-h,0px))] z-30 bg-white/80 backdrop-blur-lg border-b border-[var(--border-color)]">
        <div className="max-w-[var(--container)] mx-auto px-[var(--container-px)] py-3 flex gap-2 overflow-x-auto no-scrollbar [mask-image:linear-gradient(to_right,black_90%,transparent)] sm:[mask-image:none]">
          {["all", ...types].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-[12px] font-[600] whitespace-nowrap transition-all duration-200 ${filter === f ? "bg-[var(--teal)] text-white shadow-[0_4px_12px_rgba(31,154,168,0.25)]" : "bg-[var(--bg)] text-[var(--mid)] border border-[var(--border-color)] hover:border-[var(--teal)] hover:text-[var(--teal)]"}`}>
              {f === "all" ? "All Events" : eventTypeLabels[f]}
            </button>
          ))}
        </div>
      </div>}
      <section className="bg-[var(--bg)] py-12 lg:py-16">
        <div className="max-w-[var(--container)] mx-auto px-[var(--container-px)] grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-green-500" /></span>
              <h2 className="text-[11px] font-[600] text-[var(--teal)] uppercase tracking-[0.09em] before:hidden">Upcoming Events</h2>
            </div>
            <div className="space-y-4">
              {upcoming.map((evt, i) => (<EventCard key={evt.id} event={evt} onClick={() => setSelectedEvent(evt)} index={i} />))}
              {!eventsLoading && upcoming.length === 0 && (
                <EmptyState icon={Calendar} title="No upcoming events" text="New events are announced here and in our updates."><Link to="/updates" className="rounded-full border border-[var(--border-color)] bg-white px-6 py-2.5 text-[13px] font-[600] text-[var(--dark)]">Get updates</Link></EmptyState>
              )}
            </div>
            {past.length > 0 && (
              <div className="mt-14">
                <div className="flex items-end justify-between mb-5">
                  <div>
                    <p className="text-[10px] font-[700] uppercase tracking-[0.12em] text-[var(--light)] mb-1">Archive</p>
                    <h2 className="text-[18px] font-[800] text-[var(--dark)] tracking-[-0.01em] before:hidden">Past Events</h2>
                  </div>
                  <span className="text-[11px] text-[var(--light)] font-[500]">{past.length} completed</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {past.map((evt, i) => (
                    <EventCard key={evt.id} event={evt} onClick={() => setSelectedEvent(evt)} index={i} compact />
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-[120px] space-y-6">
              <MiniCalendar month={calMonth} year={calYear} events={events} onChangeMonth={changeMonth} />
            </div>
          </div>
        </div>
      </section>

      <ModalPortal>
      <AnimatePresence>
        {selectedEvent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9990] flex items-center justify-center bg-[#0D1B1C]/70 backdrop-blur-md p-4 sm:p-6" onClick={() => setSelectedEvent(null)}>
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ type: "spring", damping: 28, stiffness: 250 }}
              role="dialog"
              aria-modal="true"
              aria-label={selectedEvent.title}
              className="bg-white rounded-[14px] w-full max-w-3xl max-h-[88vh] overflow-y-auto overscroll-contain shadow-[0_32px_80px_rgba(0,0,0,0.3)]"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8 sm:p-10">
                <div className="flex items-start justify-between gap-4 mb-7">
                  <div className="flex-1 min-w-0">
                    <span className={`text-[10px] font-[700] uppercase tracking-[0.12em] inline-block px-2.5 py-1 rounded-full mb-3 ${selectedEvent.isPast ? 'bg-[var(--bg)] text-[var(--light)]' : 'bg-[var(--teal-light)] text-[var(--teal)]'}`}>
                      {selectedEvent.isPast ? 'Past Event' : 'Upcoming Event'}
                    </span>
                    <h2 className="text-[24px] sm:text-[28px] font-[800] text-[var(--dark)] tracking-[-0.02em] leading-[1.15]">{selectedEvent.title}</h2>
                  </div>
                  <button type="button" aria-label="Close" autoFocus onClick={() => setSelectedEvent(null)} className="w-10 h-10 rounded-full bg-[var(--bg)] hover:bg-[var(--border-color)] flex items-center justify-center transition-colors flex-shrink-0"><X size={16} /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
                  <div className="bg-[var(--bg)] rounded-2xl p-4">
                    <p className="text-[10px] font-[700] uppercase tracking-[0.1em] text-[var(--light)] mb-1.5 flex items-center gap-1.5"><Clock size={11} className="text-[var(--teal)]" /> When</p>
                    <p className="text-[13px] font-[600] text-[var(--dark)] leading-snug">{new Date(selectedEvent.date).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</p>
                    <p className="text-[12px] text-[var(--mid)] mt-0.5">{selectedEvent.time}</p>
                  </div>
                  <div className="bg-[var(--bg)] rounded-2xl p-4">
                    <p className="text-[10px] font-[700] uppercase tracking-[0.1em] text-[var(--light)] mb-1.5 flex items-center gap-1.5"><MapPin size={11} className="text-[var(--teal)]" /> Where</p>
                    <p className="text-[13px] font-[600] text-[var(--dark)] leading-snug">{selectedEvent.venue || selectedEvent.location}</p>
                    {selectedEvent.venue && selectedEvent.location && selectedEvent.venue !== selectedEvent.location && (
                      <p className="text-[12px] text-[var(--mid)] mt-0.5">{selectedEvent.location}</p>
                    )}
                  </div>
                  {selectedEvent.capacity > 0 && <div className="bg-[var(--bg)] rounded-2xl p-4">
                    <p className="text-[10px] font-[700] uppercase tracking-[0.1em] text-[var(--light)] mb-1.5 flex items-center gap-1.5"><Users size={11} className="text-[var(--teal)]" /> Places</p>
                    <p className="text-[13px] font-[600] text-[var(--dark)] leading-snug">{selectedEvent.capacity}</p>
                  </div>}
                </div>
                <p className="text-[14.5px] text-[var(--mid)] leading-[1.75] mb-8 whitespace-pre-line">{selectedEvent.description}</p>
                {selectedEvent.isPast ? (
                  <Link
                    to={`/gallery?album=${encodeURIComponent(selectedEvent.id)}`}
                    onClick={() => setSelectedEvent(null)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[var(--teal)] to-[var(--teal-dark)] text-white font-[700] text-[14px] h-[52px] rounded-full hover:shadow-[0_8px_24px_rgba(31,154,168,0.3)] transition-shadow"
                  >
                    <Images size={16} /> Open Event Album
                  </Link>
                ) : (
                  <Link
                    to={`/events/register?event=${encodeURIComponent(selectedEvent.id)}`}
                    onClick={() => setSelectedEvent(null)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[var(--teal)] to-[var(--teal-dark)] text-white font-[700] text-[14px] h-[52px] rounded-full hover:shadow-[0_8px_24px_rgba(31,154,168,0.3)] transition-shadow"
                  >
                    Register for This Event <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </ModalPortal>
    </main>
  );
};

export default Events;
