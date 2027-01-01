import { useSEO } from "@/hooks/useSEO";
import FadeInUp from "@/components/ui/FadeInUp";
import { Link } from "react-router-dom";
import { BookOpen, Library, GraduationCap, Monitor, ArrowRight, CheckCircle, Phone } from "lucide-react";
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

const iconMap: Record<string, any> = { GraduationCap, Library, BookOpen, Monitor };

const defaultEducation = {
  intro: "Education is the most powerful tool for breaking the cycle of poverty. We help children start school, stay there and keep learning.",
  cta_label: "Sponsor Education",
  benefits: [
    { icon: "GraduationCap", title: "Scholarships", desc: "Help with school fees, uniform and books." },
    { icon: "Library", title: "Community Libraries", desc: sample("3 libraries serving 600+ children with books and reading programs.", "Books and reading sessions for children.") },
    { icon: "BookOpen", title: "After-School Tutoring", desc: "Extra help with Maths, Science and English after school." },
    { icon: "Monitor", title: "Digital Literacy", desc: "First computer skills for older children." },
  ],
  apply_label: "For Students in Need",
  apply_heading: "Is Your Child Unable to Continue School?",
  apply_body: "If you have a child in Kolkata who needs educational support — fees, books, or meals — apply through AGSWS.",
  helpline_phone: "",
  covers_heading: "What we cover:",
  covers: ["School fees", "Books & stationery", "School meals", "Uniform", "Exam fees"],
};

