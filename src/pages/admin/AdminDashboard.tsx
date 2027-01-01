import { useState, useEffect, useCallback } from "react";
import { loadAdminFonts } from "@/lib/admin-fonts";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Type, Heart, BookOpen, Users, Star,
  FileText, Calendar, HelpCircle, ImageIcon,
  Handshake, Settings, LogOut, PanelLeftClose, PanelLeft, Database,
  TrendingUp, Eye, Mail, ClipboardList, CreditCard,
  BarChart3, PieChart, Activity, Download, ExternalLink,
  AlertTriangle, CheckCircle, Clock, RefreshCw, FileDown,
  Globe, Shield, FolderOpen, Search, CalendarClock, FileSearch, Upload, Home, MapPin, Film, Menu, X,
  ToggleLeft, Building2
} from "lucide-react";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend, AreaChart, Area } from "recharts";
import CMSContentEditor, { type FieldConfig } from "./components/CMSContentEditor";
import SectionEditor from "./components/SectionEditor";
import PaymentsManager from "./components/PaymentsManager";
import EventEditor from "./components/EventEditor";
import EventAlbumsManager from "./components/EventAlbumsManager";
import { useCMSApi } from "@/hooks/useCMSApi";
import toast from "react-hot-toast";
import { supabase } from "@/integrations/supabase/client";
import { CMS_MANIFEST, REQUIRED_SECTION_KEYS, REQUIRED_TABLES, REQUIRED_STAT_KEYS, auditCMS } from "@/lib/cms-manifest";

// ─── CMS Section Configurations ─────────────────────────────────
const statsFields: FieldConfig[] = [
  { key: 'label', label: 'Label', type: 'text', required: true },
  { key: 'value', label: 'Value', type: 'text', required: true },
  // No iconSet: KPIStatCard resolves any icon name, so the full set is offered.
  { key: 'icon', label: 'Icon', type: 'icon' },
];

const initiativeFields: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'description', label: 'Description', type: 'textarea', required: true },
  { key: 'image', label: 'Card Image', type: 'image', resolution: '600×400px', imageFolder: 'initiatives' },
  { key: 'link', label: 'Link URL', type: 'text' },
  { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Heart', 'BookOpen', 'Users'] },
];

const testimonialFields: FieldConfig[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'role', label: 'Role / Title', type: 'text' },
  { key: 'quote', label: 'Quote', type: 'textarea', required: true },
  { key: 'avatar', label: 'Avatar', type: 'image', resolution: '200×200px', imageFolder: 'avatars' },
];

// NOTE: The legacy `cms_stories` ("Impact Stories") section has been retired.
// Blog posts now drive both the homepage "Latest Stories" strip (is_featured)
// and the "Impact Story" spotlight (is_impact_story), so a separate stories
// table is no longer part of the CMS surface.

const eventFields: FieldConfig[] = [
  { key: 'title', label: 'Event Title', type: 'text', required: true },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'event_date', label: 'Event Date', type: 'date' },
  { key: 'location', label: 'Location', type: 'text' },
  { key: 'image', label: 'Event Image', type: 'image', resolution: '800×450px', imageFolder: 'events' },
  { key: 'capacity', label: 'Capacity', type: 'number' },
  { key: 'is_published', label: 'Published', type: 'boolean' },
];

const teamFields: FieldConfig[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'role', label: 'Role', type: 'text' },
  { key: 'bio', label: 'Bio', type: 'textarea' },
  { key: 'image', label: 'Photo', type: 'image', resolution: '400×400px', imageFolder: 'team' },
];

const faqFields: FieldConfig[] = [
  { key: 'question', label: 'Question', type: 'text', required: true },
  { key: 'answer', label: 'Answer', type: 'textarea', required: true },
  { key: 'category', label: 'Category', type: 'select', options: [
    { label: 'Donations & Tax', value: 'Donations & Tax' },
    { label: 'GoldenAge Care', value: 'GoldenAge Care' },
    { label: 'About AGSWS', value: 'About AGSWS' },
  ]},
];

const galleryFields: FieldConfig[] = [
  { key: 'image', label: 'Image', type: 'image', resolution: '1200×800px', imageFolder: 'gallery', required: true },
  { key: 'caption', label: 'Caption', type: 'text' },
  { key: 'category', label: 'Category', type: 'select', options: [
    { label: 'Medical', value: 'medical' }, { label: 'Education', value: 'education' },
    { label: 'Community', value: 'community' }, { label: 'Elderly', value: 'elderly' },
  ]},
];

const partnerFields: FieldConfig[] = [
  { key: 'name', label: 'Partner Name', type: 'text', required: true },
  { key: 'logo', label: 'Logo', type: 'image', resolution: '300×120px (transparent PNG)', imageFolder: 'partners' },
  { key: 'website', label: 'Website URL', type: 'text' },
];

const impactZoneFields: FieldConfig[] = [
  { key: 'name', label: 'Zone Name', type: 'text', required: true, placeholder: 'e.g. Salt Lake' },
  { key: 'type', label: 'Type', type: 'select', options: [
    { label: 'Medical', value: 'medical' },
    { label: 'Education', value: 'education' },
    { label: 'Community', value: 'community' },
  ]},
  { key: 'description', label: 'Short Description', type: 'text', placeholder: 'e.g. Weekly Health Camps' },
  { key: 'metric', label: 'Headline Metric', type: 'text', placeholder: 'e.g. 2,500+ Treated' },
  { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Activity', 'BookOpen', 'Users', 'MapPin', 'Heart', 'Stethoscope', 'GraduationCap'] },
  { key: 'position_x', label: 'Map X (0–100)', type: 'number', placeholder: '0–100' },
  { key: 'position_y', label: 'Map Y (0–100)', type: 'number', placeholder: '0–100' },
  { key: 'is_published', label: 'Published', type: 'boolean' },
];

const blogFields: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'slug', label: 'URL Slug', type: 'text', required: true, autoFrom: 'title', placeholder: 'filled in from the title' },
  { key: 'excerpt', label: 'Excerpt', type: 'textarea' },
  { key: 'content', label: 'Content', type: 'textarea' },
  { key: 'image', label: 'Cover Image', type: 'image', resolution: '1200×630px', imageFolder: 'blog' },
  { key: 'author', label: 'Author', type: 'text' },
  { key: 'is_published', label: 'Published', type: 'boolean' },
  { key: 'is_featured', label: 'Feature in "Latest Stories" (max 3)', type: 'boolean' },
  { key: 'is_impact_story', label: 'Set as "Impact Story" spotlight (only 1)', type: 'boolean' },
  { key: 'published_at', label: 'Publish Date', type: 'date' },
];

const resourceFields: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'category', label: 'Category', type: 'select', options: [
    { label: 'Annual Reports', value: 'Annual Reports' }, { label: 'Financial Reports', value: 'Financial Reports' },
    { label: 'Medical Articles', value: 'Medical Articles' }, { label: 'Education Updates', value: 'Education Updates' },
    { label: 'Research', value: 'Research' },
  ]},
  { key: 'file_type', label: 'File Type', type: 'select', options: [
    { label: 'PDF', value: 'PDF' }, { label: 'DOC', value: 'DOC' }, { label: 'XLS', value: 'XLS' },
  ]},
  { key: 'file_size', label: 'File Size', type: 'text', placeholder: '2.4 MB' },
  { key: 'file_url', label: 'File URL', type: 'text' },
  { key: 'year', label: 'Year', type: 'text' },
  { key: 'color', label: 'Color Accent', type: 'select', options: [
    { label: 'Teal', value: 'teal' }, { label: 'Purple', value: 'purple' },
    { label: 'Yellow', value: 'yellow' }, { label: 'Beige', value: 'beige' },
  ]},
];

const settingsFields: FieldConfig[] = [
  { key: 'site_name', label: 'Site Name', type: 'text' },
  { key: 'footer_tagline', label: 'Footer Tagline', type: 'text' },
  { key: 'announcement_text', label: 'Announcement Text', type: 'text' },
  { key: 'announcement_active', label: 'Show Announcement', type: 'boolean' },
  { key: 'contact_email', label: 'Contact Email', type: 'text' },
  { key: 'contact_phone', label: 'Contact Phone', type: 'text' },
  { key: 'contact_address', label: 'Contact Address', type: 'textarea' },
  { key: 'social_facebook', label: 'Facebook URL', type: 'text' },
  { key: 'social_twitter', label: 'Twitter/X URL', type: 'text' },
  { key: 'social_instagram', label: 'Instagram URL', type: 'text' },
  { key: 'social_youtube', label: 'YouTube URL', type: 'text' },
  { key: 'social_linkedin', label: 'LinkedIn URL', type: 'text' },
];

const paymentFields: FieldConfig[] = [
  { key: 'currency', label: 'Currency', type: 'text' },
  { key: 'min_donation', label: 'Min Donation (₹)', type: 'number' },
  { key: 'max_donation', label: 'Max Donation (₹)', type: 'number' },
  { key: 'receipt_prefix', label: 'Receipt Prefix', type: 'text' },
  { key: 'upi_id', label: 'UPI ID (display only)', type: 'text' },
  { key: 'bank_name', label: 'Bank Name', type: 'text' },
  { key: 'bank_account_number', label: 'Bank Account Number', type: 'text' },
  { key: 'bank_ifsc', label: 'IFSC Code', type: 'text' },
  { key: 'bank_branch', label: 'Bank Branch', type: 'text' },
];

