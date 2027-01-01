import { useSearchParams, Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, Check, ArrowLeft, Share2, Download } from "lucide-react";
import { events as builtInEvents, type AGSWSEvent } from "@/data/events";
import { useCMSList } from "@/hooks/useCMSList";
import { useVisibleContent } from "@/hooks/useFeatureFlags";
import { PremiumInput, PremiumSelect, PremiumCard, PremiumButton } from "@/components/ui/PremiumFormElements";
import { useMemo, useState } from "react";
import FadeInUp from "@/components/ui/FadeInUp";
import toast from "react-hot-toast";
import { eventSeatsTaken, submitApplication } from "@/lib/public-submit";
import { downloadIcs } from "@/lib/calendar";
import { isValidEmail, normalizeEmail, isValidIndianPhone } from "@/lib/validation";

const EventRegistration = () => {
  const fallbackEvents = useVisibleContent(builtInEvents);
  const [params] = useSearchParams();
  const eventId = params.get("event") || "";
  const { data: cmsEvents, loading: eventsLoading } = useCMSList<any>("cms_events", [], { orderBy: { column: "event_date", ascending: false } });

  const event: AGSWSEvent | undefined = useMemo(() => {
    // Try CMS by id first
    const cms = cmsEvents.find((e: any) => e.id === eventId);
    if (cms) {
      return {
        id: cms.id,
        title: cms.title,
        type: "general",
        date: cms.event_date || cms.created_at,
        time: cms.event_date ? new Date(cms.event_date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "",
        venue: cms.location || "",
        location: cms.location || "",
        description: cms.description || "",
        capacity: cms.capacity || 0,
        registered: 0,
        isPast: cms.event_date ? new Date(cms.event_date) < new Date() : false,
      };
    }
    // Fallback: match by id OR by slugified title for legacy links
    return fallbackEvents.find(e => e.id === eventId || e.title.toLowerCase().replace(/\s+/g, "-") === eventId);
  }, [cmsEvents, eventId, fallbackEvents]);

  const [registered, setRegistered] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applicationRef, setApplicationRef] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", attendees: "1", source: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!event) return;
    if (submitting) return;

    // Client-side validation — surface specific errors instead of letting
    // an opaque DB rejection bubble up.
    const name = form.name.trim();
    const email = normalizeEmail(form.email);
    if (name.length < 2) { toast.error("Please enter your full name."); return; }
    if (!isValidEmail(email)) { toast.error("Please enter a valid email address."); return; }
    if (!isValidIndianPhone(form.phone)) { toast.error("Please enter a valid 10-digit phone number."); return; }

    setSubmitting(true);
    const requestedSeats = Number(form.attendees) || 1;

    try {
      // No capacity set means there is no limit. The server checks again.
      const taken = event.capacity ? await eventSeatsTaken(event.id).catch(() => 0) : 0;
      const full = event.capacity > 0 && requestedSeats > event.capacity - taken;
      const saved = await submitApplication({
        type: "event_registration",
        applicant_name: name,
        email,
        phone: form.phone.trim(),
        status: full ? "waitlisted" : "pending",
        form_data: {
          event_id: event.id,
          event_title: event.title,
          event_date: event.date,
          event_location: event.location,
          attendees: requestedSeats,
          source: form.source,
          waitlisted: full,
        },
      });
      setApplicationRef(saved.application_ref || null);
      setWaitlisted(saved.status ? saved.status === "waitlisted" : full);
      setRegistered(true);
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  useSEO("Event Registration", event ? `Register for ${event.title}` : "Register for AGSWS events.");

  const shareEvent = async () => {
    if (!event) return;
    const url = `${window.location.origin}/events/register?event=${encodeURIComponent(event.id)}`;
    if (navigator.share) {
      await navigator.share({ title: event.title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url).then(
      () => toast.success("Link copied"),
      () => toast.error("Could not copy the link."),
    );
  };

  if (registered && event) {
    return (
      <main id="main-content" className="min-h-screen flex items-center justify-center bg-[var(--bg)] pt-24">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }} className="text-center max-w-lg mx-auto px-6 py-16">
          <div className={`w-20 h-20 ${waitlisted ? "bg-gradient-to-br from-[var(--yellow)] to-[#D89F04]" : "bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)]"} rounded-full flex items-center justify-center mx-auto mb-6 shadow-[var(--shadow-lg)]`}>
            <Check size={40} className="text-white" />
          </div>
          <h1 className={`text-[28px] font-[800] mb-2 ${waitlisted ? "text-[#B8860B]" : "text-[var(--teal)]"}`}>
            {waitlisted ? "You're on the Waitlist" : "You're Registered!"}
          </h1>
          <p className="text-[16px] text-[var(--mid)] mb-6">
            {waitlisted
              ? `This event is full. We will contact you if a place opens for ${event.title}.`
              : `Your place is saved. See you at ${event.title}.`}
          </p>
          {applicationRef && (
            <p className="text-[11px] text-[var(--light)] uppercase tracking-[0.12em] mb-4">
              Reference: <span className="font-mono text-[var(--dark)]">{applicationRef}</span>
            </p>
          )}
          <PremiumCard className="text-left !p-6 mb-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3"><Calendar size={16} className="text-[var(--teal)]" /><span className="text-[14px] text-[var(--dark)]">{new Date(event.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
              {event.time && <div className="flex items-center gap-3"><Clock size={16} className="text-[var(--teal)]" /><span className="text-[14px] text-[var(--dark)]">{event.time}</span></div>}
              {event.location && <div className="flex items-center gap-3"><MapPin size={16} className="text-[var(--teal)]" /><span className="text-[14px] text-[var(--dark)]">{event.location}</span></div>}
            </div>
          </PremiumCard>
          <div className="flex gap-3 justify-center">
            <PremiumButton variant="secondary" icon={<Download size={14} />} onClick={() => downloadIcs(event)}>Add to Calendar</PremiumButton>
            <PremiumButton variant="secondary" icon={<Share2 size={14} />} onClick={shareEvent}>Share Event</PremiumButton>
          </div>
          <Link to="/events" className="text-[var(--teal)] text-[14px] font-[600] mt-6 inline-block hover:underline">← Back to Events</Link>
        </motion.div>
      </main>
    );
  }

  // While the CMS list loads, an unknown id is not yet "not found".
  if (!event && eventsLoading) return <main id="main-content" className="min-h-screen bg-[var(--bg)]" aria-busy="true" />;

  if (!event || event.isPast) {
    return (
      <main id="main-content" className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center px-6">
          <h1 className="text-[24px] font-[700] text-[var(--dark)] mb-4">{event ? "Registration is closed" : "Event not found"}</h1>
          {event && <p className="mb-5 text-[14px] text-[var(--mid)]">{event.title} has already taken place.</p>}
          <Link to="/events" className="text-[var(--teal)] font-[600] hover:underline">← See all events</Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="bg-[var(--bg)] min-h-screen">
      <div className="max-w-[900px] mx-auto px-6 py-16 lg:py-24">
        <Link to="/events" className="inline-flex items-center gap-2 text-[var(--teal)] text-[13px] font-[600] mb-8 hover:underline">
          <ArrowLeft size={14} /> Back to Events
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
          <FadeInUp>
            <PremiumCard>
              <p className="text-[11px] font-[600] uppercase tracking-[0.12em] text-[var(--teal)] mb-2">Register for event</p>
              <h1 className="text-[24px] font-[800] text-[var(--dark)] mb-8">{event.title}</h1>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <PremiumInput label="Full Name" required placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  <PremiumInput label="Email" required type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <PremiumInput label="Phone" required type="tel" autoComplete="tel" maxLength={20} placeholder="10-digit mobile number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  <PremiumSelect label="Attendees" required value={form.attendees} onChange={e => setForm({ ...form, attendees: e.target.value })}>
                    <option value="1">1 Person</option>
                    <option value="2">2 People</option>
                    <option value="3">3 People</option>
                    <option value="4">4 People</option>
                  </PremiumSelect>
                </div>
                <PremiumSelect label="How did you hear about us?" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                  <option value="">Select</option>
                  <option>Social Media</option>
                  <option>Friend / Family</option>
                  <option>AGSWS Website</option>
                  <option>WhatsApp</option>
                  <option>Other</option>
                </PremiumSelect>
                <PremiumButton type="submit" className="w-full" disabled={submitting}>{submitting ? "Registering…" : "Register Now →"}</PremiumButton>
              </form>
            </PremiumCard>
          </FadeInUp>

          <FadeInUp delay={0.1}>
            <div className="lg:sticky lg:top-24 space-y-5">
              <PremiumCard className="!p-6">
                <h2 className="text-[14px] font-[700] text-[var(--dark)] mb-4 before:hidden">Event Details</h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-3"><Calendar size={16} className="text-[var(--teal)]" /><span className="text-[13px] text-[var(--mid)]">{new Date(event.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span></div>
                  {event.time && <div className="flex items-center gap-3"><Clock size={16} className="text-[var(--teal)]" /><span className="text-[13px] text-[var(--mid)]">{event.time}</span></div>}
                  {event.location && <div className="flex items-center gap-3"><MapPin size={16} className="text-[var(--teal)]" /><span className="text-[13px] text-[var(--mid)]">{event.location}</span></div>}
                </div>
                {event.capacity > 0 && (
                  <p className="mt-5 pt-5 border-t border-[var(--border-color)] text-[13px] text-[var(--mid)]">{event.capacity} places. If they fill up, you can still join the waitlist.</p>
                )}
              </PremiumCard>
            </div>
          </FadeInUp>
        </div>
      </div>
    </main>
  );
};

export default EventRegistration;