const EducationSupport = () => {
  useSEO("Education Support", "AGSWS Education — scholarships, libraries, and tutoring for underprivileged children.");
  const [showApply, setShowApply] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    child_name: "", child_age: "", grade: "", school: "", guardian_name: "", phone: "", email: "", reason: "",
  });
  const { data: cms } = useCMSSection<typeof defaultEducation>('education_page', defaultEducation);
  const site = useSiteContact();
  const phone = realValue(cms.helpline_phone) || site.phone;
  const benefits = cms.benefits ?? defaultEducation.benefits;
  const covers = cms.covers ?? defaultEducation.covers;

  async function submitEducationApply(e: React.FormEvent) {
    e.preventDefault();
    if (!form.child_name || !form.guardian_name || !form.phone || !form.email) {
      toast.error("Please fill child name, guardian name, phone and email.");
      return;
    }
    if (!isValidEmail(form.email)) { toast.error("Please enter a valid email address."); return; }
    if (!isValidIndianPhone(form.phone)) { toast.error("Please enter a valid 10-digit phone number."); return; }
    setSubmitting(true);
    try {
      const row = await submitApplication({
        type: "education",
        applicant_name: form.guardian_name.trim(),
        email: normalizeEmail(form.email),
        phone: form.phone.trim(),
        form_data: {
          child_name: form.child_name,
          child_age: form.child_age,
          grade: form.grade,
          school: form.school,
          reason: form.reason,
          source: "education_support_page",
        },
      });
      toast.success(`Application received. Our team will contact you.${row.application_ref ? ` Reference: ${row.application_ref}` : ""}`, { duration: 9000 });
    } catch (err) {
      toast.error((err as Error).message);
      return;
    } finally {
      setSubmitting(false);
    }
    setForm({ child_name: "", child_age: "", grade: "", school: "", guardian_name: "", phone: "", email: "", reason: "" });
    setShowApply(false);
  }

  return (
    <main id="main-content">
      <PageHero title="Education Support" label="Initiative" bgVariant="purple" breadcrumb={[{ label: "Home", href: "/" }, { label: "Initiatives", href: "/initiatives" }, { label: "Education" }]} />

      <section className="bg-card py-14 sm:py-20 lg:py-28">
        <div className="max-w-[900px] mx-auto px-5 sm:px-6">
          <FadeInUp>
            <p className="text-[14px] sm:text-[15px] lg:text-[17px] text-[var(--mid)] mb-10 sm:mb-12 leading-[1.8] max-w-[700px]">
              {cms.intro}
            </p>
          </FadeInUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-12 sm:mb-16">
            {benefits.map((item: any, i: number) => {
              const Icon = iconMap[item.icon] || GraduationCap;
              return (
                <FadeInUp key={item.title} delay={i * 0.08}>
                  <motion.div whileHover={{ y: -4, boxShadow: "var(--shadow-lg)" }} className="bg-[var(--white)] rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] p-6 transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--purple-light)] flex items-center justify-center mb-4">
                      <Icon size={22} className="text-[var(--purple)]" />
                    </div>
                    <h2 className="text-[16px] font-[700] text-[var(--dark)] mb-2 before:hidden">{item.title}</h2>
                    <p className="text-[13px] text-[var(--mid)] leading-[1.7]">{item.desc}</p>
                  </motion.div>
                </FadeInUp>
              );
            })}
          </div>

          <FadeInUp className="text-center">
            <Link to="/donate/education" className="inline-flex items-center gap-2 bg-[var(--yellow)] text-[var(--dark)] font-[700] px-10 py-4 rounded-full shadow-[var(--shadow-yellow)] hover:scale-[1.02] transition-transform text-[14px]">
              {cms.cta_label} <ArrowRight size={16} />
            </Link>
          </FadeInUp>
        </div>
      </section>

      <section className="bg-[var(--purple-light)] border-t-4 border-[var(--purple)] py-16">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 lg:gap-10 items-start">
          <div>
            <span className="text-[11px] font-[600] text-[var(--purple)] uppercase tracking-[0.1em] mb-2 block">{cms.apply_label}</span>
            <h2 className="text-[20px] sm:text-[22px] font-[800] text-[var(--dark)] mb-4 tracking-[-0.01em]">{cms.apply_heading}</h2>
            <p className="text-[14px] text-[var(--mid)] leading-relaxed mb-6">
              {cms.apply_body}
            </p>
            <div className="flex flex-wrap gap-3">
              <PremiumButton onClick={() => setShowApply(true)} className="!bg-[var(--purple)] hover:!bg-[var(--purple)]/90">Apply for Education Support →</PremiumButton>
              {phone && <a href={telHref(phone)} className="h-[52px] px-8 border-[1.5px] border-[var(--purple)] text-[var(--purple)] font-[600] rounded-full text-[14px] flex items-center gap-2 hover:bg-[var(--purple)] hover:text-white transition-all">
                <Phone size={14} /> Call {phone}
              </a>}
            </div>
          </div>
          <PremiumCard className="!p-6">
            <h3 className="font-[600] text-[var(--dark)] mb-4 text-[14px]">{cms.covers_heading}</h3>
            {covers.map((item: string) => (
              <div key={item} className="flex items-center gap-2.5 mb-3">
                <CheckCircle size={16} className="text-[var(--purple)] flex-shrink-0" />
                <span className="text-[13px] text-[var(--mid)]">{item}</span>
              </div>
            ))}
          </PremiumCard>
        </div>
      </section>

      <FormDialog open={showApply} onClose={() => setShowApply(false)} title="Apply for Education Support" icon={GraduationCap} accent="var(--purple)">
        <form className="space-y-5" onSubmit={submitEducationApply}>
          <PremiumInput label="Child's Full Name" required placeholder="Full name" value={form.child_name} onChange={(e: any) => setForm({ ...form, child_name: e.target.value })} />
          <div className="grid grid-cols-2 gap-5">
            <PremiumInput label="Child's Age" required type="number" min={0} max={120} placeholder="Age" value={form.child_age} onChange={(e: any) => setForm({ ...form, child_age: e.target.value })} />
            <PremiumInput label="Class / Grade" required placeholder="e.g. Class 5" value={form.grade} onChange={(e: any) => setForm({ ...form, grade: e.target.value })} />
          </div>
          <PremiumInput label="School Name & Address" required placeholder="School details" value={form.school} onChange={(e: any) => setForm({ ...form, school: e.target.value })} />
          <PremiumInput label="Parent/Guardian Name" required placeholder="Guardian name" value={form.guardian_name} onChange={(e: any) => setForm({ ...form, guardian_name: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <PremiumInput label="Phone" required type="tel" autoComplete="tel" maxLength={20} placeholder="10-digit mobile number" value={form.phone} onChange={(e: any) => setForm({ ...form, phone: e.target.value })} />
            <PremiumInput label="Email" required type="email" autoComplete="email" maxLength={254} placeholder="Email address" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} />
          </div>
          <PremiumTextarea label="Reason for Applying" rows={3} placeholder="Brief reason" value={form.reason} onChange={(e: any) => setForm({ ...form, reason: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <PremiumButton variant="secondary" type="button" onClick={() => setShowApply(false)} className="flex-1">Cancel</PremiumButton>
            <PremiumButton type="submit" loading={submitting} disabled={submitting} className="flex-1 !bg-[var(--purple)]">{submitting ? "Submitting..." : "Submit Application"}</PremiumButton>
          </div>
        </form>
      </FormDialog>
    </main>
  );
};

export default EducationSupport;
