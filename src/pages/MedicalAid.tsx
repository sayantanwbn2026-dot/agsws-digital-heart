import { useSEO } from "@/hooks/useSEO";
import FadeInUp from "@/components/ui/FadeInUp";
import { Link } from "react-router-dom";
import { Heart, Users, Stethoscope, Pill, ArrowRight, CheckCircle, Phone } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import PageHero from "@/components/layout/PageHero";
import { PremiumInput, PremiumTextarea, PremiumCard, PremiumButton } from "@/components/ui/PremiumFormElements";
import { useCMSSection } from "@/hooks/useCMSSection";
import FormDialog from "@/components/ui/FormDialog";
import { submitApplication } from "@/lib/public-submit";
import { isValidEmail, isValidIndianPhone, normalizeEmail } from "@/lib/validation";
import { realValue, sample } from "@/lib/sample-content";
import { telHref, useSiteContact } from "@/hooks/useSiteContact";
import toast from "react-hot-toast";

const iconMap: Record<string, any> = { Stethoscope, Pill, Users, Heart };

const defaultMedical = {
  intro: "Our Medical Aid program helps families in Kolkata who cannot afford treatment, from hospital admission to the medicines that follow.",
  cta_label: "Donate Medical Aid",
  benefits: [
    { icon: "Stethoscope", title: "Emergency Care", desc: sample("Rapid hospital admission coordination with our 6 partner hospitals.", "Help with hospital admission when a family cannot manage alone.") },
    { icon: "Pill", title: "Medicine Support", desc: "Help with the cost of medicines for long-term illness and recovery." },
    { icon: "Users", title: "Health Camps", desc: sample("Free quarterly health camps serving 200+ patients each session.", "Free health camps in the community.") },
    { icon: "Heart", title: "Surgery Support", desc: "Help with the cost of surgery in critical cases." },
  ],
  apply_label: "For Families in Need",
  apply_heading: "Is Your Family Facing a Medical Emergency?",
  apply_body: "If you or a family member in Kolkata needs emergency medical support and cannot afford treatment, AGSWS is here. Send us the details and our team will get in touch. In a life-threatening emergency, call 112 first.",
  helpline_phone: "",
  covers_heading: "What we cover:",
  covers: ["Emergency hospitalisation", "Critical medicines", "Specialist consultations", "Surgery support (partial/full)", "Post-discharge care"],
};