// ─── Sidebar Sections (with grouped navigation) ────────────────────────
// `group` is purely presentational — it lets the sidebar render
// Notion/Linear style group labels without changing routing logic.
const sections = [
  { id: 'overview', label: 'Overview', icon: TrendingUp, table: '', fields: [], isOverview: true, group: 'Workspace' },
  { id: 'landing', label: 'Landing Page', icon: Home, table: '', fields: [], isCustom: true, group: 'Workspace' },

  { id: 'hero', label: 'Hero & Logo Name', icon: Type, table: '', fields: [], isCustom: true, group: 'Homepage' },
  { id: 'stats', label: 'Impact Stats', icon: LayoutDashboard, table: 'cms_stats', fields: statsFields, group: 'Homepage' },
  { id: 'initiatives', label: 'Initiatives', icon: Heart, table: 'cms_initiatives', fields: initiativeFields, group: 'Homepage' },
  { id: 'impact_zones', label: 'Active Impact Zones', icon: MapPin, table: 'cms_impact_zones', fields: impactZoneFields, group: 'Homepage' },
  { id: 'testimonials', label: 'Testimonials', icon: Star, table: 'cms_testimonials', fields: testimonialFields, group: 'Homepage' },

  { id: 'events', label: 'Events', icon: Calendar, table: 'cms_events', fields: eventFields, isCustom: true, group: 'Content' },
  { id: 'event_albums', label: 'Event Albums', icon: ImageIcon, table: 'cms_event_albums', fields: [], isCustom: true, group: 'Content' },
  { id: 'blog', label: 'Blog Posts', icon: FileText, table: 'cms_blog_posts', fields: blogFields, group: 'Content' },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon, table: 'cms_gallery', fields: galleryFields, group: 'Content' },
  { id: 'videos', label: 'Gallery Videos', icon: Film, table: 'cms_videos', fields: ([
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'duration', label: 'Duration (e.g. 2:14)', type: 'text' },
    { key: 'category', label: 'Category', type: 'select', options: [
      { label: 'Medical', value: 'medical' }, { label: 'Education', value: 'education' },
      { label: 'Community', value: 'community' }, { label: 'Elderly', value: 'elderly' },
    ]},
    { key: 'thumbnail', label: 'Thumbnail Image', type: 'image', resolution: '1280×720px', imageFolder: 'videos' },
    { key: 'video_url', label: 'Video URL (YouTube/MP4)', type: 'text' },
    { key: 'is_published', label: 'Published', type: 'boolean' },
  ] as FieldConfig[]), group: 'Content' },
  { id: 'updates', label: 'Field Updates', icon: Activity, table: 'cms_updates', fields: ([
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'excerpt', label: 'Excerpt', type: 'textarea' },
    { key: 'category', label: 'Category', type: 'select', options: [
      { label: 'Field', value: 'field' }, { label: 'Campaign', value: 'campaign' },
      { label: 'Event', value: 'event' }, { label: 'Announcement', value: 'announcement' },
    ]},
    { key: 'update_date', label: 'Date', type: 'date' },
    { key: 'is_published', label: 'Published', type: 'boolean' },
  ] as FieldConfig[]), group: 'Content' },
  { id: 'resources', label: 'Resources', icon: FolderOpen, table: 'cms_resources', fields: resourceFields, group: 'Content' },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle, table: 'cms_faqs', fields: faqFields, group: 'Content' },

  { id: 'team', label: 'Team Members', icon: Users, table: 'cms_team', fields: teamFields, group: 'Organisation' },
  { id: 'partners', label: 'Partners', icon: Handshake, table: 'cms_partners', fields: partnerFields, group: 'Organisation' },

  { id: 'applications', label: 'Applications', icon: ClipboardList, table: 'support_applications', fields: [], isCustom: true, group: 'Operations' },
  { id: 'volunteers_directory', label: 'Volunteers Directory', icon: Users, table: 'cms_volunteers', fields: ([
    { key: 'volunteer_id', label: 'Volunteer ID (e.g. VOL-2025-0042)', type: 'text', required: true, placeholder: 'VOL-2025-0042' },
    { key: 'name', label: 'Full Name', type: 'text', required: true },
    { key: 'role', label: 'Role / Title', type: 'text', placeholder: 'Field Volunteer' },
    { key: 'since', label: 'Volunteer Since (year)', type: 'text', placeholder: '2024' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'total_hours', label: 'Total Hours (auto-fallback: sum of categories)', type: 'number' },
    { key: 'hours_field', label: 'Hours — Field', type: 'number' },
    { key: 'hours_medical', label: 'Hours — Medical', type: 'number' },
    { key: 'hours_education', label: 'Hours — Education', type: 'number' },
    { key: 'hours_admin', label: 'Hours — Admin', type: 'number' },
    { key: 'activities_json', label: 'Recent Activities (JSON array of {date, desc, hours})', type: 'textarea', placeholder: '[{"date":"Mar 2025","desc":"Medical camp at Howrah","hours":6}]' },
    { key: 'certificate_password', label: 'Certificate Password (shared privately with the volunteer)', type: 'text', placeholder: 'e.g. agsws-2025' },
    { key: 'is_published', label: 'Active (visible in Volunteer Portal)', type: 'boolean' },
  ] as FieldConfig[]), group: 'Operations' },
  { id: 'newsletter', label: 'Newsletter', icon: Mail, table: 'newsletter_subscriptions', fields: [], isCustom: true, group: 'Operations' },
  { id: 'payments', label: 'Stripe Payments', icon: CreditCard, table: '', fields: [], isCustom: true, group: 'Operations' },
  { id: 'seo', label: 'SEO Checker', icon: FileSearch, table: '', fields: [], isCustom: true, group: 'Operations' },
  { id: 'scheduler', label: 'Scheduler', icon: CalendarClock, table: '', fields: [], isCustom: true, group: 'Operations' },
  { id: 'import', label: 'Bulk Import', icon: Upload, table: '', fields: [], isCustom: true, group: 'Operations' },

  { id: 'about_mission', label: 'About — Mission', icon: BookOpen, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'about_values', label: 'About — Values', icon: Heart, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'about_counters', label: 'About — Counters', icon: LayoutDashboard, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'about_timeline', label: 'About — Timeline', icon: CalendarClock, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'about_docs', label: 'About — Docs', icon: Shield, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'about_cta', label: 'About — CTA', icon: Type, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'updates_page', label: 'Updates Page', icon: Mail, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'medical_page', label: 'Medical Aid Page', icon: Heart, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'education_page', label: 'Education Page', icon: BookOpen, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'donate_medical', label: 'Donate — Medical Tiers', icon: Heart, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'donate_education', label: 'Donate — Education Tiers', icon: BookOpen, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'impact_report', label: 'Impact Report Page', icon: BarChart3, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'donor_wall', label: 'Donor Wall Page', icon: Users, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'volunteer_portal', label: 'Volunteer Portal Page', icon: Users, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'register_parent', label: 'GoldenAge Care Page', icon: Heart, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'analytics_sidebar', label: 'Analytics — Sidebar', icon: BarChart3, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'contact_page', label: 'Contact Page', icon: Mail, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'csr_page', label: 'CSR Partnership Page', icon: Building2, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'transparency_page', label: 'Transparency Page', icon: Shield, table: '', fields: [], isCustom: true, group: 'Pages' },
  { id: 'footer', label: 'Footer Content', icon: PanelLeftClose, table: '', fields: [], isCustom: true, group: 'Pages' },

  { id: 'feature_flags', label: 'GoldenAge Care On / Off', icon: ToggleLeft, table: '', fields: [], isCustom: true, group: 'Settings' },
  { id: 'payment', label: 'Payment Settings', icon: CreditCard, table: 'cms_payment_config', fields: paymentFields, singleRow: true, group: 'Settings' },
  { id: 'settings', label: 'Site Settings', icon: Settings, table: 'cms_site_settings', fields: settingsFields, singleRow: true, group: 'Settings' },
  { id: 'cms_audit', label: 'CMS Audit', icon: FileSearch, table: '', fields: [], isCustom: true, group: 'Operations' },
];

const previewUrls: Record<string, string> = {
  landing: '/', hero: '/', stats: '/', initiatives: '/initiatives', testimonials: '/',
  impact_zones: '/',
  events: '/events', team: '/about', faqs: '/faq',
  gallery: '/gallery', partners: '/', blog: '/blog', resources: '/resources',
  how_it_works: '/', scrolling_stories: '/', impact_story: '/',
  analytics_section: '/', cta_banner: '/', trust_band: '/',
  about_mission: '/about', about_values: '/about', about_counters: '/about',
  about_timeline: '/about', about_docs: '/about', about_cta: '/about',
  updates_page: '/updates', updates: '/updates', videos: '/gallery',
  medical_page: '/initiatives/medical', education_page: '/initiatives/education',
  donate_medical: '/donate/medical', donate_education: '/donate/education',
  impact_report: '/impact', donor_wall: '/donor-wall', volunteer_portal: '/volunteer-portal',
  contact_page: '/contact', transparency_page: '/transparency', csr_page: '/csr',
};

const CHART_COLORS = ['hsl(187, 68%, 39%)', 'hsl(242, 29%, 50%)', 'hsl(28, 22%, 62%)', 'hsl(47, 80%, 55%)', 'hsl(0, 70%, 55%)', 'hsl(160, 60%, 45%)', 'hsl(280, 50%, 55%)'];

