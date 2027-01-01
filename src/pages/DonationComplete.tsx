import { useSearchParams, Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, Download, GraduationCap, Heart, Info, Loader2, Printer, Share2, ShieldCheck, Stethoscope, TrendingUp, Users, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import CountUp from "react-countup";
import { IS_DEMO } from "@/lib/demo-mode";
import { useSiteContact } from "@/hooks/useSiteContact";
import FadeInUp from "@/components/ui/FadeInUp";

const gatewayConfig: Record<string, { icon: typeof Stethoscope; color: string; gradient: string; label: string }> = {
  medical: { icon: Stethoscope, color: "var(--teal)", gradient: "from-[var(--teal)] to-[var(--teal-dark)]", label: "Medical Aid" },
  education: { icon: GraduationCap, color: "var(--purple)", gradient: "from-[var(--purple)] to-[#4A48A0]", label: "Education Support" },
  goldenage: { icon: Heart, color: "#B6A388", gradient: "from-[#B6A388] to-[#8a7861]", label: "GoldenAge Care" },
};

type PaymentState = "demo" | "checking" | "confirmed" | "processing" | "failed" | "none";

interface TrackedDonation { amount?: number; gateway?: string; status?: string; error?: string }

// Stripe tells our server about the payment a few seconds after the donor returns.
const LOOKUP_DELAYS = [0, 2500, 5000, 9000];

/** Asks the server what happened to this payment. The page's own URL proves nothing. */
function usePayment(sessionId: string, isDemo: boolean) {
  const [state, setState] = useState<PaymentState>(isDemo ? "demo" : sessionId ? "checking" : "none");
  const [donation, setDonation] = useState<TrackedDonation | null>(null);

  useEffect(() => {
    if (isDemo || !sessionId) return;
    let stopped = false;
    (async () => {
      for (const delay of LOOKUP_DELAYS) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (stopped) return;
        try {
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/data-api?action=track-donation&payment_id=${encodeURIComponent(sessionId)}`,
            { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } },
          );
          const found: TrackedDonation = await response.json();
          if (stopped) return;
          if (!found.error) setDonation(found);
          if (found.status === "succeeded") return setState("confirmed");
          if (found.status === "failed") return setState("failed");
        } catch { /* offline for a moment: try again */ }
      }
      if (!stopped) setState("processing");
    })();
    return () => { stopped = true; };
  }, [sessionId, isDemo]);

  return { state, donation };
}

const DonationComplete = () => {
  const [params] = useSearchParams();
  // Set only by the prototype build, which skips Stripe entirely.
  const isDemo = IS_DEMO && params.get("demo") === "1";
  const sessionId = params.get("session_id") ?? "";
  const { state, donation } = usePayment(sessionId, isDemo);
  const { email: contactEmail } = useSiteContact();
  const name = params.get("name")?.trim() || "";
  const gateway = donation?.gateway || params.get("gateway") || "medical";
  const isMonthly = params.get("frequency") === "monthly";
  const amountNum = Number(donation?.amount ?? params.get("amount")) || 0;
  const config = gatewayConfig[gateway] || gatewayConfig.medical;
  const GatewayIcon = config.icon;
  const confirmed = state === "confirmed" || state === "demo";
  const reference = (sessionId || "DEMO").slice(-10).toUpperCase();

  useSEO("Your Donation", "The result of your donation to AGSWS.", { noindex: true });

  useEffect(() => {
    if (!confirmed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    import("canvas-confetti").then(({ default: confetti }) => {
      confetti({ particleCount: 120, spread: 80, colors: ["#1F9AA8", "#F2B705", "#5C5AA6", "#B6A388", "#FFFFFF"], origin: { y: 0.5 } });
    });
  }, [confirmed]);

  const shareUrl = `${window.location.origin}/donate/${gateway === "education" ? "education" : "medical"}`;
  const whatsappShareText = encodeURIComponent(`I just donated to AGSWS, a Kolkata NGO that helps families with medical care and education.\n\nJoin me: ${shareUrl}`);

  const downloadReceipt = async () => {
    // The PDF library is larger than the rest of the site, so it is fetched only
    // by donors who ask for the PDF.
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const M = 48;
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const receiptNo = `AGSWS-${reference}`;

    // Header band
    doc.setFillColor(31, 154, 168);
    doc.rect(0, 0, W, 90, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("AGSWS", M, 42);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Donation Receipt", M, 62);
    doc.setFontSize(9);
    doc.text(`Receipt #: ${receiptNo}`, W - M, 42, { align: "right" });
    doc.text(`Date: ${today}`, W - M, 58, { align: "right" });

    // Body
    doc.setTextColor(20, 20, 20);
    let y = 140;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(name ? `Thank you, ${name}.` : "Thank you.", M, y);
    y += 22;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(80, 80, 80);
    const intro = doc.splitTextToSize(
      "We gratefully acknowledge your contribution to AGSWS, which supports families in Kolkata through medical aid and education.",
      W - M * 2
    );
    doc.text(intro, M, y);
    y += intro.length * 14 + 18;

    const rows: [string, string][] = [
      ...(isDemo ? ([["Status", "DEMO — no payment was taken"]] as [string, string][]) : []),
      ["Donor Name", name || "-"],
      ["Cause", config.label],
      ["Frequency", isMonthly ? "Monthly" : "One-time"],
      ["Reference", receiptNo],
      ["Date", today],
      ["Amount", isMonthly ? `INR ${amountNum.toLocaleString("en-IN")} / month` : `INR ${amountNum.toLocaleString("en-IN")}`],
    ];
    // Box — sized to the rows (22pt each) so adding a row can't overflow it.
    const boxH = 20 + rows.length * 22;
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(M, y, W - M * 2, boxH, 8, 8);
    let ry = y + 24;
    rows.forEach(([k, v]) => {
      doc.setTextColor(120, 120, 120);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(k.toUpperCase(), M + 18, ry);
      doc.setTextColor(20, 20, 20);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(String(v), W - M - 18, ry, { align: "right" });
      ry += 22;
    });
    y += boxH + 20;

    // Footer
    doc.setDrawColor(230, 230, 230);
    doc.line(M, y, W - M, y);
    y += 22;
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("AGSWS — Kolkata, West Bengal, India", M, y);
    doc.text(contactEmail, W - M, y, { align: "right" });

    doc.save(`AGSWS-Receipt-${receiptNo}.pdf`);
  };

  const copy: Record<PaymentState, { title: string; text: string }> = {
    demo: { title: `Thank You${name ? `, ${name}` : ""}!`, text: isMonthly ? "You're now a monthly donor." : "Your generosity makes a real difference." },
    confirmed: { title: `Thank You${name ? `, ${name}` : ""}!`, text: isMonthly ? "You're now a monthly donor: your gift repeats every month." : "Your generosity makes a real difference." },
    checking: { title: "One moment…", text: "We are confirming your payment with Stripe." },
    processing: { title: `Thank You${name ? `, ${name}` : ""}`, text: "Stripe is still confirming your payment. Your receipt will reach you by email once it is complete, so please do not pay again." },
    failed: { title: "The payment did not go through", text: "You have not been charged. You can try again whenever you are ready." },
    none: { title: "No donation to show", text: "This page appears after a donation. Would you like to make one?" },
  };
  const HeroIcon = confirmed ? Check : state === "checking" ? Loader2 : state === "failed" ? XCircle : state === "none" ? Heart : Clock;

  return (
    <main id="main-content" className="min-h-screen bg-[var(--bg)]">
      {/* Hero */}
      <section className="relative pt-24 sm:pt-28 lg:pt-36 pb-12 sm:pb-16 lg:pb-24 overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-95`} />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="relative max-w-[600px] mx-auto px-5 sm:px-6 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }} className="w-20 h-20 sm:w-24 sm:h-24 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6 border border-white/20">
            <HeroIcon size={42} className={`text-white ${state === "checking" ? "animate-spin" : ""}`} aria-hidden="true" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h1 className="text-[26px] sm:text-[32px] lg:text-[40px] font-[800] text-white mb-2 tracking-[-0.02em] leading-[1.15]">{copy[state].title}</h1>
            <p role="status" className="text-white/85 text-[14px] sm:text-[16px] leading-[1.6]">{copy[state].text}</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-[700px] mx-auto px-5 sm:px-6 -mt-6 sm:-mt-8 pb-28 sm:pb-20 relative z-10">
        {isDemo && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-[12px] border border-[var(--yellow)] bg-[var(--yellow-light)] px-4 py-3.5"
          >
            <Info size={18} className="mt-0.5 flex-shrink-0 text-[var(--dark)]" />
            <p className="text-[13px] leading-relaxed text-[var(--dark)]">
              <strong className="font-[700]">Demo preview — no payment was taken.</strong>{" "}
              This page shows what a donor sees after giving. Online payments are enabled at launch.
            </p>
          </div>
        )}

        {/* Amount Card */}
        {confirmed && <FadeInUp>
          <div className="relative bg-[var(--white)] rounded-[12px] sm:rounded-[14px] border border-[var(--border-color)] shadow-[var(--shadow-lg)] p-6 sm:p-8 mb-5 sm:mb-6 text-center overflow-hidden">
            {/* Slow-breathing aureole behind the amount */}
            <motion.span
              aria-hidden
              className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full pointer-events-none"
              style={{ background: `radial-gradient(circle, ${config.color}12 0%, transparent 62%)` }}
              animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.9, 0.55] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl mx-auto mb-3 sm:mb-4 flex items-center justify-center" style={{ backgroundColor: `${config.color}15` }}>
              <GatewayIcon size={22} style={{ color: config.color }} />
            </div>
            <p className="relative text-[10px] sm:text-[11px] text-[var(--light)] uppercase tracking-[0.12em] font-[600] mb-1">{isMonthly ? "Monthly Donation" : "Donation Amount"}</p>
            <p className="relative text-[34px] sm:text-[42px] font-[800] tracking-[-0.02em]" style={{ color: config.color }}>
              ₹<CountUp end={amountNum} duration={1.4} separator="," />
              {isMonthly && <span className="text-[18px] sm:text-[22px] font-[700]">/month</span>}
            </p>
            <p className="relative text-[12px] sm:text-[14px] text-[var(--mid)] mt-1 px-2 break-all">{config.label} • Reference AGSWS-{reference}</p>
          </div>
        </FadeInUp>}

        {/* Receipt & Actions */}
        {confirmed && <FadeInUp delay={0.2}>
          <div className="bg-[var(--white)] rounded-[12px] sm:rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] p-5 sm:p-6 mb-5 sm:mb-6">
            <div className="flex items-center gap-3 mb-3 sm:mb-4">
              <ShieldCheck size={18} style={{ color: config.color }} />
              <p className="text-[13px] sm:text-[14px] font-[700] text-[var(--dark)]">Your Donation Receipt</p>
            </div>
            <p className="text-[12px] sm:text-[13px] text-[var(--mid)] mb-4 sm:mb-5 leading-[1.6]">We also send a receipt to your email address. You can save or print one here.</p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={downloadReceipt} className="h-[46px] sm:h-[44px] px-6 bg-[var(--yellow)] text-[var(--dark)] font-[600] text-[13px] rounded-full shadow-[var(--shadow-yellow)] flex items-center justify-center gap-2">
                <Download size={14} /> Download Receipt
              </motion.button>
              <button onClick={() => window.print()} className="h-[46px] sm:h-[44px] px-6 border-[1.5px] border-[var(--border-color)] text-[var(--dark)] font-[600] text-[13px] rounded-full flex items-center justify-center gap-2 hover:bg-[var(--bg)] transition-all">
                <Printer size={14} /> Print
              </button>
              <a href={`https://wa.me/?text=${whatsappShareText}`} target="_blank" rel="noopener noreferrer" className="h-[46px] sm:h-[44px] px-6 border-[1.5px] border-[#25D366] text-[#25D366] font-[600] text-[13px] rounded-full flex items-center justify-center gap-2 hover:bg-[#25D366] hover:text-white transition-all">
                <Share2 size={14} /> Share
              </a>
            </div>
          </div>
        </FadeInUp>}

        {/* Next steps */}
        <FadeInUp delay={0.3}>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            {(state === "failed" || state === "none") && (
              <Link to={shareUrl.replace(window.location.origin, "")} className="flex-1 h-[52px] bg-[var(--yellow)] rounded-[10px] shadow-[var(--shadow-yellow)] flex items-center justify-center gap-2 text-[14px] font-[700] text-[var(--dark)]">
                <Heart size={16} /> {state === "failed" ? "Try again" : "Donate"}
              </Link>
            )}
            {sessionId && state !== "failed" && <Link to={`/track-donation?payment_id=${sessionId}`} className="flex-1 h-[50px] sm:h-[52px] bg-[var(--white)] rounded-[10px] sm:rounded-[10px] border border-[var(--border-color)] shadow-[var(--shadow-card)] flex items-center justify-center gap-2 text-[13px] sm:text-[14px] font-[600] text-[var(--teal)] hover:shadow-[var(--shadow-md)] transition-all">
              <TrendingUp size={16} /> Track Your Donation
            </Link>}
            <Link to="/donor-wall" className="flex-1 h-[50px] sm:h-[52px] bg-[var(--white)] rounded-[10px] sm:rounded-[10px] border border-[var(--border-color)] shadow-[var(--shadow-card)] flex items-center justify-center gap-2 text-[13px] sm:text-[14px] font-[600] text-[var(--teal)] hover:shadow-[var(--shadow-md)] transition-all">
              <Users size={16} /> View Donor Wall
            </Link>
            <Link to="/" className="flex-1 h-[50px] sm:h-[52px] bg-[var(--white)] rounded-[10px] sm:rounded-[10px] border border-[var(--border-color)] shadow-[var(--shadow-card)] flex items-center justify-center gap-2 text-[13px] sm:text-[14px] font-[600] text-[var(--mid)] hover:shadow-[var(--shadow-md)] transition-all">
              <ArrowRight size={16} /> Back to Home
            </Link>
          </div>
        </FadeInUp>
      </section>
    </main>
  );
};

export default DonationComplete;