const MedicalAid = () => {
  useSEO("Medical Aid", "AGSWS Medical Aid — hospital support, medicines and treatment for families in Kolkata.");
  const [showApply, setShowApply] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_name: "", patient_age: "", condition: "", hospital: "", phone: "", email: "",
  });
  const { data: cms } = useCMSSection<typeof defaultMedical>('medical_page', defaultMedical);
  const site = useSiteContact();
  const phone = realValue(cms.helpline_phone) || site.phone;
  const benefits = cms.benefits ?? defaultMedical.benefits;
  const covers = cms.covers ?? defaultMedical.covers;

  async function submitMedicalApply(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patient_name || !form.condition || !form.phone || !form.email) {
      toast.error("Please fill patient name, condition, phone and email.");
      return;
    }
    if (!isValidEmail(form.email)) { toast.error("Please enter a valid email address."); return; }
    if (!isValidIndianPhone(form.phone)) { toast.error("Please enter a valid 10-digit phone number."); return; }
    setSubmitting(true);
    try {
      const row = await submitApplication({
        type: "medical",
        applicant_name: form.patient_name.trim(),
        email: normalizeEmail(form.email),
        phone: form.phone.trim(),
        form_data: {
          patient_age: form.patient_age,
          medical_condition: form.condition,
          hospital: form.hospital,
          source: "medical_aid_page",
        },
      });
      toast.success(`Application received. Our team will contact you.${row.application_ref ? ` Reference: ${row.application_ref}` : ""}`, { duration: 9000 });
    } catch (err) {
      toast.error((err as Error).message);
      return;
    } finally {
      setSubmitting(false);
    }
    setForm({ patient_name: "", patient_age: "", condition: "", hospital: "", phone: "", email: "" });
    setShowApply(false);
  }

  return (
    <main id="main-content">
      <PageHero title="Medical Aid & Hospital Support" label="Initiative" bgVariant="teal-dark" breadcrumb={[{ label: "Home", href: "/" }, { label: "Initiatives", href: "/initiatives" }, { label: "Medical Aid" }]} />

      <section className="bg-card py-14 sm:py-20 lg:py-28">
        <div className="max-w-[900px] mx-auto px-5 sm:px-6">
          <FadeInUp>
            <p className="text-[14px] sm:text-[15px] lg:text-[17px] text-[var(--mid)] mb-10 sm:mb-12 leading-[1.8] max-w-[700px]">
              {cms.intro}
            </p>
          </FadeInUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-12 sm:mb-16">
            {benefits.map((item: any, i: number) => {
              const Icon = iconMap[item.icon] || Stethoscope;
              return (
                <FadeInUp key={item.title} delay={i * 0.08}>
                  <motion.div whileHover={{ y: -4, boxShadow: "var(--shadow-lg)" }} className="bg-[var(--white)] rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] p-6 transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--teal-light)] flex items-center justify-center mb-4">
                      <Icon size={22} className="text-[var(--teal)]" />
                    </div>
                    <h2 className="text-[16px] font-[700] text-[var(--dark)] mb-2 before:hidden">{item.title}</h2>
                    <p className="text-[13px] text-[var(--mid)] leading-[1.7]">{item.desc}</p>
                  </motion.div>
                </FadeInUp>
              );
            })}
          </div>

          <FadeInUp className="text-center">
            <Link to="/donate/medical" className="inline-flex items-center gap-2 bg-[var(--yellow)] text-[var(--dark)] font-[700] px-10 py-4 rounded-full shadow-[var(--shadow-yellow)] hover:scale-[1.02] transition-transform text-[14px]">
              {cms.cta_label} <ArrowRight size={16} />
            </Link>
          </FadeInUp>
        </div>
      </section>

      <section className="bg-[var(--teal-light)] border-t-4 border-[var(--teal)] py-16">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 lg:gap-10 items-start">
          <div>
            <span className="text-[11px] font-[600] text-[var(--teal)] uppercase tracking-[0.1em] mb-2 block">{cms.apply_label}</span>
            <h2 className="text-[20px] sm:text-[22px] font-[800] text-[var(--dark)] mb-4 tracking-[-0.01em]">{cms.apply_heading}</h2>
            <p className="text-[14px] text-[var(--mid)] leading-relaxed mb-6">
              {cms.apply_body}
            </p>
            <div className="flex flex-wrap gap-3">
              <PremiumButton onClick={() => setShowApply(true)}>Apply for Medical Support →</PremiumButton>
              {phone && <a href={telHref(phone)} className="h-[52px] px-8 border-[1.5px] border-[var(--teal)] text-[var(--teal)] font-[600] rounded-full text-[14px] flex items-center gap-2 hover:bg-[var(--teal)] hover:text-white transition-all">
                <Phone size={14} /> Call {phone}
              </a>}
            </div>
          </div>
          <PremiumCard className="!p-6">
            <h3 className="font-[600] text-[var(--dark)] mb-4 text-[14px]">{cms.covers_heading}</h3>
            {covers.map((item: string) => (
              <div key={item} className="flex items-center gap-2.5 mb-3">
                <CheckCircle size={16} className="text-[var(--teal)] flex-shrink-0" />
                <span className="text-[13px] text-[var(--mid)]">{item}</span>
              </div>
            ))}
          </PremiumCard>
        </div>
      </section>

      <FormDialog open={showApply} onClose={() => setShowApply(false)} title="Apply for Medical Support" icon={Stethoscope} accent="var(--teal)">
        <form className="space-y-5" onSubmit={submitMedicalApply}>
          <PremiumInput label="Patient Full Name" required placeholder="Full name" value={form.patient_name} onChange={(e: any) => setForm({ ...form, patient_name: e.target.value })} />
          <PremiumInput label="Patient Age" required type="number" min={0} max={120} placeholder="Age" value={form.patient_age} onChange={(e: any) => setForm({ ...form, patient_age: e.target.value })} />
          <PremiumTextarea label="Medical Condition" required rows={3} placeholder="Describe the condition or diagnosis" value={form.condition} onChange={(e: any) => setForm({ ...form, condition: e.target.value })} />
          <PremiumInput label="Hospital Name" placeholder="If admitted" value={form.hospital} onChange={(e: any) => setForm({ ...form, hospital: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <PremiumInput label="Phone" required type="tel" autoComplete="tel" maxLength={20} placeholder="10-digit mobile number" value={form.phone} onChange={(e: any) => setForm({ ...form, phone: e.target.value })} />
            <PremiumInput label="Email" required type="email" autoComplete="email" maxLength={254} placeholder="Email address" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <PremiumButton variant="secondary" type="button" onClick={() => setShowApply(false)} className="flex-1">Cancel</PremiumButton>
            <PremiumButton type="submit" loading={submitting} disabled={submitting} className="flex-1">{submitting ? "Submitting..." : "Submit Application"}</PremiumButton>
          </div>
        </form>
      </FormDialog>
    </main>
  );
};

export default MedicalAid;
