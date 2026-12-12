export const BRAND_CONFIG = {
  name: 'TenderSetu',
  fullTitle: 'Tender and Quotation as a Service',
  tagline: 'Never miss a relevant tender. Never overlook an eligibility condition. Never forget a submission deadline.',
  defaultSupplierState: 'West Bengal',
  gstRatePct: 18
};

/**
 * Resolves the Google Apps Script Web App URL.
 * Priority: VITE_GAS_API_URL env var -> optional runtime override saved in browser storage.
 */
export function getGasApiUrl(): string {
  const envUrl = (import.meta.env.VITE_GAS_API_URL || '').trim();
  if (envUrl) return envUrl;
  try {
    return (localStorage.getItem('tendersetu_gas_url') || '').trim();
  } catch {
    return '';
  }
}

export function setRuntimeGasApiUrl(url: string): void {
  try {
    const clean = url.trim();
    if (clean) localStorage.setItem('tendersetu_gas_url', clean);
    else localStorage.removeItem('tendersetu_gas_url');
  } catch {
    // Ignore storage errors
  }
}

export const INDIAN_STATES = [
  'All India',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi NCR',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export const PROCUREMENT_CATEGORIES = [
  'Industrial Machinery & Pumps',
  'Civil & Infrastructure Works',
  'Electrical & Solar EPC',
  'IT Hardware & Software Services',
  'Medical & Laboratory Equipment',
  'Chemicals, Oils & Consumables',
  'Facility, Security & Manpower',
  'Transport & Logistics',
  'Marine, Defence & Heavy Engineering',
  'General Goods & Services'
];

export const DOCUMENT_TYPES = [
  { code: 'GST', label: 'GST Registration Certificate' },
  { code: 'PAN', label: 'Company PAN Card' },
  { code: 'MSME', label: 'Udyam / MSME Registration' },
  { code: 'ISO', label: 'ISO / Quality Certification' },
  { code: 'TURNOVER', label: 'CA Audited Turnover Certificate / ITR' },
  { code: 'WORK_ORDER', label: 'Past Work Order & Completion Certificate' },
  { code: 'EMD_EXEMPTION', label: 'EMD Exemption / NSIC Certificate' },
  { code: 'OTHER', label: 'Other Compliance Document' }
];

export const BID_STAGE_META = [
  { code: 'INTERESTED', label: 'Interested', color: 'slate' },
  { code: 'UNDER_REVIEW', label: 'Under Review', color: 'amber' },
  { code: 'PREPARING', label: 'Preparing Bid', color: 'blue' },
  { code: 'SUBMITTED', label: 'Submitted', color: 'indigo' },
  { code: 'WON', label: 'Won', color: 'emerald' },
  { code: 'LOST', label: 'Lost', color: 'rose' }
] as const;

export const PORTAL_COVERAGE = [
  {
    name: 'Central Public Procurement Portal (CPPP)',
    priority: 'Priority 1',
    scope: 'Central ministries, departments, CPSEs, tender notices & corrigenda',
    method: 'Official XML / Metadata Feeds & Alert Parsing'
  },
  {
    name: 'Government e-Marketplace (GeM)',
    priority: 'Priority 1',
    scope: 'Product & service bids, global tender enquiries, bid amendments',
    method: 'Authorized API / Feed Connectors & Alert Parsing'
  },
  {
    name: 'NIC GePNIC Portals',
    priority: 'Priority 1',
    scope: 'Central & state e-procurement infrastructure for goods, works & services',
    method: 'Official Alert Email Ingestion & Configurable Feeds'
  },
  {
    name: 'State Government Tender Portals',
    priority: 'Priority 2',
    scope: 'West Bengal, Maharashtra, Kerala, Tamil Nadu, Madhya Pradesh, Uttar Pradesh & NIC Directory',
    method: 'State Connector Architecture & Curated Ingestion'
  },
  {
    name: 'PSU & Specialized Procurement',
    priority: 'Priority 2',
    scope: 'Indian Oil (IOCL), Coal India, BHEL, GRSE, PMGSY Rural Roads',
    method: 'Configurable Source Connectors & CSV/PDF Intake'
  },
  {
    name: 'Private Enterprise & Direct RFQs',
    priority: 'Included',
    scope: 'Private EPC subcontracts, OEM vendor enquiries & direct buyer RFQs',
    method: 'Direct Customer & Admin Intake'
  }
];

