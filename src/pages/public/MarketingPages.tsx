import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  Search,
  Send,
  Share2,
  ShieldCheck
} from 'lucide-react';
import {
  CORE_12_MODULES,
  INDIAN_STATES,
  PORTAL_COVERAGE,
  formatInr,
  safeJsonParse
} from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  buildEmailShareUrl,
  buildLinkedInShareUrl,
  buildWhatsAppShareUrl,
  calculateClientTaxPreview,
  callGasApi
} from '@/services/apiClient';
import { PublicLayout } from '@/components/layout/PublicLayout';
import {
  Badge,
  Button,
  Card,
  HumanReviewBanner,
  Input,
  Select,
  Textarea
} from '@/components/ui/Primitives';
import {
  CorrigendumDiffVisual,
  DocumentVaultVisual,
  PipelineArchitectureDiagram,
  QuotationMathVisual,
  SecurityArchitectureVisual,
  ServiceArchitectureVisual
} from '@/components/ui/Illustrations';

/* --------------------------- FeaturesPage ------------------------- */
export const FeaturesPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <Badge tone="blue">12 Core Automated Modules</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Complete Procurement Intelligence &amp; Bid Management
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Every repetitive task—from tender hunting and duplicate merging to PDF clause extraction,
            compliance tracking, and draft BOQ quotations—is automated inside one workspace.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_12_MODULES.map((m) => (
            <Card key={m.id}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                  #{String(m.id).padStart(2, '0')}
                </span>
                <Badge tone="slate">{m.category}</Badge>
              </div>
              <h2 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">{m.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {m.description}
              </p>
            </Card>
          ))}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <CorrigendumDiffVisual />
          <DocumentVaultVisual />
          <QuotationMathVisual />
        </div>

        <div className="mt-10">
          <HumanReviewBanner />
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={() => navigate('/register')}>
            Start 14-Day Guided Trial
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/pricing')}>
            Compare Plans &amp; Add-Ons
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
};