const exportToCSV = (data: any[], filename: string) => {
  if (!data.length) return;
  const keys = Object.keys(data[0]).filter(k => k !== 'form_data');
  const csv = [
    keys.join(','),
    ...data.map(row => keys.map(k => {
      const val = String(row[k] ?? '').replace(/"/g, '""');
      return `"${val}"`;
    }).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
};

/* ─── Applications Manager ───────────────────────────────── */
const ApplicationsManager = ({ items, onRefresh }: { items: any[]; onRefresh: () => void }) => {
  const { update } = useCMSApi();
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700', reviewing: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700',
    waitlisted: 'bg-orange-100 text-orange-700',
  };
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notesEdit, setNotesEdit] = useState<Record<string, string>>({});

  const types = Array.from(new Set(items.map(i => i.type).filter(Boolean)));
  const eventOptions = Array.from(new Set(
    items
      .filter(i => i.type === 'event_registration')
      .map(i => i?.form_data?.event_title)
      .filter(Boolean)
  ));

  const q = search.trim().toLowerCase();
  const filtered = items.filter(i => {
    if (filter !== 'all' && i.status !== filter) return false;
    if (typeFilter !== 'all' && i.type !== typeFilter) return false;
    if (eventFilter !== 'all') {
      if (i.type !== 'event_registration') return false;
      if ((i?.form_data?.event_title || '') !== eventFilter) return false;
    }
    if (q) {
      const hay = [
        i.applicant_name, i.email, i.phone, i.application_ref,
        i?.form_data?.event_title,
      ].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const statusCounts = items.reduce((acc: Record<string, number>, i) => { acc[i.status] = (acc[i.status] || 0) + 1; return acc; }, {});
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  const handleStatusChange = async (id: string, status: string) => {
    try { await update('support_applications', id, { status }); onRefresh(); } catch {}
  };

  const handleNoteSave = async (id: string) => {
    try { await update('support_applications', id, { admin_notes: notesEdit[id] || '' }); onRefresh(); toast.success('Notes saved'); } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total', count: items.length, color: 'bg-primary/10 text-primary', filterVal: 'all' },
          { label: 'Pending', count: statusCounts.pending || 0, color: 'bg-amber-100 text-amber-700', filterVal: 'pending' },
          { label: 'Waitlisted', count: statusCounts.waitlisted || 0, color: 'bg-orange-100 text-orange-700', filterVal: 'waitlisted' },
          { label: 'Approved', count: statusCounts.approved || 0, color: 'bg-emerald-100 text-emerald-700', filterVal: 'approved' },
          { label: 'Rejected', count: statusCounts.rejected || 0, color: 'bg-red-100 text-red-700', filterVal: 'rejected' },
        ].map(s => (
          <button key={s.label} onClick={() => setFilter(s.filterVal)} className={`rounded-xl border border-border p-4 text-left transition-all hover:shadow-sm ${filter === s.filterVal ? 'ring-2 ring-primary shadow-sm' : ''}`}>
            <p className="text-2xl font-bold text-foreground">{s.count}</p>
            <p className={`text-[10px] font-bold rounded-full px-2 py-0.5 inline-block mt-1 ${s.color}`}>{s.label}</p>
          </button>
        ))}
      </div>

      <div className="filter-row grid gap-2 items-stretch" style={{ gridTemplateColumns: 'minmax(220px,1fr) auto auto auto auto' }}>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, ref, event…"
            className="w-full pl-9 pr-3 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="w-auto px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All types</option>
          {types.map(t => (
            <option key={t} value={t}>{String(t).replace(/_/g, ' ')}</option>
          ))}
        </select>
        {(typeFilter === 'event_registration' || typeFilter === 'all') && eventOptions.length > 0 && (
          <select
            value={eventFilter}
            onChange={e => setEventFilter(e.target.value)}
            className="w-auto px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 max-w-[240px]"
          >
            <option value="all">All events</option>
            {eventOptions.map(ev => (
              <option key={ev} value={ev}>{ev}</option>
            ))}
          </select>
        )}
        {(search || filter !== 'all' || typeFilter !== 'all' || eventFilter !== 'all') && (
          <button
            onClick={() => { setSearch(''); setFilter('all'); setTypeFilter('all'); setEventFilter('all'); }}
            className="px-3 h-9 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60"
          >
            Clear
          </button>
        )}
        <button onClick={() => exportToCSV(items, 'applications')} className="flex items-center gap-1.5 px-3 h-9 bg-muted rounded-lg text-xs font-medium text-foreground hover:bg-muted/80 transition-colors justify-self-end">
          <FileDown size={13} /> Export CSV
        </button>
      </div>

      {pieData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><PieChart size={14} className="text-primary" /> Status Distribution</h4>
          <ResponsiveContainer width="100%" height={200}>
            <RechartsPie>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </RechartsPie>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Applications ({filtered.length})</h3>
        </div>
        <div className="divide-y divide-border max-h-[500px] overflow-y-auto overscroll-contain">
          {filtered.map(app => (
            <div key={app.id} className="px-6 py-4">
              <div className="flex items-center gap-4 cursor-pointer" onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}>
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${app.type === 'medical' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700'}`}>{app.type}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{app.applicant_name}</p>
                  <p className="text-xs text-muted-foreground">{app.email} · {app.phone}</p>
                </div>
                <span className="text-[10px] text-muted-foreground hidden sm:inline">{app.application_ref}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${statusColors[app.status]}`}>{app.status}</span>
                <span className="text-xs text-muted-foreground hidden md:inline">{new Date(app.created_at).toLocaleDateString()}</span>
              </div>
              {expandedId === app.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 pl-4 border-l-2 border-primary/20 space-y-3">
                  <div className="bg-background rounded-lg p-4 text-xs space-y-2">
                    {app.form_data && Object.entries(app.form_data).map(([key, val]) => (
                      key === 'documents' ? null : <div key={key} className="flex gap-2">
                        <span className="font-semibold text-muted-foreground capitalize min-w-[120px]">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className="text-foreground">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                  {Array.isArray(app.form_data?.documents) && app.form_data.documents.length > 0 && (
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-2">Attached Documents</label>
                      <ul className="space-y-1.5">
                        {app.form_data.documents.map((d: any, i: number) => (
                          <li key={i} className="flex items-center gap-2 px-2.5 py-1.5 bg-muted/50 rounded-md">
                            <FileText size={12} className="text-muted-foreground shrink-0" />
                            <span className="text-[11px] text-foreground flex-1 truncate">{d.name}</span>
                            <button
                              onClick={async () => {
                                try {
                                  const token = localStorage.getItem('agsws_admin_token') || '';
                                  // Legacy uploads stored a public `url`; new uploads store a private `path`.
                                  if (d.path) {
                                    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/data-api?action=admin-application-doc-url&path=${encodeURIComponent(d.path)}`, {
                                      headers: { Authorization: `Bearer ${token}`, apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
                                    });
                                    const body = await res.json();
                                    if (body.url) window.open(body.url, '_blank', 'noopener,noreferrer');
                                    else toast.error(body.error || 'Could not open document');
                                  } else if (d.url) {
                                    window.open(d.url, '_blank', 'noopener,noreferrer');
                                  }
                                } catch (e: any) { toast.error(e.message || 'Failed'); }
                              }}
                              className="text-[10px] font-bold text-primary hover:underline"
                            >
                              Open
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Admin Notes</label>
                    <textarea
                      value={notesEdit[app.id] ?? app.admin_notes ?? ''}
                      onChange={e => setNotesEdit(prev => ({ ...prev, [app.id]: e.target.value }))}
                      placeholder="Add internal notes..."
                      className="no-float w-full px-3 py-2 rounded-lg border border-border bg-background text-xs resize-none h-16 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <button onClick={() => handleNoteSave(app.id)} className="mt-2 px-3 h-7 bg-primary text-primary-foreground text-[10px] font-bold rounded-md uppercase tracking-wide">Save Notes</button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase self-center mr-1">Status:</span>
                    {['pending', 'reviewing', 'waitlisted', 'approved', 'rejected'].map(s => (
                      <button key={s} onClick={() => handleStatusChange(app.id, s)} className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors ${app.status === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>{s}</button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <p className="px-6 py-8 text-center text-sm text-muted-foreground">No applications found.</p>}
        </div>
      </div>
    </div>
  );
};

/* ─── Newsletter Manager ─────────────────────────────── */
const NewsletterManager = ({ items }: { items: any[] }) => {
  const activeCount = items.filter(i => i.is_active).length;
  const monthlyData = items.reduce((acc: Record<string, number>, item) => {
    const month = new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.entries(monthlyData).map(([month, count]) => ({ month, count }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Total</p>
          <p className="text-2xl font-bold text-foreground mt-1">{items.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Active</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Unsubscribed</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{items.length - activeCount}</p>
        </div>
      </div>

      <button onClick={() => exportToCSV(items, 'newsletter-subscribers')} className="flex items-center gap-1.5 px-3 py-2 bg-muted rounded-lg text-xs font-medium text-foreground hover:bg-muted/80 transition-colors">
        <FileDown size={13} /> Export CSV
      </button>

      {chartData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><BarChart3 size={14} className="text-primary" /> Growth</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="hsl(187, 68%, 39%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">All Subscribers ({items.length})</h3>
        </div>
        <div className="max-h-[400px] overflow-y-auto overscroll-contain divide-y divide-border">
          {items.map(sub => (
            <div key={sub.id} className="px-6 py-3 flex items-center gap-4">
              <div className={`w-2 h-2 rounded-full shrink-0 ${sub.is_active ? 'bg-emerald-500' : 'bg-red-400'}`} />
              <span className="text-sm text-foreground flex-1 truncate">{sub.email}</span>
              <span className="text-xs text-muted-foreground hidden sm:inline">{sub.name || '—'}</span>
              <span className="text-xs text-muted-foreground hidden md:inline">{sub.source}</span>
              <span className="text-xs text-muted-foreground">{new Date(sub.created_at).toLocaleDateString()}</span>
            </div>
          ))}
          {items.length === 0 && <p className="px-6 py-8 text-center text-sm text-muted-foreground">No subscribers yet.</p>}
        </div>
      </div>
    </div>
  );
};

/* ─── CMS Route Audit Panel ─────────────────────────────────────────
   Cross-checks every route in CMS_MANIFEST against live Supabase data
   and reports missing cms_sections rows, missing logical stat keys,
   and empty CMS tables. Useful as a "pre-publish" gate.
   ──────────────────────────────────────────────────────────────────── */
const CMSAuditPanel = () => {
  const [loading, setLoading] = useState(true);
  const [audit, setAudit] = useState<ReturnType<typeof auditCMS> | null>(null);

  const ALIASES: Record<string, string[]> = {
    patients: ['patient', 'patients'],
    students: ['student', 'students', 'children'],
    families: ['family', 'families', 'parents'],
    years: ['year', 'years'],
    funds: ['funds'],
    cities: ['city', 'cities'],
    donors: ['donor', 'donors'],
  };
  const slug = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const resolveStatKey = (label: string) => {
    const sl = slug(label);
    for (const [k, a] of Object.entries(ALIASES)) {
      if (a.some(x => sl === x || sl.includes(x))) return k;
    }
    return sl;
  };

  const run = useCallback(async () => {
    setLoading(true);
    const [{ data: secs }, { data: stats }] = await Promise.all([
      (supabase.from('cms_sections' as any) as any).select('section_key'),
      (supabase.from('cms_stats' as any) as any).select('label'),
    ]);
    const sectionKeys: string[] = (secs || []).map((r: any) => r.section_key);
    const statKeys: string[] = (stats || []).map((r: any) => resolveStatKey(r.label));
    const tableCounts: Record<string, number> = {};
    await Promise.all(REQUIRED_TABLES.map(async t => {
      const { count } = await (supabase.from(t as any) as any).select('*', { count: 'exact', head: true });
      tableCounts[t] = count ?? 0;
    }));
    setAudit(auditCMS({ sectionKeys, statKeys, tableCounts }));
    setLoading(false);
  }, []);

  useEffect(() => { run(); }, [run]);

  if (loading || !audit) {
    return <div className="p-8 text-sm text-muted-foreground">Running CMS route audit…</div>;
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[20px] font-bold tracking-tight">CMS Route Audit</h2>
          <p className="text-[13px] text-muted-foreground mt-1">Verifies every frontend route is wired to the expected cms_sections + cms_stats rows.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-[12px] font-semibold px-3 py-1.5 rounded-full ${audit.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            {audit.ok ? 'PASS' : `${audit.routeIssues.length} route${audit.routeIssues.length === 1 ? '' : 's'} need attention`}
          </span>
          <button onClick={run} className="px-3 py-1.5 text-[12px] font-medium rounded-md border hover:bg-muted">Re-run</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border p-4">
          <p className="text-[11px] uppercase font-semibold text-muted-foreground tracking-wider">Missing cms_sections</p>
          <p className="text-[24px] font-bold mt-1 tabular-nums">{audit.missingSections.length}</p>
          {audit.missingSections.length > 0 && (
            <p className="text-[12px] text-muted-foreground mt-2 break-all">{audit.missingSections.join(', ')}</p>
          )}
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-[11px] uppercase font-semibold text-muted-foreground tracking-wider">Missing stat keys</p>
          <p className="text-[24px] font-bold mt-1 tabular-nums">{audit.missingStatKeys.length}</p>
          {audit.missingStatKeys.length > 0 && (
            <p className="text-[12px] text-muted-foreground mt-2 break-all">{audit.missingStatKeys.join(', ')}</p>
          )}
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-[11px] uppercase font-semibold text-muted-foreground tracking-wider">Empty CMS tables</p>
          <p className="text-[24px] font-bold mt-1 tabular-nums">{audit.emptyTables.length}</p>
          {audit.emptyTables.length > 0 && (
            <p className="text-[12px] text-muted-foreground mt-2 break-all">{audit.emptyTables.join(', ')}</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-muted/40">
            <tr>
              <th className="text-left px-4 py-2 font-semibold">Route</th>
              <th className="text-left px-4 py-2 font-semibold">Page</th>
              <th className="text-left px-4 py-2 font-semibold">Status</th>
              <th className="text-left px-4 py-2 font-semibold">Missing</th>
            </tr>
          </thead>
          <tbody>
            {CMS_MANIFEST.map(r => {
              const issue = audit.routeIssues.find(x => x.route === r.route);
              return (
                <tr key={r.route} className="border-t">
                  <td className="px-4 py-2 font-mono text-[12px]">{r.route}</td>
                  <td className="px-4 py-2">{r.label}</td>
                  <td className="px-4 py-2">
                    {issue ? (
                      <span className="text-amber-700 font-medium">⚠ Missing</span>
                    ) : (
                      <span className="text-emerald-700 font-medium">✓ OK</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{issue?.missing.join(', ') || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Manifest source: <code>src/lib/cms-manifest.ts</code> · Required sections: {REQUIRED_SECTION_KEYS.length} · Required stat keys: {REQUIRED_STAT_KEYS.length} · Required tables: {REQUIRED_TABLES.length}
      </p>
    </div>
  );
};

/* ─── NEW FEATURE 1: SEO Checker ──────────────────────────── */
const SEOChecker = ({ allData }: { allData: Record<string, any[]> }) => {
  const issues: { severity: 'error' | 'warning' | 'ok'; page: string; message: string }[] = [];

  // Check blog posts
  const blogs = allData.blog || [];
  blogs.forEach((b: any) => {
    if (!b.excerpt || b.excerpt.length < 50) issues.push({ severity: 'warning', page: `Blog: ${b.title}`, message: 'Meta description (excerpt) is too short. Aim for 120-160 characters.' });
    if (b.title && b.title.length > 60) issues.push({ severity: 'warning', page: `Blog: ${b.title}`, message: 'Title exceeds 60 characters — may be truncated in search results.' });
    if (!b.image) issues.push({ severity: 'warning', page: `Blog: ${b.title}`, message: 'Missing cover image — social sharing will look poor.' });
    if (!b.slug || b.slug.includes(' ')) issues.push({ severity: 'error', page: `Blog: ${b.title}`, message: 'Invalid URL slug — should be lowercase with hyphens.' });
  });

  // Check stories
  const stories = allData.stories || [];
  stories.forEach((s: any) => {
    if (!s.excerpt) issues.push({ severity: 'warning', page: `Story: ${s.title}`, message: 'Missing excerpt for SEO.' });
    if (!s.image) issues.push({ severity: 'warning', page: `Story: ${s.title}`, message: 'Missing cover image.' });
  });

  // Check events
  const events = allData.events || [];
  events.forEach((e: any) => {
    if (!e.description) issues.push({ severity: 'warning', page: `Event: ${e.title}`, message: 'Missing description for search visibility.' });
  });

  // Check initiatives
  const inits = allData.initiatives || [];
  if (inits.length < 3) issues.push({ severity: 'warning', page: 'Initiatives', message: 'Less than 3 initiatives — page may look empty.' });

  // Global checks
  const stats = allData.stats || [];
  if (stats.length < 3) issues.push({ severity: 'warning', page: 'Homepage', message: 'Add at least 3 impact stats for credibility.' });

  const faqs = allData.faqs || [];
  if (faqs.length < 5) issues.push({ severity: 'warning', page: 'FAQ', message: 'Add at least 5 FAQs for FAQ rich snippets in Google.' });

  if (issues.length === 0) issues.push({ severity: 'ok', page: 'All Pages', message: 'No SEO issues found! Content looks good.' });

  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Issues</p>
          <p className="text-2xl font-bold text-foreground mt-1">{issues.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Errors</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{errorCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Warnings</p>
          <p className="text-2xl font-bold text-amber-500 mt-1">{warningCount}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">SEO Audit Results</h3>
        </div>
        <div className="divide-y divide-border max-h-[500px] overflow-y-auto overscroll-contain">
          {issues.map((issue, i) => (
            <div key={i} className="px-6 py-3 flex items-start gap-3">
              {issue.severity === 'error' ? (
                <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
              ) : issue.severity === 'warning' ? (
                <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
              ) : (
                <CheckCircle size={14} className="text-emerald-500 mt-0.5 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">{issue.page}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{issue.message}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                issue.severity === 'error' ? 'bg-red-100 text-red-700' :
                issue.severity === 'warning' ? 'bg-amber-100 text-amber-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>{issue.severity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── NEW FEATURE 2: Content Scheduler ──────────────────────────── */
const ContentScheduler = ({ allData }: { allData: Record<string, any[]> }) => {
  const scheduled: { title: string; type: string; date: string; published: boolean }[] = [];

  // Collect scheduled items from blog and stories
  (allData.blog || []).forEach((b: any) => {
    if (b.published_at) {
      scheduled.push({ title: b.title, type: 'Blog', date: b.published_at, published: b.is_published });
    }
  });
  (allData.stories || []).forEach((s: any) => {
    if (s.published_at) {
      scheduled.push({ title: s.title, type: 'Story', date: s.published_at, published: s.is_published });
    }
  });
  (allData.events || []).forEach((e: any) => {
    if (e.event_date) {
      scheduled.push({ title: e.title, type: 'Event', date: e.event_date, published: e.is_published });
    }
  });

  const sorted = scheduled.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const upcoming = sorted.filter(s => new Date(s.date) >= new Date());
  const past = sorted.filter(s => new Date(s.date) < new Date()).slice(-10).reverse();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Total Scheduled</p>
          <p className="text-2xl font-bold text-foreground mt-1">{scheduled.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Upcoming</p>
          <p className="text-2xl font-bold text-primary mt-1">{upcoming.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">Published</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{sorted.filter(s => s.published).length}</p>
        </div>
      </div>

      {upcoming.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2"><CalendarClock size={14} className="text-primary" /> Upcoming</h3>
          </div>
          <div className="divide-y divide-border">
            {upcoming.map((item, i) => (
              <div key={i} className="px-6 py-3 flex items-center gap-4">
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  item.type === 'Blog' ? 'bg-purple-100 text-purple-700' :
                  item.type === 'Event' ? 'bg-blue-100 text-blue-700' :
                  'bg-primary/10 text-primary'
                }`}>{item.type}</div>
                <span className="text-sm font-medium text-foreground flex-1 truncate">{item.title}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${item.published ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                  {item.published ? 'Published' : 'Draft'}
                </span>
                <span className="text-xs text-muted-foreground">{new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2"><Clock size={14} className="text-muted-foreground" /> Past Content</h3>
          </div>
          <div className="divide-y divide-border">
            {past.map((item, i) => (
              <div key={i} className="px-6 py-3 flex items-center gap-4 opacity-60">
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  item.type === 'Blog' ? 'bg-purple-100 text-purple-700' :
                  item.type === 'Event' ? 'bg-blue-100 text-blue-700' :
                  'bg-primary/10 text-primary'
                }`}>{item.type}</div>
                <span className="text-sm text-foreground flex-1 truncate">{item.title}</span>
                <span className="text-xs text-muted-foreground">{new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {scheduled.length === 0 && (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <CalendarClock size={32} className="text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No scheduled content yet. Add publish dates to blog posts, stories, or events.</p>
        </div>
      )}
    </div>
  );
};

/* ─── NEW FEATURE 3: Bulk Import ──────────────────────────── */
const BulkImport = ({ onRefresh }: { onRefresh: () => void }) => {
  const { create } = useCMSApi();
  const [importing, setImporting] = useState(false);
  const [targetTable, setTargetTable] = useState('cms_faqs');
  const [jsonInput, setJsonInput] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const importableTables = [
    { value: 'cms_faqs', label: 'FAQs' },
    { value: 'cms_gallery', label: 'Gallery' },
    { value: 'cms_team', label: 'Team Members' },
    { value: 'cms_testimonials', label: 'Testimonials' },
    { value: 'cms_partners', label: 'Partners' },
    { value: 'cms_stats', label: 'Impact Stats' },
    { value: 'cms_resources', label: 'Resources' },
  ];

  const handleImport = async () => {
    try {
      const data = JSON.parse(jsonInput);
      const items = Array.isArray(data) ? data : [data];
      setImporting(true);
      let count = 0;
      for (const item of items) {
        delete item.id;
        delete item.created_at;
        delete item.updated_at;
        await create(targetTable, item);
        count++;
      }
      setResult(`Successfully imported ${count} items into ${importableTables.find(t => t.value === targetTable)?.label}`);
      setJsonInput('');
      onRefresh();
      toast.success(`${count} items imported`);
    } catch (err: any) {
      setResult(`Error: ${err.message}`);
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2"><Upload size={14} className="text-primary" /> Bulk Import</h3>
        <p className="text-xs text-muted-foreground mb-4">Paste JSON data below to bulk import items into any CMS section.</p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Target Section</label>
            <select
              value={targetTable}
              onChange={(e) => setTargetTable(e.target.value)}
              className="no-float w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
            >
              {importableTables.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">JSON Data</label>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={`[\n  { "question": "What is AGSWS?", "answer": "A social welfare organization.", "category": "About AGSWS" }\n]`}
              rows={10}
              className="no-float w-full px-3 py-2.5 rounded-lg border border-border bg-background text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            onClick={handleImport}
            disabled={!jsonInput.trim() || importing}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {importing ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Upload size={14} />}
            {importing ? 'Importing...' : 'Import Data'}
          </button>

          {result && (
            <div className={`p-3 rounded-lg text-xs font-medium ${result.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {result}
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h4 className="text-xs font-bold text-foreground mb-3">Example JSON Format</h4>
        <pre className="text-[10px] bg-background border border-border rounded-lg p-4 overflow-x-auto text-muted-foreground font-mono">
{`// FAQs
[
  { "question": "...", "answer": "...", "category": "About AGSWS" }
]

// Team Members
[
  { "name": "...", "role": "...", "bio": "..." }
]

// Gallery
[
  { "image": "https://...", "caption": "...", "category": "medical" }
]`}
        </pre>
      </div>
    </div>
  );
};

/* ─── Landing Page CMS ──────────────────────────── */
const LandingPageCMS = ({ onNavigate }: { onNavigate: (id: string) => void }) => {
  const landingSections = [
    { id: 'hero', label: 'Hero & Logo Name', desc: 'The name shown with the logo in the hero and the top menu', icon: Type, color: 'bg-primary/10 text-primary' },
    { id: 'stats', label: 'Impact Stats', desc: 'Counter numbers shown below hero (e.g. 2,400+ Patients)', icon: LayoutDashboard, color: 'bg-emerald-100 text-emerald-700' },
    { id: 'initiatives', label: 'Initiative Cards', desc: 'Three main cause cards with images, descriptions, and links', icon: Heart, color: 'bg-red-100 text-red-700' },
    { id: 'testimonials', label: 'Testimonials', desc: 'Rotating quotes from donors, volunteers, and beneficiaries', icon: Star, color: 'bg-amber-100 text-amber-700' },
    { id: 'partners', label: 'Partner Strip', desc: 'Scrolling list of partner organizations', icon: Handshake, color: 'bg-blue-100 text-blue-700' },
    { id: 'blog', label: 'Blog & Stories', desc: 'Manage blog posts. Flag up to 3 as "Featured" (Latest Stories) and 1 as "Impact Story".', icon: FileText, color: 'bg-pink-100 text-pink-700' },
    { id: 'settings', label: 'Site Settings', desc: 'Site name, announcement bar, social links, contact info', icon: Settings, color: 'bg-gray-100 text-gray-700' },
    { id: 'payment', label: 'Payment Settings', desc: 'Currency, donation limits, bank details, receipt prefix.', icon: CreditCard, color: 'bg-orange-100 text-orange-700' },
  ];

  const dynamicSections = [
    { id: 'how_it_works', label: 'How It Works', desc: '3-step process (Choose → Donate → Impact). Editable steps, titles, descriptions.', icon: LayoutDashboard, color: 'bg-indigo-100 text-indigo-700' },
    { id: 'scrolling_stories', label: 'Story Strip', desc: 'Animated marquee pills (e.g. "Kalinda, 8 got school books").', icon: BookOpen, color: 'bg-cyan-100 text-cyan-700' },
    { id: 'impact_story', label: 'Impact Story', desc: 'Driven by the blog post you flag as "Impact Story". Edit here to set the fallback shown when none is flagged.', icon: Heart, color: 'bg-rose-100 text-rose-700' },
    { id: 'analytics_section', label: 'Analytics Infographic', desc: 'Bar charts, donut value, and sidebar stats for fund allocation.', icon: BarChart3, color: 'bg-violet-100 text-violet-700' },
    { id: 'cta_banner', label: 'CTA Banner', desc: 'Call-to-action headline, subtitle, and feature cards.', icon: Type, color: 'bg-lime-100 text-lime-700' },
    { id: 'trust_band', label: 'Trust Band', desc: 'NGO Registration, Direct Impact, Secure Payments, Transparency badges.', icon: Shield, color: 'bg-slate-100 text-slate-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Home size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Landing Page Control Center</h3>
            <p className="text-xs text-muted-foreground">Manage every section of the homepage from here. Click any card to edit.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {landingSections.map(s => (
          <button
            key={s.id}
            onClick={() => onNavigate(s.id)}
            className="bg-card border border-border rounded-xl p-5 text-left hover:shadow-md hover:border-primary/30 transition-all group"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center shrink-0`}>
                <s.icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{s.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              Edit Content <ExternalLink size={10} />
            </div>
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2">
          <Shield size={14} className="text-primary" /> Dynamic Sections (CMS-Editable)
        </h4>
        <p className="text-[11px] text-muted-foreground mb-4">These homepage sections are now fully editable from the CMS. Click any card to edit.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dynamicSections.map(s => (
            <button
              key={s.id}
              onClick={() => onNavigate(s.id)}
              className="bg-card border border-border rounded-xl p-5 text-left hover:shadow-md hover:border-primary/30 transition-all group"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center shrink-0`}>
                  <s.icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{s.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                Edit Content <ExternalLink size={10} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
        <h4 className="text-xs font-bold text-primary mb-2">💡 Quick Tips for Launch</h4>
        <ul className="text-[11px] text-muted-foreground space-y-1.5 list-disc list-inside">
          <li>Upload real images in <strong>Initiatives</strong> cards (600×400px recommended)</li>
          <li>Set your <strong>Hero</strong> headline and background image (1920×800px)</li>
          <li>Add at least 3 <strong>Impact Stats</strong> (e.g. "2400+", "850+", "120+")</li>
          <li>Configure <strong>Site Settings</strong> — contact info, social links, announcement bar</li>
          <li>Add 2-3 <strong>Testimonials</strong> with real quotes</li>
          <li>Publish at least 1 <strong>Blog Post</strong> for the Latest Stories section</li>
          <li>Set <strong>Payment Settings</strong> — currency, donation limits, bank details</li>
        </ul>
      </div>
    </div>
  );
};

/* ─── Health Check ──────────────────────────── */
const HealthCheck = ({ counts }: { counts: Record<string, number> }) => {
  const checks = [
    { label: 'Hero Section', ok: true },
    { label: 'Impact Stats', ok: (counts.stats || 0) >= 3, recommend: 'Add at least 3 stats' },
    { label: 'Testimonials', ok: (counts.testimonials || 0) >= 2, recommend: 'Add at least 2 testimonials' },
    { label: 'Blog Posts', ok: (counts.blog || 0) >= 1, recommend: 'Publish at least 1 blog post' },
    { label: 'Gallery Photos', ok: (counts.gallery || 0) >= 6, recommend: 'Add at least 6 photos' },
    { label: 'Events', ok: (counts.events || 0) >= 1, recommend: 'Add upcoming events' },
    { label: 'FAQs', ok: (counts.faqs || 0) >= 3, recommend: 'Add at least 3 FAQs' },
    { label: 'Team Members', ok: (counts.team || 0) >= 2, recommend: 'Add team members' },
    { label: 'Resources', ok: (counts.resources || 0) >= 1, recommend: 'Add resources' },
  ];
  const score = Math.round((checks.filter(c => c.ok).length / checks.length) * 100);

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold text-foreground flex items-center gap-2"><Shield size={14} className="text-primary" /> Content Health</h4>
        <div className={`text-lg font-bold ${score >= 80 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-red-500'}`}>{score}%</div>
      </div>
      <div className="space-y-2">
        {checks.map(c => (
          <div key={c.label} className="flex items-center gap-3 py-1.5">
            {c.ok ? <CheckCircle size={14} className="text-emerald-500 shrink-0" /> : <AlertTriangle size={14} className="text-amber-500 shrink-0" />}
            <span className="text-xs text-foreground flex-1">{c.label}</span>
            {!c.ok && <span className="text-[10px] text-muted-foreground hidden sm:inline">{c.recommend}</span>}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${c.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              {c.ok ? 'OK' : 'Fix'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ─── Activity Timeline ──────────────────────────── */
const ActivityTimeline = ({ allData }: { allData: Record<string, any[]> }) => {
  const activities: { label: string; time: string; type: string }[] = [];
  Object.entries(allData).forEach(([sectionId, items]) => {
    if (!Array.isArray(items)) return;
    items.forEach(item => {
      const time = item.updated_at || item.created_at;
      if (!time) return;
      const titleField = item.title || item.name || item.question || item.label || item.email || item.headline || '';
      activities.push({ label: String(titleField).slice(0, 40), time, type: sectionId });
    });
  });
  const sorted = activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><Clock size={14} className="text-primary" /> Recent Activity</h4>
      <div className="space-y-3">
        {sorted.map((a, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground truncate">{a.label || 'Item'}</p>
              <p className="text-[10px] text-muted-foreground">{a.type} · {new Date(a.time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        ))}
        {sorted.length === 0 && <p className="text-xs text-muted-foreground">No recent activity</p>}
      </div>
    </div>
  );
};

/* ─── Content Trend Chart ──────────────── */
const ContentTrendChart = ({ allData }: { allData: Record<string, any[]> }) => {
  const monthMap: Record<string, number> = {};
  Object.values(allData).forEach(items => {
    if (!Array.isArray(items)) return;
    items.forEach(item => {
      const d = item.created_at ? new Date(item.created_at) : null;
      if (!d) return;
      const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthMap[key] = (monthMap[key] || 0) + 1;
    });
  });
  const data = Object.entries(monthMap).map(([month, count]) => ({ month, count })).slice(-12);
  if (data.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><TrendingUp size={14} className="text-primary" /> Content Created Over Time</h4>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Area type="monotone" dataKey="count" stroke="hsl(187, 68%, 39%)" fill="hsl(187, 68%, 39%)" fillOpacity={0.1} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

/* ─── Overview Dashboard ──────────────────────────── */
const OverviewDashboard = ({ counts, allData, onNavigate }: { counts: Record<string, number>; allData: Record<string, any[]>; onNavigate: (id: string) => void }) => {
  const contentSections = sections.filter(s => !(s as any).isOverview && !(s as any).singleRow && !(s as any).isCustom);
  const totalItems = contentSections.reduce((sum, s) => sum + (counts[s.id] || 0), 0);
  const pieData = contentSections.filter(s => counts[s.id]).map(s => ({ name: s.label, value: counts[s.id] || 0 }));

  const apps = allData.applications || [];
  const appsByMonth = apps.reduce((acc: Record<string, { medical: number; education: number }>, a: any) => {
    const m = new Date(a.created_at).toLocaleDateString('en-US', { month: 'short' });
    if (!acc[m]) acc[m] = { medical: 0, education: 0 };
    acc[m][a.type as 'medical' | 'education']++;
    return acc;
  }, {});
  const appChartData = Object.entries(appsByMonth).map(([month, data]) => ({ month, ...(data as object) }));

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Content', value: totalItems, icon: Database, color: 'text-primary' },
          { label: 'Applications', value: counts.applications || 0, icon: ClipboardList, color: 'text-amber-600' },
          { label: 'Newsletter', value: counts.newsletter || 0, icon: Mail, color: 'text-emerald-600' },
          { label: 'Blog Posts', value: counts.blog || 0, icon: FileText, color: 'text-purple-600' },
        ].map(card => (
          <div key={card.label} className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-shadow cursor-pointer" onClick={() => {
            const sectionId = card.label === 'Total Content' ? 'overview' : card.label.toLowerCase().replace(' ', '');
            if (sectionId !== 'overview') onNavigate(sectionId === 'blogposts' ? 'blog' : sectionId);
          }}>
            <div className="flex items-center gap-2 mb-2">
              <card.icon size={14} className={card.color} />
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{card.label}</p>
            </div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      {/* System Status */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-emerald-500" /></span>
            <span className="text-xs font-medium text-foreground">System Online</span>
          </div>
          {[
            { icon: Globe, label: 'CMS API: Active' },
            { icon: Database, label: 'Database: Connected' },
            { icon: Shield, label: 'RLS: Enabled' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2">
              <s.icon size={12} className="text-primary" />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pieData.length > 0 && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><PieChart size={14} className="text-primary" /> Content Distribution</h4>
            <ResponsiveContainer width="100%" height={250}>
              <RechartsPie>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </RechartsPie>
            </ResponsiveContainer>
          </div>
        )}
        {appChartData.length > 0 && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="text-xs font-bold text-foreground mb-4 flex items-center gap-2"><Activity size={14} className="text-primary" /> Application Trends</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={appChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip /><Legend />
                <Line type="monotone" dataKey="medical" stroke="hsl(187, 68%, 39%)" strokeWidth={2} />
                <Line type="monotone" dataKey="education" stroke="hsl(242, 29%, 50%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <ContentTrendChart allData={allData} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HealthCheck counts={counts} />
        <ActivityTimeline allData={allData} />
      </div>

      {/* Content Breakdown */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">Content Breakdown</h3>
          <button onClick={() => exportToCSV(
            contentSections.map(s => ({ Section: s.label, Items: counts[s.id] || 0 })),
            'content-summary'
          )} className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors">
            <FileDown size={11} /> Export
          </button>
        </div>
        <div className="divide-y divide-border">
          {contentSections.map(s => {
            const count = counts[s.id] || 0;
            return (
              <button key={s.id} onClick={() => onNavigate(s.id)} className="flex items-center gap-4 px-6 py-3.5 w-full text-left hover:bg-muted/30 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon size={14} className="text-primary" />
                </div>
                <span className="flex-1 text-sm font-medium text-foreground">{s.label}</span>
                <span className="text-sm font-bold text-foreground">{count}</span>
                <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden hidden sm:block">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${totalItems ? (count / totalItems) * 100 : 0}%` }} />
                </div>
                <ExternalLink size={12} className="text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Eye size={14} className="text-primary" /> Preview Live Pages</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {Object.entries(previewUrls).map(([key, url]) => {
            const section = sections.find(s => s.id === key);
            if (!section) return null;
            return (
              <a key={key} href={url} target="_blank" rel="noopener" className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                {section.icon && <section.icon size={14} className="text-primary" />}
                <span className="text-xs font-medium text-foreground">{section.label}</span>
                <ExternalLink size={10} className="text-muted-foreground ml-auto" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// This module is a lazy chunk, so module scope runs on the first admin visit.
loadAdminFonts();

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [allData, setAllData] = useState<Record<string, any[]>>({});
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [sidebarSearch, setSidebarSearch] = useState('');
  const navigate = useNavigate();
  const { getAll } = useCMSApi();

  const currentSection = sections.find(s => s.id === activeSection)!;

  const fetchAllCounts = useCallback(() => {
    sections.forEach(async (s) => {
      if ((s as any).singleRow || (s as any).isOverview || !s.table) return;
      try {
        const data = await getAll(s.table);
        const arr = Array.isArray(data) ? data : [data];
        setCounts(prev => ({ ...prev, [s.id]: arr.length }));
        setAllData(prev => ({ ...prev, [s.id]: arr }));
      } catch {}
    });
    setLastRefresh(new Date());
  }, [getAll]);

  useEffect(() => { fetchAllCounts(); }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'r') { e.preventDefault(); fetchAllCounts(); }
      const sectionKeys = sections;
      const num = parseInt(e.key);
      if (!isNaN(num) && num >= 1 && num <= 9 && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        const idx = num - 1;
        if (sectionKeys[idx]) setActiveSection(sectionKeys[idx].id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [fetchAllCounts]);

  const handleSignOut = () => {
    localStorage.removeItem("agsws_admin");
    localStorage.removeItem("agsws_admin_token");
    navigate("/admin/login");
  };

  const filteredSections = sidebarSearch
    ? sections.filter(s => s.label.toLowerCase().includes(sidebarSearch.toLowerCase()))
    : sections;

  const renderCustomSection = () => {
    if (activeSection === 'landing') return <LandingPageCMS onNavigate={setActiveSection} />;
    if (activeSection === 'events') return <EventEditor />;
    if (activeSection === 'event_albums') return <EventAlbumsManager />;
    if (activeSection === 'applications') return <ApplicationsManager items={allData.applications || []} onRefresh={fetchAllCounts} />;
    if (activeSection === 'newsletter') return <NewsletterManager items={allData.newsletter || []} />;
    if (activeSection === 'payments') return <PaymentsManager />;
    if (activeSection === 'seo') return <SEOChecker allData={allData} />;
    if (activeSection === 'scheduler') return <ContentScheduler allData={allData} />;
    if (activeSection === 'import') return <BulkImport onRefresh={fetchAllCounts} />;
    if (activeSection === 'how_it_works') return <SectionEditor sectionKey="how_it_works" title="How It Works" description="3-step process shown on the homepage" fields={[]} listKey="steps" listFields={[{ key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['MousePointer2', 'CreditCard', 'BarChart2'] }]} />;
    if (activeSection === 'impact_story') return <SectionEditor sectionKey="impact_story" title="Impact Story" description="Featured case study with timeline card, hero image, and yellow stat pills" fields={[{ key: 'badge', label: 'Badge Text', type: 'text' }, { key: 'headline', label: 'Headline', type: 'text' }, { key: 'description', label: 'Story Description', type: 'textarea' }, { key: 'image', label: 'Hero Image (optional)', type: 'image', imageFolder: 'impact-story', resolution: '800×600' }, { key: 'pills', label: 'Yellow Stat Pills (e.g. ₹5,000 donated)', type: 'string-list' }, { key: 'case_ref', label: 'Case Reference', type: 'text' }, { key: 'verified_date', label: 'Verified Date', type: 'text' }]} listKey="milestones" listFields={[{ key: 'label', label: 'Label', type: 'text' }, { key: 'detail', label: 'Detail', type: 'text' }]} />;
    if (activeSection === 'cta_banner') return <SectionEditor sectionKey="cta_banner" title="CTA Banner" description="Call-to-action section with feature cards" fields={[{ key: 'badge', label: 'Badge Text', type: 'text' }, { key: 'headline', label: 'Headline', type: 'text' }, { key: 'highlight', label: 'Highlighted Word(s)', type: 'text', placeholder: 'Part of headline to highlight in yellow' }, { key: 'subtitle', label: 'Subtitle', type: 'textarea' }]} listKey="features" listFields={[{ key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Shield', 'Clock', 'HeartHandshake'] }]} />;
    if (activeSection === 'trust_band') return <SectionEditor sectionKey="trust_band" title="Trust Band" description="Trust badges (NGO registration, security, transparency)" fields={[]} listKey="items" listFields={[{ key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['ShieldCheck', 'FileText', 'Lock', 'BarChart3'] }, { key: 'link', label: 'Link URL (optional)', type: 'text' }]} />;
    if (activeSection === 'analytics_section') return <SectionEditor sectionKey="analytics" title="Analytics Infographic" description="Chart data, donut value, sidebar stats, and monthly bars" fields={[{ key: 'section_badge', label: 'Badge Text', type: 'text' }, { key: 'section_title', label: 'Title', type: 'text' }, { key: 'section_subtitle', label: 'Subtitle', type: 'textarea' }, { key: 'chart_title', label: 'Chart Title', type: 'text' }, { key: 'donut_value', label: 'Donut % Value', type: 'number' }, { key: 'donut_label', label: 'Donut Label', type: 'text' }, { key: 'donut_desc', label: 'Donut Description', type: 'textarea' }]} listKey="chart_data" listFields={[{ key: 'month', label: 'Month (e.g. Jan)', type: 'text' }, { key: 'medical', label: 'Medical Value', type: 'number' }, { key: 'education', label: 'Education Value', type: 'number' }]} />;
    if (activeSection === 'analytics_sidebar') return <SectionEditor sectionKey="analytics" title="Analytics — Sidebar Stats" description="The four stat cards next to the chart (uses same record as Analytics)" fields={[]} listKey="sidebar_stats" listFields={[{ key: 'label', label: 'Label', type: 'text' }, { key: 'value', label: 'Value', type: 'number' }, { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Heart', 'GraduationCap', 'Users', 'TrendingUp'] }, { key: 'color', label: 'Color CSS', type: 'text', placeholder: 'var(--teal)' }]} />;
    if (activeSection === 'hero') return <SectionEditor
      sectionKey="brand"
      title="Hero & Logo Name"
      description="The words that sit with the animated logo on the home page. The name and the line below it also appear beside the logo in the top menu."
      fields={[
        { key: 'name', label: 'Organisation Name', type: 'text', placeholder: 'Ascension Group' },
        { key: 'descriptor', label: 'Line Below the Name', type: 'text', placeholder: 'Social Welfare Society' },
        { key: 'location', label: 'Location (home page only)', type: 'text', placeholder: 'Kolkata' },
      ]}
    />;
    if (activeSection === 'feature_flags') return <SectionEditor
      sectionKey="feature_flags"
      title="GoldenAge Care — On / Off"
      description="Show or hide GoldenAge Care across the whole website with one switch. Nothing is deleted while it is hidden, so you can switch it on whenever you are ready and everything returns exactly as it was."
      fields={[{
        key: 'goldenage_enabled',
        label: 'GoldenAge Care programme',
        type: 'boolean',
        onLabel: 'Visible to visitors',
        offLabel: 'Hidden from visitors',
        hint: 'When hidden: the GoldenAge Care links disappear from the top menu, the footer, the phone bottom bar, search and the donate pop-up; the programme card drops off the home page and the Initiatives page; its questions leave the FAQ and its name is taken out of page text; and /register-parent sends visitors to the home page. Your saved content, registrations and payments are untouched. You can still open the page from here with Preview while it is hidden.',
      }]}
    />;
    if (activeSection === 'register_parent') return <SectionEditor
      sectionKey="register_parent"
      title="GoldenAge Care — Registration Page"
      description="Org header, hero, 3-step wizard copy, plans, services, contact numbers"
      fields={[
        { key: 'org_name', label: 'Organisation Name', type: 'text' },
        { key: 'org_tagline', label: 'Organisation Tagline', type: 'text' },
        { key: 'reg_no', label: 'Registration Number', type: 'text' },
        { key: 'hero_title', label: 'Hero Title', type: 'text' },
        { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'step1_title', label: 'Step 1 — Heading', type: 'text' },
        { key: 'step1_trust_badge', label: 'Step 1 — Trust Badge', type: 'textarea' },
        { key: 'step2_title', label: 'Step 2 — Heading', type: 'text' },
        { key: 'step2_subtitle', label: 'Step 2 — Subtitle', type: 'textarea' },
        { key: 'document_hint', label: 'Document Upload Hint', type: 'text' },
        { key: 'step3_title', label: 'Step 3 — Heading', type: 'text' },
        { key: 'step3_subtitle', label: 'Step 3 — Subtitle', type: 'textarea' },
        { key: 'services_title', label: 'Services — Section Label', type: 'text' },
        { key: 'contact_label', label: 'Contact Numbers — Section Label', type: 'text' },
        { key: 'pay_button_label', label: 'Pay Button Label', type: 'text' },
        { key: 'pay_button_loading', label: 'Pay Button — Loading Text', type: 'text' },
        { key: 'payment_disclaimer', label: 'Payment Disclaimer', type: 'textarea' },
        { key: 'back_label', label: 'Back Button Label', type: 'text' },
        { key: 'continue_label', label: 'Continue Button Label', type: 'text' },
        { key: 'validation_error', label: 'Validation Error Toast', type: 'text' },
        { key: 'checkout_error', label: 'Checkout Error Toast', type: 'text' },
        { key: 'contact_numbers', label: 'Contact Numbers (24×7)', type: 'string-list' },
      ]}
      listKey="steps"
      listFields={[
        { key: 'label', label: 'Step Label', type: 'text' },
        { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['User', 'IdCard', 'CreditCard', 'Heart', 'FileText'] },
      ]}
      extraLists={[
        { listKey: 'plans', label: 'Registration Plans', listFields: [
          { key: 'key', label: 'Plan Key (unique, e.g. 6m)', type: 'text' },
          { key: 'label', label: 'Plan Label', type: 'text' },
          { key: 'amount', label: 'Amount (₹)', type: 'number' },
          { key: 'tagline', label: 'Tagline', type: 'text' },
          { key: 'highlight', label: 'Highlight (1 = Recommended badge, 0 = no)', type: 'number' },
        ] },
        { listKey: 'services', label: 'Services Included', listFields: [
          { key: 'label', label: 'Patient Type', type: 'text' },
          { key: 'flow', label: 'Service Flow (e.g. Pickup → Doctor → Drop)', type: 'text' },
        ] },
      ]}
    />;
    if (activeSection === 'scrolling_stories') return <SectionEditor sectionKey="scrolling_stories" title="Scrolling Stories Strip" description="Animated marquee pills on the homepage" fields={[]} listKey="pills" listFields={[{ key: 'name', label: 'Name', type: 'text', placeholder: 'Kalinda, 8' }, { key: 'text', label: 'Text', type: 'text', placeholder: 'got school books' }, { key: 'category', label: 'Category', type: 'text', placeholder: 'education, medical, elderly, child, hospital' }]} />;
    if (activeSection === 'about_mission') return <SectionEditor sectionKey="about_mission" title="About — Mission" description="Mission label, quote, body paragraphs, and founder block" fields={[{ key: 'mission_label', label: 'Section Label', type: 'text' }, { key: 'mission_quote', label: 'Mission Quote', type: 'textarea' }, { key: 'body_p1', label: 'Body Paragraph 1', type: 'textarea' }, { key: 'body_p2', label: 'Body Paragraph 2', type: 'textarea' }, { key: 'founder_initial', label: 'Founder Initial', type: 'text' }, { key: 'founder_name', label: 'Founder Name', type: 'text' }, { key: 'founder_role', label: 'Founder Role', type: 'text' }]} />;
    if (activeSection === 'about_values') return <SectionEditor sectionKey="about_values" title="About — Core Values" description="Three value cards with icon, title, description" fields={[]} listKey="items" listFields={[{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Heart', 'Target', 'Eye'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }]} />;
    if (activeSection === 'about_counters') return <SectionEditor sectionKey="about_counters" title="About — Counter Band" description="Big numbers band on the About page" fields={[]} listKey="items" listFields={[{ key: 'value', label: 'Value (e.g. 2,400+)', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }]} />;
    if (activeSection === 'about_timeline') return <SectionEditor sectionKey="about_timeline" title="About — Journey Timeline" description="Year-by-year milestones" fields={[]} listKey="items" listFields={[{ key: 'year', label: 'Year', type: 'text' }, { key: 'event', label: 'Event Description', type: 'textarea' }]} />;
    if (activeSection === 'about_docs') return <SectionEditor sectionKey="about_docs" title="About — Legal Documents" description="Compliance & transparency document tiles" fields={[]} listKey="items" listFields={[{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Building2', 'FileCheck', 'Award', 'Globe'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'detail', label: 'Detail', type: 'text' }, { key: 'sub', label: 'Sub-text', type: 'text' }, { key: 'url', label: 'Document Link (optional)', type: 'text' }]} />;
    if (activeSection === 'about_cta') return <SectionEditor sectionKey="about_cta" title="About — Final CTA" description="Closing call-to-action band on the About page" fields={[{ key: 'heading', label: 'Heading', type: 'text' }, { key: 'subtitle', label: 'Subtitle', type: 'textarea' }, { key: 'primary_label', label: 'Primary Button Label', type: 'text' }, { key: 'primary_link', label: 'Primary Button Link', type: 'text' }, { key: 'secondary_label', label: 'Secondary Button Label', type: 'text' }, { key: 'secondary_link', label: 'Secondary Button Link', type: 'text' }]} />;
    if (activeSection === 'updates_page') return <SectionEditor
      sectionKey="updates_page"
      title="Updates Page — Subscribe Cards"
      description="Email + WhatsApp subscribe card copy and the 'Recent Updates' section heading."
      fields={[
        { key: 'email_heading', label: 'Email Card Heading', type: 'text' },
        { key: 'email_subtitle', label: 'Email Card Subtitle', type: 'textarea' },
        { key: 'subscribers_label', label: 'Subscribers Footer Label', type: 'text' },
        { key: 'whatsapp_heading', label: 'WhatsApp Card Heading', type: 'text' },
        { key: 'whatsapp_subtitle', label: 'WhatsApp Card Subtitle', type: 'textarea' },
        { key: 'whatsapp_phone', label: 'WhatsApp Number (with country code)', type: 'text' },
        { key: 'recent_label', label: 'Recent Updates — Eyebrow', type: 'text' },
        { key: 'recent_heading', label: 'Recent Updates — Heading', type: 'text' },
      ]}
      listKey="email_perks"
      listFields={[{ key: 'value', label: 'Email Perk Bullet', type: 'text' }]}
    />;
    if (activeSection === 'donate_medical') return <SectionEditor sectionKey="donate_medical" title="Donate — Medical Tiers" description="The preset amounts on /donate/medical. The ₹ label is generated from the number, so only type the amount and what it funds. Leave the list empty to fall back to the built-in tiers." fields={[{ key: 'safety_heading', label: 'Side panel — Heading', type: 'text' }, { key: 'safety_points', label: 'Side panel — Points (press Enter to add)', type: 'string-list' }, { key: 'campaign_name', label: 'Campaign — Name (leave empty for no campaign)', type: 'text' }, { key: 'campaign_goal', label: 'Campaign — Goal (₹)', type: 'number' }, { key: 'campaign_raised', label: 'Campaign — Raised So Far (₹)', type: 'number' }, { key: 'campaign_deadline', label: 'Campaign — Last Day (YYYY-MM-DD, optional)', type: 'text' }]} listKey="tiers" listFields={[{ key: 'value', label: 'Amount (₹, numbers only)', type: 'number' }, { key: 'impact', label: 'What it funds (shown under the amount)', type: 'textarea' }]} />;
    if (activeSection === 'donate_education') return <SectionEditor sectionKey="donate_education" title="Donate — Education Tiers" description="The preset amounts on /donate/education. The ₹ label is generated from the number, so only type the amount and what it funds. Leave the list empty to fall back to the built-in tiers." fields={[{ key: 'safety_heading', label: 'Side panel — Heading', type: 'text' }, { key: 'safety_points', label: 'Side panel — Points (press Enter to add)', type: 'string-list' }, { key: 'campaign_name', label: 'Campaign — Name (leave empty for no campaign)', type: 'text' }, { key: 'campaign_goal', label: 'Campaign — Goal (₹)', type: 'number' }, { key: 'campaign_raised', label: 'Campaign — Raised So Far (₹)', type: 'number' }, { key: 'campaign_deadline', label: 'Campaign — Last Day (YYYY-MM-DD, optional)', type: 'text' }]} listKey="tiers" listFields={[{ key: 'value', label: 'Amount (₹, numbers only)', type: 'number' }, { key: 'impact', label: 'What it funds (shown under the amount)', type: 'textarea' }]} />;
    if (activeSection === 'medical_page') return <SectionEditor sectionKey="medical_page" title="Medical Aid Page" description="Intro, benefit cards, helpline, and 'what we cover' list" fields={[{ key: 'intro', label: 'Intro Paragraph', type: 'textarea' }, { key: 'cta_label', label: 'Donate Button Label', type: 'text' }, { key: 'apply_label', label: 'Apply Section Label', type: 'text' }, { key: 'apply_heading', label: 'Apply Heading', type: 'text' }, { key: 'apply_body', label: 'Apply Body', type: 'textarea' }, { key: 'helpline_phone', label: 'Helpline Phone (empty = the one in Site Settings)', type: 'text' }, { key: 'covers_heading', label: '"What we cover" Heading', type: 'text' }, { key: 'covers', label: 'What We Cover (items)', type: 'string-list' }]} listKey="benefits" listFields={[{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Stethoscope', 'Pill', 'Users', 'Heart'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }]} />;
    if (activeSection === 'education_page') return <SectionEditor sectionKey="education_page" title="Education Support Page" description="Intro, benefit cards, helpline, and 'what we cover' list" fields={[{ key: 'intro', label: 'Intro Paragraph', type: 'textarea' }, { key: 'cta_label', label: 'Donate Button Label', type: 'text' }, { key: 'apply_label', label: 'Apply Section Label', type: 'text' }, { key: 'apply_heading', label: 'Apply Heading', type: 'text' }, { key: 'apply_body', label: 'Apply Body', type: 'textarea' }, { key: 'helpline_phone', label: 'Helpline Phone', type: 'text' }, { key: 'covers_heading', label: '"What we cover" Heading', type: 'text' }, { key: 'covers', label: 'What We Cover (items)', type: 'string-list' }]} listKey="benefits" listFields={[{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['GraduationCap', 'Library', 'BookOpen', 'Monitor'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }]} />;
    if (activeSection === 'donor_wall') return <SectionEditor
      sectionKey="donor_wall"
      title="Donor Wall Page"
      description="Filter chips, summary KPI cards, and footer counter copy."
      fields={[
        { key: 'filters', label: 'Filter Chips (e.g. All, Medical Aid)', type: 'string-list' },
        { key: 'footer_count', label: 'Footer Count (e.g. 2,847)', type: 'text' },
        { key: 'footer_text', label: 'Footer Text (after the count)', type: 'text' },
      ]}
      listKey="summary_stats"
      listFields={[
        { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Users', 'TrendingUp', 'Heart'] },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'value', label: 'Value', type: 'text' },
        { key: 'color', label: 'Accent Color (var(--teal), var(--yellow), var(--purple))', type: 'text' },
      ]}
    />;
    if (activeSection === 'volunteer_portal') return <SectionEditor
      sectionKey="volunteer_portal"
      title="Volunteer Portal Page"
      description="Profile-lookup card, certificate-request card, and helper/error copy."
      fields={[
        { key: 'card_heading', label: 'Lookup Card Heading', type: 'text' },
        { key: 'card_subheading', label: 'Lookup Card Subheading', type: 'text' },
        { key: 'input_placeholder', label: 'Input Placeholder', type: 'text' },
        { key: 'helper_text', label: 'Helper Text (under input)', type: 'text' },
        { key: 'error_text', label: 'Not-Found Error Text', type: 'textarea' },
        { key: 'cert_heading', label: 'Certificate Card Heading', type: 'text' },
        { key: 'cert_body', label: 'Certificate Card Body', type: 'textarea' },
        { key: 'cert_button', label: 'Certificate Button Label', type: 'text' },
      ]}
    />;
    if (activeSection === 'impact_report') return <SectionEditor
      sectionKey="impact_report"
      title="Impact Report Page"
      description="Cover, year-in-numbers, medical / education stripes, geographic reach, story, finances, and final CTA."
      fields={[
        { key: 'cover_label', label: 'Cover — Eyebrow Label', type: 'text' },
        { key: 'cover_title_top', label: 'Cover — Title Top Line', type: 'text' },
        { key: 'cover_title_bottom', label: 'Cover — Title Bottom Line', type: 'text' },
        { key: 'cover_subtitle', label: 'Cover — Subtitle', type: 'textarea' },
        { key: 'numbers_label', label: 'Numbers — Eyebrow Label', type: 'text' },
        { key: 'medical_label', label: 'Medical — Eyebrow', type: 'text' },
        { key: 'medical_heading', label: 'Medical — Heading', type: 'text' },
        { key: 'education_label', label: 'Education — Eyebrow', type: 'text' },
        { key: 'education_heading', label: 'Education — Heading', type: 'text' },
        { key: 'reach_label', label: 'Reach — Eyebrow', type: 'text' },
        { key: 'reach_heading', label: 'Reach — Heading', type: 'text' },
        { key: 'reach_subtitle', label: 'Reach — Subtitle', type: 'textarea' },
        { key: 'story_quote', label: 'Story — Quote', type: 'textarea' },
        { key: 'story_name', label: 'Story — Name', type: 'text' },
        { key: 'story_role', label: 'Story — Role', type: 'text' },
        { key: 'story_link', label: 'Story — Read More Link', type: 'text' },
        { key: 'finances_label', label: 'Finances — Eyebrow', type: 'text' },
        { key: 'finances_heading', label: 'Finances — Heading', type: 'text' },
        { key: 'finances_total', label: 'Finances — Total (e.g. ₹48.4L)', type: 'text' },
        { key: 'finances_total_label', label: 'Finances — Total Label', type: 'text' },
        { key: 'cta_heading_left', label: 'CTA — Heading Left', type: 'text' },
        { key: 'cta_heading_right', label: 'CTA — Heading Right (highlighted)', type: 'text' },
        { key: 'cta_subtitle', label: 'CTA — Subtitle', type: 'textarea' },
        { key: 'cta_button', label: 'CTA — Button Label', type: 'text' },
      ]}
      listKey="medical_rows"
      listFields={[
        { key: 'num', label: 'Number (e.g. 847)', type: 'text' },
        { key: 'desc', label: 'Description', type: 'text' },
      ]}
      extraLists={[
        { listKey: 'education_rows', label: 'Education — Figures', listFields: [{ key: 'num', label: 'Number (e.g. 124)', type: 'text' }, { key: 'desc', label: 'Description', type: 'text' }] },
        { listKey: 'finances_rows', label: 'Finances — Breakdown', listFields: [{ key: 'label', label: 'Label', type: 'text' }, { key: 'pct', label: 'Percent', type: 'number' }, { key: 'amount', label: 'Amount (e.g. ₹5.8L)', type: 'text' }] },
        { listKey: 'reach_cities', label: 'Reach — Places on the Map', listFields: [{ key: 'city', label: 'Place', type: 'text' }, { key: 'count', label: 'Count', type: 'text' }, { key: 'x', label: 'Across (0–100)', type: 'number' }, { key: 'y', label: 'Down (0–100)', type: 'number' }, { key: 'size', label: 'Dot Size (8–16)', type: 'number' }] },
      ]}
    />;
    if (activeSection === 'footer') return <SectionEditor sectionKey="footer" title="Footer Content" description="Brand tagline, newsletter copy, link columns, impact snapshot, and legal links. Social URLs + contact info live in Site Settings." fields={[{ key: 'brand_tagline', label: 'Brand Tagline (under logo)', type: 'textarea' }, { key: 'newsletter_heading', label: 'Newsletter Heading', type: 'text' }, { key: 'newsletter_subtitle', label: 'Newsletter Subtitle', type: 'text' }, { key: 'copyright_suffix', label: 'Copyright Suffix (e.g. "Built with")', type: 'text' }]} listKey="impact_stats" listFields={[{ key: 'value', label: 'Value (e.g. 2,400+)', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }]} />;
    if (activeSection === 'contact_page') return <SectionEditor
      sectionKey="contact_page"
      title="Contact Page"
      description="Hero, form fields, contact info card, volunteer roles, FAQ help text, and submission success message."
      fields={[
        { key: 'hero_label', label: 'Hero Eyebrow Label', type: 'text' },
        { key: 'hero_title', label: 'Hero Title', type: 'text' },
        { key: 'form_heading', label: 'Form Heading', type: 'text' },
        { key: 'form_subtitle', label: 'Form Subtitle', type: 'text' },
        { key: 'form_name_label', label: 'Form — Name Label', type: 'text' },
        { key: 'form_name_placeholder', label: 'Form — Name Placeholder', type: 'text' },
        { key: 'form_email_label', label: 'Form — Email Label', type: 'text' },
        { key: 'form_email_placeholder', label: 'Form — Email Placeholder', type: 'text' },
        { key: 'form_subject_label', label: 'Form — Subject Label', type: 'text' },
        { key: 'form_message_label', label: 'Form — Message Label', type: 'text' },
        { key: 'form_message_placeholder', label: 'Form — Message Placeholder', type: 'text' },
        { key: 'form_submit_label', label: 'Form — Submit Button', type: 'text' },
        { key: 'success_message', label: 'Submission Success Message', type: 'textarea' },
        { key: 'faq_heading', label: 'FAQ Section Heading', type: 'text' },
        { key: 'subjects', label: 'Subject Options (press Enter to add)', type: 'string-list' },
        { key: 'info_heading', label: 'Info Card Heading', type: 'text' },
        { key: 'info_address', label: 'Address (empty = the one in Site Settings)', type: 'text' },
        { key: 'info_phone', label: 'Phone (empty = the one in Site Settings)', type: 'text' },
        { key: 'info_email', label: 'Email (empty = the one in Site Settings)', type: 'text' },
        { key: 'info_hours', label: 'Office Hours', type: 'text' },
        { key: 'volunteer_label', label: 'Volunteer Eyebrow', type: 'text' },
        { key: 'volunteer_heading', label: 'Volunteer Heading', type: 'text' },
      ]}
      listKey="volunteer_roles"
      listFields={[
        { key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Heart', 'BookOpen', 'Users', 'Wrench'] },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'desc', label: 'Description', type: 'textarea' },
        { key: 'color', label: 'Accent Color (var(--teal), var(--purple), var(--teal-dark), var(--beige))', type: 'text' },
      ]}
      extraLists={[
        {
          listKey: 'faq_items',
          label: 'FAQ — Help Text',
          listFields: [
            { key: 'q', label: 'Question', type: 'text' },
            { key: 'a', label: 'Answer', type: 'textarea' },
          ],
        },
      ]}
    />;
    if (activeSection === 'transparency_page') return <SectionEditor
      sectionKey="transparency_page"
      title="Transparency Page"
      description="Page text, figures, quarterly accounts and registrations. A section with an empty list is hidden on the site."
      fields={[
        { key: 'hero_label', label: 'Hero Eyebrow Label', type: 'text' },
        { key: 'hero_title', label: 'Hero Title', type: 'text' },
        { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'allocation_label', label: 'Allocation — Eyebrow', type: 'text' },
        { key: 'allocation_heading', label: 'Allocation — Heading', type: 'text' },
        { key: 'allocation_intro', label: 'Allocation — Intro Paragraph', type: 'textarea' },
        { key: 'quarters_heading', label: 'Income and Spending — Heading', type: 'text' },
        { key: 'quarters_note', label: 'Income and Spending — Note', type: 'textarea' },
        { key: 'gateways_heading', label: 'Causes — Heading', type: 'text' },
        { key: 'gateways_intro', label: 'Causes — Intro', type: 'textarea' },
        { key: 'compliance_heading', label: 'Registrations — Heading', type: 'text' },
        { key: 'compliance_intro', label: 'Registrations — Intro', type: 'textarea' },
      ]}
      extraLists={[
        { listKey: 'headline', label: 'Headline Figures', listFields: [{ key: 'value', label: 'Value (e.g. ₹19.5L)', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }, { key: 'sub', label: 'Sub-text', type: 'text' }] },
        { listKey: 'allocation', label: 'Allocation — Shares', listFields: [{ key: 'label', label: 'Label', type: 'text' }, { key: 'pct', label: 'Percent', type: 'number' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'color', label: 'Accent Color (var(--teal), var(--purple), var(--beige), var(--yellow))', type: 'text' }] },
        { listKey: 'quarters', label: 'Income and Spending — Quarters', listFields: [{ key: 'q', label: 'Quarter (e.g. Q1 2026)', type: 'text' }, { key: 'income', label: 'Income (₹)', type: 'number' }, { key: 'expenditure', label: 'Expenditure (₹)', type: 'number' }, { key: 'surplus', label: 'Surplus (₹)', type: 'number' }, { key: 'pct', label: 'Percent to Programmes', type: 'number' }] },
        { listKey: 'gateways', label: 'Causes', listFields: [{ key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'badge', label: 'Badge', type: 'text' }, { key: 'color', label: 'Accent Color (var(--teal), var(--purple), var(--beige), var(--yellow))', type: 'text' }] },
        { listKey: 'compliance', label: 'Registrations and Audits', listFields: [{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['FileCheck', 'Award', 'Globe', 'Shield'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }] },
      ]}
    />;
    if (activeSection === 'csr_page') return <SectionEditor
      sectionKey="csr_page"
      title="CSR Partnership Page"
      description="Page title, focus areas, form choices and the message shown after a proposal is sent."
      fields={[
        { key: 'hero_label', label: 'Hero Eyebrow Label', type: 'text' },
        { key: 'hero_title', label: 'Hero Title', type: 'text' },
        { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'badges', label: 'Badges (only what you can prove, e.g. a registration)', type: 'string-list' },
        { key: 'industries', label: 'Form — Industries', type: 'string-list' },
        { key: 'budgets', label: 'Form — Budget Ranges', type: 'string-list' },
        { key: 'timelines', label: 'Form — Timelines', type: 'string-list' },
        { key: 'success_heading', label: 'Sent — Heading', type: 'text' },
        { key: 'success_text', label: 'Sent — Message', type: 'textarea' },
      ]}
      listKey="areas"
      listFields={[{ key: 'icon', label: 'Icon', type: 'icon', iconSet: ['Heart', 'BookOpen', 'Users', 'Building'] }, { key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }, { key: 'color', label: 'Accent Color (var(--teal), var(--purple), var(--beige), var(--yellow))', type: 'text' }]}
    />;
    if (activeSection === 'cms_audit') return <CMSAuditPanel />;
    return null;
  };

  return (
    <div className={`cms-shell min-h-screen flex ${mobileOpen ? 'cms-mobile-open' : ''}`}>
      {/* Mobile backdrop */}
      <div className="cms-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 260 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="cms-sidebar flex flex-col shrink-0 sticky top-0 h-screen overflow-hidden z-20"
      >
        <div className="h-12 flex items-center justify-between px-3 border-b border-border">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center"><Database size={12} className="text-primary-foreground" /></div>
              <span className="font-semibold text-[13px] text-foreground tracking-tight">AGSWS</span>
              <span className="cms-kbd">CMS</span>
            </div>
          )}
          {collapsed && <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center mx-auto"><Database size={12} className="text-primary-foreground" /></div>}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 rounded-md hover:bg-muted transition-colors text-muted-foreground"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
            <button onClick={() => setCollapsed(!collapsed)} className={`hidden lg:inline-flex p-1 rounded-md hover:bg-muted transition-colors text-muted-foreground ${collapsed ? 'mx-auto mt-2' : ''}`}>
              {collapsed ? <PanelLeft size={14} /> : <PanelLeftClose size={14} />}
            </button>
          </div>
        </div>

        {/* Sidebar search */}
        {!collapsed && (
          <div className="px-3 py-2.5 border-b border-border">
            <div className="relative">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search…"
                className="no-float w-full h-7 pl-6 pr-12 rounded-md border border-border bg-background text-[12px] focus:outline-none"
              />
              <span className="cms-kbd absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline">⌘K</span>
            </div>
          </div>
        )}

        <nav className="flex-1 min-h-0 py-2 overflow-y-auto overscroll-contain px-2">
          {(() => {
            // Render grouped (Linear/Notion style). When the user is searching
            // we collapse to a flat list to keep matches scannable.
            const renderItem = (section: any) => {
              const isActive = activeSection === section.id;
              const showBadge =
                !section.singleRow && !section.isOverview && !section.isCustom &&
                counts[section.id] !== undefined;
              return (
                <button
                  key={section.id}
                  onClick={() => { setActiveSection(section.id); setMobileOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium transition-colors ${
                    isActive
                      ? 'cms-nav-active'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                  }`}
                  title={collapsed ? section.label : undefined}
                >
                  {section.icon && <section.icon size={14} className="shrink-0" strokeWidth={1.75} />}
                  {!collapsed && (
                    <>
                      <span className="truncate flex-1 text-left">{section.label}</span>
                      {showBadge && (
                        <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                          {counts[section.id]}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            };

            if (sidebarSearch || collapsed) {
              return <div className="space-y-0.5">{filteredSections.map(renderItem)}</div>;
            }

            const groupOrder = ['Workspace', 'Homepage', 'Content', 'Organisation', 'Operations', 'Pages', 'Settings'];
            return groupOrder.map((g) => {
              const items = sections.filter((s: any) => s.group === g);
              if (!items.length) return null;
              return (
                <div key={g} className="mb-1">
                  <p className="cms-nav-group-label">{g}</p>
                  <div className="space-y-0.5">{items.map(renderItem)}</div>
                </div>
              );
            });
          })()}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          {!collapsed && (
            <p className="text-[10px] text-muted-foreground px-2 mb-1">
              Last sync: {lastRefresh.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
          <button onClick={fetchAllCounts} className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${collapsed ? 'justify-center' : ''}`}>
            <RefreshCw size={13} strokeWidth={1.75} />
            {!collapsed && 'Refresh Data'}
          </button>
          <button onClick={handleSignOut} className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12px] font-medium text-muted-foreground hover:bg-destructive/5 hover:text-destructive transition-colors ${collapsed ? 'justify-center' : ''}`}>
            <LogOut size={13} strokeWidth={1.75} />
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="cms-topbar flex items-center justify-between px-5 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="cms-mobile-trigger items-center justify-center w-9 h-9 -ml-1 rounded-lg hover:bg-muted text-foreground"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            {(currentSection as any).group && (
              <>
                <span className="hidden sm:inline">{(currentSection as any).group}</span>
                <span className="hidden sm:inline cms-breadcrumb-sep">/</span>
              </>
            )}
            <span className="text-foreground font-semibold text-[13px] sm:text-[13px] truncate" style={{ fontFamily: 'Sora, sans-serif' }}>{currentSection.label}</span>
            {currentSection.table && (
              <span className="cms-kbd ml-2 hidden md:inline">{currentSection.table}</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/?preview=1"
              target="_blank"
              rel="noopener"
              title="Open the live site with drafts and unpublished items visible"
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-semibold text-white hover:opacity-90 transition-opacity shadow-sm"
              style={{ background: 'linear-gradient(135deg, #1F9AA8, #197F8A)' }}
            >
              <Eye size={13} /> <span className="hidden sm:inline">Preview Site</span>
            </a>
            {previewUrls[activeSection] && (
              <a
                href={`${previewUrls[activeSection]}${previewUrls[activeSection].includes('?') ? '&' : '?'}preview=1`}
                target="_blank"
                rel="noopener"
                title="Open this page with drafts and unpublished items visible"
                className="hidden md:flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <Eye size={13} /> Preview Page
              </a>
            )}
            {!currentSection.isOverview && !currentSection.singleRow && !currentSection.isCustom && allData[activeSection]?.length > 0 && (
              <button onClick={() => exportToCSV(allData[activeSection], activeSection)} className="hidden sm:flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                <Download size={13} /> Export
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-7 overflow-auto bg-background">
          <motion.div key={activeSection} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {currentSection.isOverview ? (
              <OverviewDashboard counts={counts} allData={allData} onNavigate={setActiveSection} />
            ) : currentSection.isCustom ? (
              renderCustomSection()
            ) : (
              <CMSContentEditor table={currentSection.table} title={currentSection.label} fields={currentSection.fields} singleRow={currentSection.singleRow} />
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