export const CORE_12_MODULES = [
  {
    id: 1,
    name: 'Tender Hunter',
    category: 'Discovery',
    description: 'Scheduled discovery across connected CPPP, GeM, State, PSU, and private procurement feeds plus official alert email parsing.'
  },
  {
    id: 2,
    name: 'Tender Aggregator',
    category: 'Discovery',
    description: 'Consolidates scattered procurement notices into one normalized, searchable, filterable database.'
  },
  {
    id: 3,
    name: 'Duplicate Detector',
    category: 'Intelligence',
    description: 'Identifies identical tenders cross-posted across multiple portals and links them to a single Master Tender.'
  },
  {
    id: 4,
    name: 'AI Tender Reader',
    category: 'AI Engine',
    description: 'Extracts scope, technical specs, turnover limits, EMD, mandatory documents, and risk clauses from PDFs using Gemini.'
  },
  {
    id: 5,
    name: 'Eligibility Checker',
    category: 'Compliance',
    description: 'Compares tender thresholds against your company profile & vault documents, flagging gaps and requiring human sign-off.'
  },
  {
    id: 6,
    name: 'Opportunity Scoring',
    category: 'Intelligence',
    description: 'Transparent 0–100 deterministic ranking based on category, geography, eligibility readiness, and deadline feasibility.'
  },
  {
    id: 7,
    name: 'Corrigendum Monitor',
    category: 'Monitoring',
    description: 'Detects date extensions, specification amendments, and cancellations early and alerts affected bidders.'
  },
  {
    id: 8,
    name: 'Document Manager',
    category: 'Compliance',
    description: 'Centralized Google Drive vault for GST, PAN, Udyam/MSME, ISO, turnover certificates, and expiry alerts.'
  },
  {
    id: 9,
    name: 'Quotation Generator',
    category: 'Execution',
    description: 'Builds draft technical and commercial quotations with deterministic CGST/SGST/IGST math and Google Docs PDF export.'
  },
  {
    id: 10,
    name: 'Deadline Manager',
    category: 'Monitoring',
    description: 'Automated T-10, T-5, T-48h, and T-24h reminders plus .ics downloads and Google Calendar links.'
  },
  {
    id: 11,
    name: 'Bid Management',
    category: 'Execution',
    description: 'Track opportunities across Interested, Under Review, Preparing, Submitted, Won, and Lost stages.'
  },
  {
    id: 12,
    name: 'Performance Analytics',
    category: 'Analytics',
    description: 'Measure participation volume, win/loss conversion rates, quoted vs. won values, and pipeline health.'
  }
];