/* ------------------------- HowItWorksPage ------------------------- */
export const HowItWorksPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge tone="indigo">Architecture &amp; Integration</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          How TenderSetu Discovers, Analyzes &amp; Prepares Bids
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          A transparent, quota-aware Google Apps Script + Gemini pipeline built to minimize manual
          searching while preserving authorized human verification before bid commitment.
        </p>
      </div>

      <div className="mt-8">
        <PipelineArchitectureDiagram />
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          4 Compliant Government &amp; Private Integration Methods
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            {
              title: '1. Official APIs (Priority 1)',
              desc: 'Connects to authorized government procurement data APIs using secure script credentials.'
            },
            {
              title: '2. Official XML / RSS / Metadata Feeds (Priority 1)',
              desc: 'Imports published XML/RSS tender metadata feeds on scheduled Apps Script intervals.'
            },
            {
              title: '3. Official Alert Email & Public Feed Monitoring (Priority 2)',
              desc: 'Parses official tender alert emails forwarded to the system inbox and monitors permitted public endpoints while strictly respecting robots.txt and rate limits (never bypassing CAPTCHAs).'
            },
            {
              title: '4. Direct RFQ, CSV & Authorized Data Intake (Priority 2)',
              desc: 'Supports curated CSV/PDF ingestion by administrators and direct private-sector RFQ uploads by registered customers.'
            }
          ].map((m) => (
            <Card key={m.title}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{m.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Supported Procurement Ecosystem
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PORTAL_COVERAGE.map((p) => (
            <Card key={p.name} padding="sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{p.name}</h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{p.scope}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  </PublicLayout>
);

/* --------------------------- PricingPage -------------------------- */
export const PricingPage: React.FC = () => {
  const { publicCatalog, brandInfo } = useAuth();
  const navigate = useNavigate();
  const [calcState, setCalcState] = useState(brandInfo.supplierState || 'West Bengal');
  const [calcCode, setCalcCode] = useState('PRO');

  const subscriptions = publicCatalog.filter((s) => s.service_type === 'SUBSCRIPTION');
  const addons = publicCatalog.filter((s) => s.service_type === 'ADDON');
  const selectedItem = publicCatalog.find((s) => s.service_code === calcCode) || subscriptions[1] || publicCatalog[0];

  const taxPreview = calculateClientTaxPreview(
    selectedItem ? selectedItem.price_inr : 0,
    selectedItem ? selectedItem.gst_rate_pct : 18,
    brandInfo.supplierState || 'West Bengal',
    calcState
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="emerald">Proposed Pricing Tiers for Validation</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Simple SaaS Plans &amp; On-Demand Bid Services
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Zero hidden gateway surcharges. Pay via UPI/NEFT with instant GST Tax Invoice generation
            upon verification.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {subscriptions.map((plan) => {
            const features = safeJsonParse<string[]>(plan.features_json, []);
            const popular = plan.service_code === 'PRO';
            return (
              <Card
                key={plan.service_code}
                className={`flex flex-col justify-between ${
                  popular ? 'ring-2 ring-blue-600 dark:ring-blue-500' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {plan.service_name}
                    </h2>
                    {popular && <Badge tone="blue">Popular</Badge>}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{plan.suitability}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                      {formatInr(plan.price_inr)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {plan.billing_cycle === '14_DAYS' ? '/14 days' : '/month + GST'}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2">
                  <Button
                    variant={popular ? 'primary' : 'outline'}
                    className="w-full"
                    onClick={() => navigate('/register')}
                  >
                    {plan.price_inr === 0 ? 'Start Free Trial' : 'Select Plan'}
                  </Button>
                  <Link
                    to={`/services/${plan.service_code}`}
                    className="block text-center text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Specs &amp; Details &rarr;
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-14">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Value-Added Services &amp; Enterprise Add-Ons
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {addons.map((addon) => (
              <Card key={addon.service_code} className="flex flex-col justify-between">
                <div>
                  <Badge tone="indigo">{addon.billing_cycle.replace('_', ' ')}</Badge>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
                    {addon.service_name}
                  </h3>
                  <p className="mt-1.5 font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatInr(addon.price_inr)} <span className="text-xs font-normal text-slate-500">+ GST</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {addon.summary}
                  </p>
                </div>
                <Link
                  to={`/services/${addon.service_code}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Explore Service Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            ))}
          </div>
        </div>

        <Card className="mt-12">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Deterministic GST Invoice Preview Calculator
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Calculates intra-state CGST+SGST (9%+9%) vs. inter-state IGST (18%) relative to supplier state ({brandInfo.supplierState || 'West Bengal'}).
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Select
              label="Plan / Service"
              value={calcCode}
              onChange={(e) => setCalcCode(e.target.value)}
              options={publicCatalog.map((s) => ({
                value: s.service_code,
                label: `${s.service_name} (${formatInr(s.price_inr)})`
              }))}
            />
            <Select
              label="Your Billing State"
              value={calcState}
              onChange={(e) => setCalcState(e.target.value)}
              options={INDIAN_STATES.filter((s) => s !== 'All India').map((s) => ({
                value: s,
                label: s
              }))}
            />
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950">
              <div className="flex justify-between">
                <span>Base Amount:</span>
                <span className="font-mono font-semibold">{formatInr(taxPreview.taxableInr)}</span>
              </div>
              {taxPreview.taxMode === 'CGST_SGST' ? (
                <>
                  <div className="mt-1 flex justify-between text-slate-600 dark:text-slate-400">
                    <span>CGST (9%):</span>
                    <span className="font-mono">{formatInr(taxPreview.cgstInr)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-slate-600 dark:text-slate-400">
                    <span>SGST (9%):</span>
                    <span className="font-mono">{formatInr(taxPreview.sgstInr)}</span>
                  </div>
                </>
              ) : (
                <div className="mt-1 flex justify-between text-slate-600 dark:text-slate-400">
                  <span>IGST (18%):</span>
                  <span className="font-mono">{formatInr(taxPreview.igstInr)}</span>
                </div>
              )}
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-bold dark:border-slate-800">
                <span>Payable Total:</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">
                  {formatInr(taxPreview.grandTotalInr)}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ----------------------- ServiceDetailPage ------------------------ */
export const ServiceDetailPage: React.FC = () => {
  const { serviceCode } = useParams<{ serviceCode: string }>();
  const { publicCatalog } = useAuth();
  const navigate = useNavigate();

  const item =
    publicCatalog.find((s) => s.service_code === serviceCode) || publicCatalog[0];
  const features = safeJsonParse<string[]>(item.features_json, []);
  const related = publicCatalog
    .filter((s) => s.service_code !== item.service_code && s.is_active)
    .slice(0, 3);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/pricing"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Plans &amp; Services
        </Link>

        <Card className="mt-4 space-y-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-start">
            <div>
              <Badge tone="blue">{item.service_type}</Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {item.service_name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {item.summary}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4 text-right dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500">Proposed Price</p>
              <p className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatInr(item.price_inr)}
              </p>
              <p className="text-[11px] text-slate-500">
                {item.billing_cycle.replace('_', ' ')} + {item.gst_rate_pct}% GST
              </p>
            </div>
          </div>

          <ServiceArchitectureVisual serviceName={item.service_name} />

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Included Capabilities
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Technical Entitlements
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Monthly AI Analyses</dt>
                    <dd className="font-mono font-bold">{item.ai_quota_monthly || 'N/A'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Team Seats</dt>
                    <dd className="font-mono font-bold">{item.seat_limit || 1}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Doc Vault Limit</dt>
                    <dd className="font-mono font-bold">{item.doc_vault_limit_mb} MB</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">API Intelligence</dt>
                    <dd className="font-bold">{item.api_access_enabled ? 'Enabled' : 'Not Included'}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recommended Suitability
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{item.suitability}</p>
              </div>
            </div>
          </div>

          {/* Offering FAQs & Verified Review Placeholder */}
          <div className="grid gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white">Offering FAQs</h3>
              <p className="mt-2 font-semibold">How is GST billed?</p>
              <p className="text-slate-600 dark:text-slate-400">
                18% GST is applied deterministically (CGST+SGST intra-state or IGST inter-state) and issued as a Drive PDF Tax Invoice.
              </p>
              <p className="mt-2 font-semibold">Can I upgrade later?</p>
              <p className="text-slate-600 dark:text-slate-400">
                Yes, upgrade anytime from your Subscription tab without losing saved bids or compliance documents.
              </p>
            </div>
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs dark:border-slate-700 dark:bg-slate-950">
              <Badge tone="amber">Verified Customer Reviews — Placeholder</Badge>
              <p className="mt-2 italic text-slate-600 dark:text-slate-400">
                Verified reviews for {item.service_name} will be published here once pilot customers authorize publication.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" size="lg" onClick={() => navigate('/register')}>
                Get Started Now
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/contact')}>
                Request Enterprise / Custom Quote
              </Button>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Share:</span>
              <a
                href={buildWhatsAppShareUrl(`Check out ${item.service_name} on TenderSetu: ${shareUrl}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Share2 className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <a
                href={buildLinkedInShareUrl(shareUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                LinkedIn
              </a>
              <a
                href={buildEmailShareUrl(item.service_name, shareUrl)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
            </div>
          </div>
        </Card>

        <div className="mt-10">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Related Offerings</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <Card key={r.service_code} padding="sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{r.service_name}</h3>
                <p className="mt-1 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {formatInr(r.price_inr)}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                  {r.summary}
                </p>
                <Link
                  to={`/services/${r.service_code}`}
                  className="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  View Offering &rarr;
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

/* ---------------------------- AboutPage --------------------------- */
export const AboutPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div>
        <Badge tone="blue">About TenderSetu</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
          Built to Eliminate Missed Procurement Opportunities
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Indian SMEs, contractors, manufacturers, and EPC organizations routinely lose viable
          contracts—not because they lack capability, but because tender discovery is fragmented,
          eligibility clauses are buried in PDFs, certificates expire unnoticed, and quotation prep
          is repetitive.
        </p>
      </div>

      <SecurityArchitectureVisual />

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Human-in-the-Loop AI Philosophy
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            AI accelerates extraction and drafting, never blind commitment. Every eligibility matrix
            and quotation PDF clearly surfaces missing evidence and enforces authorized human review.
          </p>
        </Card>
        <Card>
          <CheckCircle2 className="h-6 w-6 text-blue-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Deterministic &amp; Transparent Financials
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            All BOQ totals, discounts, intra-state CGST/SGST, inter-state IGST, and Opportunity
            Scores use deterministic, auditable server formulas.
          </p>
        </Card>
      </div>
    </div>
  </PublicLayout>
);

/* ----------------------------- FaqPage ---------------------------- */
const ALL_FAQS = [
  {
    q: 'Do you bypass government portal CAPTCHAs or logins?',
    a: 'Never. We connect strictly via authorized APIs, official XML/RSS/metadata feeds, forwarded official alert emails, permitted public endpoints, and curated/direct RFQ uploads.'
  },
  {
    q: 'How is company data isolated between customers?',
    a: 'Every backend API request verifies a cryptographic session token and injects company_id on the server side. Drive documents are stored in separate company folders.'
  },
  {
    q: 'Are AI-generated quotations ready to submit immediately?',
    a: 'AI-assisted drafts and BOQ quotations are watermarked DRAFT until an authorized company owner reviews and formally marks them Human Approved.'
  },
  {
    q: 'What happens when my trial ends?',
    a: 'You receive automated renewal reminders at T-7, T-3, and T-1 days. You can upgrade via UPI/NEFT inside the Subscription tab.'
  },
  {
    q: 'Can my ERP integrate with TenderSetu?',
    a: 'Yes. Business Plan and API Access add-on customers can generate SHA-256 protected API keys to query matched tenders programmatically.'
  }
];

export const FaqPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = ALL_FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
        <div className="relative mt-5">
          <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="mt-6 space-y-4">
          {filtered.map((item) => (
            <Card key={item.q} padding="sm">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.a}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};

/* --------------------------- ContactPage -------------------------- */
export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await callGasApi('public.lead', { ...form, source: 'Website Contact Page' }, '');
      setSubmitted(true);
      showToast('Inquiry submitted', 'success', 'Check your inbox for confirmation.');
      setForm({ name: '', email: '', phone: '', companyName: '', message: '' });
    } catch (err) {
      showToast('Submission failed', 'error', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Badge tone="blue">Contact &amp; Enterprise Demo</Badge>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Speak with Our Procurement Automation Team
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Request a guided onboarding demo, enterprise multi-seat deployment, or specialized
              portal connector setup.
            </p>
          </div>

          <Card className="md:col-span-7">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  Inquiry Recorded
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  We have logged your request and sent an automated confirmation email.
                </p>
                <Button className="mt-5" variant="outline" onClick={() => setSubmitted(false)}>
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Full Name *"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Rajesh Sharma"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Work Email *"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="rajesh@company.in"
                  />
                  <Input
                    label="Phone / WhatsApp"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <Input
                  label="Company / Organization"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="Apex Industrial Engineers Pvt Ltd"
                />
                <Textarea
                  label="Requirement Details *"
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us your target portals, states, or enterprise seat needs..."
                />
                <Button
                  type="submit"
                  variant="primary"
                  loading={submitting}
                  icon={<Send className="h-4 w-4" />}
                  className="w-full"
                >
                  Submit Inquiry
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
};

/* --------------------------- Legal Pages -------------------------- */
export const TermsPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Terms &amp; Conditions</h1>
      <p>
        1. <strong>Draft Intelligence Disclaimer:</strong> TenderSetu provides AI-extracted tender
        summaries, eligibility checklists, and draft quotations strictly as decision-support tools.
        Authorized personnel within your organization must verify every requirement, corrigendum,
        EMD, and technical specification directly against official portal documents before bidding.
      </p>
      <p>
        2. <strong>Permitted Usage:</strong> Customers must use platform intelligence lawfully and
        respect portal terms of service. API keys may not be shared externally or used for abusive
        traffic.
      </p>
      <p>
        3. <strong>Billing &amp; Taxes:</strong> Subscriptions and value-added services are billed
        in INR plus applicable GST (18%) and activated upon payment verification.
      </p>
    </div>
  </PublicLayout>
);

export const PrivacyPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p>
        1. <strong>Tenant Data Isolation:</strong> Company profiles, compliance documents, bids,
        and quotations are isolated by server-enforced company identifiers and dedicated Google Drive
        folders.
      </p>
      <p>
        2. <strong>AI Data Minimization:</strong> Sensitive credentials such as PAN numbers,
        passwords, and bank account details are never transmitted to Gemini AI endpoints.
      </p>
      <p>
        3. <strong>Data Retention &amp; Security:</strong> Passwords are stored exclusively as salted
        iterative SHA-256 digests; administrative mutations are recorded in append-only audit logs.
      </p>
    </div>
  </PublicLayout>
);

export const CookiePolicyPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Cookie &amp; Browser Storage Policy</h1>
      <p>
        TenderSetu does not use third-party advertising cookies or cross-site tracking pixels. We
        use browser <code>localStorage</code> strictly for essential application state:
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li><code>tendersetu_session_token</code>: Maintains your authenticated session securely.</li>
        <li><code>tendersetu_theme</code>: Remembers your Light or Dark mode preference.</li>
        <li><code>tendersetu_gas_url</code>: Optional administrator backend endpoint override.</li>
      </ul>
    </div>
  </PublicLayout>
);
