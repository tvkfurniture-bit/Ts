import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe2,
  Share2,
  ShieldCheck,
  Sparkles,
  XCircle
} from 'lucide-react';
import {
  CORE_12_MODULES,
  PORTAL_COVERAGE,
  formatInr,
  safeJsonParse
} from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { buildLinkedInShareUrl, buildWhatsAppShareUrl } from '@/services/apiClient';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card, HumanReviewBanner } from '@/components/ui/Primitives';
import {
  BidKanbanVisual,
  CorrigendumDiffVisual,
  DocumentVaultVisual,
  HeroTenderWorkspaceMockup,
  PipelineArchitectureDiagram,
  QuotationMathVisual
} from '@/components/ui/Illustrations';

const HOME_FAQS = [
  {
    q: 'Which Indian procurement portals are supported?',
    a: 'TenderSetu uses a configurable connector architecture supporting CPPP, GeM, NIC GePNIC, State portals (West Bengal, Maharashtra, Kerala, Tamil Nadu, Madhya Pradesh, Uttar Pradesh), PSU portals (IOCL, Coal India, BHEL, GRSE, PMGSY), and Private RFQs via official XML/RSS feeds, email alert parsing, and curated intake.'
  },
  {
    q: 'Can I rely on AI eligibility results without checking the original PDF?',
    a: 'No. AI Tender Reader and Eligibility Checker outputs are explicitly marked as drafts. Every tender requires authorized human verification of EMD, turnover, past experience, and technical specifications against the official portal PDF before bidding.'
  },
  {
    q: 'How are quotations and GST invoices calculated?',
    a: 'All financial math—including line-item BOQ totals, discounts, intra-state CGST+SGST (9%+9%), and inter-state IGST (18%)—is computed deterministically on the backend, never guessed by AI.'
  },
  {
    q: 'How does subscription billing work?',
    a: 'Start with a 14-day guided trial. Paid plans (Starter ₹999, Professional ₹2,999, Business ₹7,999 + GST) are activated via UPI or NEFT/bank transfer proof verification with deterministic GST Tax Invoices generated as PDFs.'
  }
];

