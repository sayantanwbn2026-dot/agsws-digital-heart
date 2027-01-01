import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle, User, Heart, Shield, Phone, AlertCircle, Loader2 } from "lucide-react";
import { telHref, useSiteContact } from "@/hooks/useSiteContact";
import { dedupedJsonFetch } from "@/lib/request-dedupe";

const stepIcons = [CheckCircle, User, Heart, Shield];

const TrackRegistration = () => {
  useSEO("Track Registration", "Track your parent's AGSWS registration status.", { noindex: true });
  const { phone, email } = useSiteContact();
  const [params, setParams] = useSearchParams();
  const initialId = (params.get("id") || localStorage.getItem("agsws_last_reg_ref") || "").toUpperCase();
  const [regId, setRegId] = useState(initialId);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const lookupInFlight = useRef<string | null>(null);

  const handleSearch = async (overrideId?: string) => {
    const id = (overrideId ?? regId).trim().toUpperCase();
    if (lookupInFlight.current === id) return; // prevent duplicate submissions
    if (!id) { setError("Please enter your Registration ID."); setSearched(true); return; }
    lookupInFlight.current = id;
    setLoading(true);
    setError("");
    setResult(null);
    setSearched(true);
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/data-api?action=track-registration&id=${encodeURIComponent(id)}`;
      const data = await dedupedJsonFetch<any>(`track-registration:${id}`, url, {
        headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      }, { ttlMs: 12000 });
      if (data.error) {
        setError("Registration ID not found. Please check the ID in your confirmation email.");
      } else {
        setResult(data);
        // Cache last successful lookup so the user doesn't have to retype it.
        localStorage.setItem("agsws_last_reg_ref", id);
        if (params.get("id") !== id) {
          setParams({ id }, { replace: true });
        }
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      lookupInFlight.current = null;
      setLoading(false);
    }
  };

  // Auto-trigger lookup when arriving with a deep-link or cached ref.
  useEffect(() => {
    if (initialId) {
      handleSearch(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statusColor = result?.status === "Active" ? "bg-green-500" : result?.status === "Emergency" ? "bg-red-500" : "bg-yellow";

  return (
    <main id="main-content">
      <section className="h-[300px] pt-[var(--nav-h)] bg-gradient-to-br from-teal-dark via-teal to-teal flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[#0D1B1C]/30" />
        <div className="relative z-10 text-center">
          <h1 className="heading-1 text-primary-foreground">Track Your Parent's Registration</h1>
          <p className="text-sm text-primary-foreground/60 mt-3">Enter your Registration ID to see the live status</p>
        </div>
      </section>

      <section className="bg-background py-16">
        <div className="max-w-[480px] mx-auto px-6">
          <label htmlFor="track-reg-id" className="text-[11px] font-[600] uppercase tracking-[0.12em] text-[var(--mid)] mb-2 block">
            Registration ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="track-reg-id"
              value={regId}
              onChange={(e) => setRegId(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="From your confirmation email"
              autoComplete="off"
              className="no-float flex-1 h-[52px] px-4 text-[15px] font-[600] uppercase placeholder:normal-case placeholder:font-[400] tracking-wide bg-white border-[1.5px] border-[var(--border-color)] rounded-[10px] shadow-[inset_0_1px_0_rgba(0,0,0,0.02)] focus:border-[var(--teal)] focus:shadow-[0_0_0_4px_rgba(31,154,168,0.10)] outline-none transition-all"
            />
            <button onClick={() => handleSearch()} disabled={loading} className="h-[52px] px-6 bg-[var(--teal)] text-white font-[600] rounded-[10px] flex items-center justify-center gap-2 hover:bg-[var(--teal-dark)] transition-colors disabled:opacity-60">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />} {loading ? "Tracking…" : "Track"}
            </button>
          </div>
          <p className="text-[12px] text-[var(--mid)] mt-2">The Registration ID is in your confirmation email.</p>
        </div>

        <AnimatePresence mode="wait">
          {searched && error && (
            <motion.div key="error" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-[560px] mx-auto mt-8 px-6">
              <div className="bg-yellow-light border border-yellow/30 rounded-xl p-6 flex gap-3">
                <AlertCircle size={20} className="text-yellow flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-text-dark text-sm">Registration not found</p>
                  <p className="text-sm text-text-mid mt-1">Please check the ID in your confirmation email or contact us at {phone || email}.</p>
                </div>
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-[560px] mx-auto mt-8 px-6">
              <div className="global-card">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="heading-3 text-teal">Registration for {result.parentName}</h2>
                  <span className={`text-xs font-semibold text-primary-foreground px-3 py-1 rounded-full ${statusColor}`}>{result.status}</span>
                </div>
                <p className="label-text text-teal mb-6">{regId.toUpperCase()}</p>

                <div className="space-y-0">
                  {result.steps.map((step: any, i: number) => {
                    const Icon = stepIcons[i % stepIcons.length];
                    return (
                      <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.2 }} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step.completed ? "bg-teal text-primary-foreground" : "bg-border text-text-light"}`}>
                            <Icon size={18} />
                          </div>
                          {i < result.steps.length - 1 && <div className={`w-0.5 h-12 ${step.completed ? "bg-teal/30" : "bg-border"} border-dashed`} />}
                        </div>
                        <div className="pb-8">
                          <p className="font-semibold text-sm text-text-dark">{step.label}</p>
                          {step.date && <p className="text-xs text-teal font-medium">{step.date}</p>}
                          <p className="text-xs text-text-mid mt-1">{step.desc}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {phone && (
                  <a href={telHref(phone)} className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-teal-light p-4 font-bold text-teal">
                    <Phone size={16} /> Call AGSWS: {phone}
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
};

export default TrackRegistration;