export const FALLBACK_SERVICE_CATALOG = [
  {
    service_code: 'TRIAL',
    service_name: '14-Day Guided Trial',
    service_type: 'SUBSCRIPTION',
    billing_cycle: '14_DAYS',
    price_inr: 0,
    gst_rate_pct: 18,
    ai_quota_monthly: 5,
    seat_limit: 1,
    doc_vault_limit_mb: 25,
    api_access_enabled: false,
    summary: 'Evaluate automated tender discovery and AI eligibility checks on your business profile.',
    features_json: JSON.stringify([
      'Matched tenders from connected sources',
      '5 AI Tender Reader extractions',
      '6-point Eligibility Checklist preview',
      '14-day Deadline Alerts'
    ]),
    suitability: 'New businesses testing procurement automation',
    is_active: true,
    sort_order: 1
  },
  {
    service_code: 'STARTER',
    service_name: 'Starter',
    service_type: 'SUBSCRIPTION',
    billing_cycle: 'MONTHLY',
    price_inr: 999,
    gst_rate_pct: 18,
    ai_quota_monthly: 20,
    seat_limit: 1,
    doc_vault_limit_mb: 100,
    api_access_enabled: false,
    summary: 'Essential tender alerts, compliance document vault, and deadline tracking for small suppliers.',
    features_json: JSON.stringify([
      'Daily matched tender digest',
      '20 AI Tender Reader PDF analyses/month',
      'Document expiry alerts (GST, PAN, MSME)',
      'Bid pipeline & deadline calendar sync'
    ]),
    suitability: 'Small suppliers & first-time GeM/CPPP bidders',
    is_active: true,
    sort_order: 2
  },
  {
    service_code: 'PRO',
    service_name: 'Professional',
    service_type: 'SUBSCRIPTION',
    billing_cycle: 'MONTHLY',
    price_inr: 2999,
    gst_rate_pct: 18,
    ai_quota_monthly: 75,
    seat_limit: 3,
    doc_vault_limit_mb: 500,
    api_access_enabled: false,
    summary: 'Complete bid-management suite with AI eligibility checks, corrigendum alerts, and draft quotations.',
    features_json: JSON.stringify([
      'Everything in Starter + 3 team seats',
      '75 AI Tender Reader analyses & Interactive AI Q&A',
      'Draft Technical & Commercial Quotation Generator (PDF)',
      'Real-time Corrigendum Monitor & Spec Comparison'
    ]),
    suitability: 'Contractors, manufacturers & growing SMEs',
    is_active: true,
    sort_order: 3
  },
  {
    service_code: 'BUSINESS',
    service_name: 'Business',
    service_type: 'SUBSCRIPTION',
    billing_cycle: 'MONTHLY',
    price_inr: 7999,
    gst_rate_pct: 18,
    ai_quota_monthly: 250,
    seat_limit: 10,
    doc_vault_limit_mb: 2048,
    api_access_enabled: true,
    summary: 'High-volume procurement intelligence, multi-user workflows, and authorized API access.',
    features_json: JSON.stringify([
      'Everything in Professional + 10 team seats',
      '250 AI analyses/month + priority batch processing',
      'Authorized Procurement Intelligence API access',
      'Win/Loss analytics & 2 GB compliance vault'
    ]),
    suitability: 'EPC companies, multi-state contractors & established suppliers',
    is_active: true,
    sort_order: 4
  },
  {
    service_code: 'ADDON_ANALYSIS',
    service_name: 'Specialized Tender Analysis',
    service_type: 'ADDON',
    billing_cycle: 'ONE_TIME',
    price_inr: 999,
    gst_rate_pct: 18,
    ai_quota_monthly: 0,
    seat_limit: 0,
    doc_vault_limit_mb: 0,
    api_access_enabled: false,
    summary: 'Deep human-verified compliance matrix, clause-by-clause risk review, and BOQ breakdown (₹499–₹1,999 scope-based).',
    features_json: JSON.stringify([
      'Human-verified eligibility & pre-qualification matrix',
      'Commercial risk & penalty clause flags',
      'Mandatory annexure & EMD checklist'
    ]),
    suitability: 'Complex EPC, PSU, or high-value state works tenders',
    is_active: true,
    sort_order: 5
  },
  {
    service_code: 'ADDON_BID_ASSIST',
    service_name: 'Assisted Bid Documentation',
    service_type: 'ADDON',
    billing_cycle: 'ONE_TIME',
    price_inr: 4999,
    gst_rate_pct: 18,
    ai_quota_monthly: 0,
    seat_limit: 0,
    doc_vault_limit_mb: 0,
    api_access_enabled: false,
    summary: 'Dedicated specialist assistance compiling technical forms, undertakings, and commercial bid packages (₹2,000–₹10,000 scope-based).',
    features_json: JSON.stringify([
      'Structured technical bid folder compilation',
      'Draft covering letters, declarations & deviations sheet',
      'Pre-submission compliance readiness audit'
    ]),
    suitability: 'SMEs facing tight deadlines or unfamiliar portal formats',
    is_active: true,
    sort_order: 6
  },
  {
    service_code: 'ADDON_DOC_VAULT',
    service_name: 'Premium Company Document Management',
    service_type: 'ADDON',
    billing_cycle: 'MONTHLY',
    price_inr: 499,
    gst_rate_pct: 18,
    ai_quota_monthly: 0,
    seat_limit: 0,
    doc_vault_limit_mb: 2048,
    api_access_enabled: false,
    summary: 'Extended 2 GB compliance repository with multi-stage renewal alerts and tender-ready certificate indexing.',
    features_json: JSON.stringify([
      'Additional 2 GB encrypted Drive storage',
      'Work-order & turnover certificate indexing',
      '30/15/7-day automated expiry alerts'
    ]),
    suitability: 'Firms managing large volumes of work orders and test certificates',
    is_active: true,
    sort_order: 7
  },
  {
    service_code: 'ADDON_API_ACCESS',
    service_name: 'Authorized Procurement Intelligence API',
    service_type: 'ADDON',
    billing_cycle: 'MONTHLY',
    price_inr: 2499,
    gst_rate_pct: 18,
    ai_quota_monthly: 0,
    seat_limit: 0,
    doc_vault_limit_mb: 0,
    api_access_enabled: true,
    summary: 'Programmatic JSON API key to sync matched tenders and extracted intelligence into your ERP or CRM.',
    features_json: JSON.stringify([
      'Dedicated API key with SHA-256 authentication',
      'Up to 500 read requests/day',
      'Filtered tender & corrigendum endpoints'
    ]),
    suitability: 'Enterprise ERP integrations & analytics teams',
    is_active: true,
    sort_order: 8
  }
];

export function formatInr(amount: number | string | undefined | null): string {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2
  }).format(num);
}

export function formatDateIn(iso: string | undefined | null): string {
  if (!iso) return 'To be verified';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function daysRemaining(iso: string | undefined | null): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / (24 * 3600 * 1000));
}

export function safeJsonParse<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