export const HomePage: React.FC = () => {
  const { publicCatalog } = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const subscriptionPlans = publicCatalog.filter(
    (s) => s.service_type === 'SUBSCRIPTION' && s.service_code !== 'TRIAL'
  );

  const shareText =
    'Discover TenderSetu — AI Procurement Intelligence & Bid Management for Indian SMEs, Contractors & EPC firms.';
  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <PublicLayout>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <Badge tone="blue" className="mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              Tender and Quotation as a Service
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
              Never miss a relevant tender. Never overlook an eligibility condition.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Centralize discovery across CPPP, GeM, NIC GePNIC, State, PSU, and private procurement.
              Verify eligibility checklists, track corrigenda, manage compliance certificates, and
              generate draft quotations in one automated workspace.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/register')}
              >
                Start 14-Day Guided Trial
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/pricing')}>
                View Plans (From ₹999/mo)
              </Button>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-2.5 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>6-Point AI Eligibility Check</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Corrigendum &amp; T-1 Alerts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Deterministic GST Quotes</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroTenderWorkspaceMockup />
          </div>
        </div>
      </section>

      {/* 2. Problem vs Solution Comparison */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="slate">Why Procurement Teams Switch</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Stop losing winnable bids to scattered portals and missed clauses
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Card className="border-rose-200/80 bg-rose-50/30 dark:border-rose-900/50 dark:bg-rose-950/10">
            <h3 className="flex items-center gap-2 text-base font-bold text-rose-800 dark:text-rose-300">
              <XCircle className="h-5 w-5" />
              Fragmented Manual Bidding
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <li>&bull; Employees spend hours checking CPPP, GeM &amp; state websites daily.</li>
              <li>&bull; Critical turnover or experience clauses stay buried inside 120-page PDFs.</li>
              <li>&bull; Expired GST/ISO certificates or overlooked corrigenda cause last-minute panic.</li>
              <li>&bull; Repetitive copy-pasting of BOQ pricing and commercial terms for every bid.</li>
            </ul>
          </Card>

          <Card className="border-emerald-200/80 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/10">
            <h3 className="flex items-center gap-2 text-base font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              Automated TenderSetu Operations
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <li>&bull; Automated Hunter &amp; Duplicate Detector consolidate notices in one dashboard.</li>
              <li>&bull; Gemini AI extracts specs, EMD, dates, and flags missing company evidence.</li>
              <li>&bull; Document Vault sends 30/15/7-day expiry alerts before certificates lapse.</li>
              <li>&bull; Draft Quotations export cleanly to Google Docs PDF with deterministic GST math.</li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 3. Automated Pipeline Diagram */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge tone="indigo">End-to-End Automation</Badge>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Automated Tender-to-Bid Pipeline
              </h2>
            </div>
            <Link to="/how-it-works" className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Explore full workflow &rarr;
            </Link>
          </div>
          <PipelineArchitectureDiagram />
        </div>
      </section>

      {/* 4. Alternating Feature Storytelling */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <Badge tone="amber">Corrigendum &amp; Deadline Protection</Badge>
            <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              Catch amendments, date extensions, and cancellations automatically
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              The Corrigendum Monitor periodically re-checks active tenders for revised closing dates
              or specification addenda and alerts matched bidders immediately. Paired with T-10, T-5,
              T-48h, and T-24h reminders plus 1-click Google Calendar &amp; .ics export, your team
              stays ahead of every submission cut-off.
            </p>
          </div>
          <CorrigendumDiffVisual />
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <DocumentVaultVisual />
          </div>
          <div className="order-1 lg:order-2">
            <Badge tone="emerald">Compliance Readiness</Badge>
            <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              Never lose a tender to an expired certificate or missing work order
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Store GST, PAN, Udyam/MSME, ISO certifications, audited turnover certificates, and
              previous work orders inside your tenant-isolated Google Drive vault. The Eligibility
              Checker maps your live document status directly against tender requirements.
            </p>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <Badge tone="blue">Commercial &amp; Technical Execution</Badge>
            <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              Draft BOQ quotations and track every bid from discovery to award
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pull your approved company catalog, commercial terms, and signatory details directly
              into a structured quotation builder with deterministic CGST/SGST or IGST calculations.
              Export formatted PDFs via Google Docs and manage stages across your Bid Pipeline.
            </p>
          </div>
          <div className="grid gap-4">
            <QuotationMathVisual />
            <BidKanbanVisual />
          </div>
        </div>
      </section>

      {/* 5. 12 Core Modules Grid */}
      <section className="border-t border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge tone="blue">12 Core Automated Modules</Badge>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                Every stage of tender intelligence in one system
              </h2>
            </div>
            <Button variant="outline" onClick={() => navigate('/features')}>
              Inspect All 12 Modules
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_12_MODULES.map((m) => (
              <Card key={m.id} padding="sm" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                      MODULE {String(m.id).padStart(2, '0')}
                    </span>
                    <Badge tone="slate">{m.category}</Badge>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{m.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {m.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-6">
            <HumanReviewBanner />
          </div>
        </div>
      </section>

      {/* 6. Portal Coverage */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="indigo">
            <Globe2 className="h-3.5 w-3.5" />
            Compliant Multi-Portal Architecture
          </Badge>
          <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Centralized Discovery Across Indian Procurement Portals
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Configurable connectors respect each portal&apos;s access controls, rate limits, and terms—never bypassing CAPTCHAs or authentication walls.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PORTAL_COVERAGE.map((p) => (
            <Card key={p.name} padding="sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{p.name}</h3>
                <Badge tone={p.priority === 'Priority 1' ? 'blue' : 'slate'}>{p.priority}</Badge>
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{p.scope}</p>
              <p className="mt-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Method: {p.method}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. Pricing Preview */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="emerald">Transparent Proposed Pricing</Badge>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Plans built for Indian suppliers, contractors &amp; EPCs
            </h2>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              All subscriptions exclude 18% GST (CGST+SGST or IGST computed deterministically). Proposed launch rates for market validation.
            </p>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {subscriptionPlans.map((plan) => {
              const features = safeJsonParse<string[]>(plan.features_json, []);
              const isPopular = plan.service_code === 'PRO';
              return (
                <Card
                  key={plan.service_code}
                  className={`flex flex-col justify-between ${
                    isPopular ? 'ring-2 ring-blue-600 dark:ring-blue-500' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {plan.service_name}
                      </h3>
                      {isPopular && <Badge tone="blue">Most Popular</Badge>}
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{plan.summary}</p>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                        {formatInr(plan.price_inr)}
                      </span>
                      <span className="text-xs text-slate-500">/month + GST</span>
                    </div>
                    <ul className="mt-5 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      {features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-col gap-2">
                    <Button
                      variant={isPopular ? 'primary' : 'outline'}
                      className="w-full"
                      onClick={() => navigate('/register')}
                    >
                      Start 14-Day Trial
                    </Button>
                    <Link
                      to={`/services/${plan.service_code}`}
                      className="text-center text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      View full plan specifications &rarr;
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Clearly Labeled Placeholder Testimonials / Pilot Feedback */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="slate">Customer Validation</Badge>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            Verified Customer Case Studies
          </h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            We publish only verified customer outcomes. Placeholder slots below will be replaced as pilot customers authorize publication.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { segment: 'Small Industrial Supplier', slot: 'Pilot Case Study Slot #1' },
            { segment: 'Civil & Electrical Contractor', slot: 'Pilot Case Study Slot #2' },
            { segment: 'EPC & Manufacturing Firm', slot: 'Pilot Case Study Slot #3' }
          ].map((item) => (
            <Card key={item.slot} className="border-dashed bg-slate-50/70 dark:bg-slate-900/30">
              <div className="flex items-center justify-between">
                <Badge tone="amber">Placeholder — Unverified</Badge>
                <ShieldCheck className="h-4 w-4 text-slate-400" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{item.slot}</h3>
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Segment: {item.segment}
              </p>
              <p className="mt-3 text-xs italic text-slate-500 dark:text-slate-400">
                Verified feedback and measurable bid-turnaround metrics will appear here once published with customer consent.
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 9. FAQs */}
      <section className="border-t border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-7 space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Final CTA & Share */}
      <section className="bg-slate-900 py-14 text-white dark:bg-blue-950/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to automate your procurement desk?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Create your company profile in 3 minutes and start matching relevant tenders today.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/register')}>
              Start Free Trial
            </Button>
            <a
              href={buildWhatsAppShareUrl(`${shareText} ${currentUrl}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-700 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Share2 className="h-4 w-4" />
              Share on WhatsApp
            </a>
            <a
              href={buildLinkedInShareUrl(currentUrl || 'https://github.com')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-700 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
