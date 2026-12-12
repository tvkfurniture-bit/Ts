import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Layers,
  Lock,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Square,
  XCircle
} from 'lucide-react';

/**
 * Realistic product preview mockup for the Homepage Hero.
 * Explicitly labeled as an illustrative sample to comply with non-fabrication principles.
 */
export const HeroTenderWorkspaceMockup: React.FC = () => (
  <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-5">
    <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Matched Opportunity Preview
        </span>
      </div>
      <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
        Illustrative Example
      </span>
    </div>

    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Government department &middot; West Bengal &middot; Goods &amp; Works
          </p>
          <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            Industrial Pump Supply and Installation
          </h3>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          Score 84/100
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Estimated value</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">₹45 lakh</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">EMD</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">₹90,000</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Closing date</p>
          <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">To be verified</p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 dark:border-amber-800/70 dark:bg-amber-950/40">
          <p className="text-[11px] text-amber-800 dark:text-amber-300">Eligibility</p>
          <p className="mt-0.5 text-xs font-bold text-amber-900 dark:text-amber-200">Review required</p>
        </div>
      </div>
    </div>

    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          AI-Generated Eligibility Checklist (Draft)
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">Human sign-off required</span>
      </div>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {[
          { label: 'Relevant product category identified', done: true },
          { label: 'Previous project experience verified', done: false },
          { label: 'Turnover requirement verified', done: false },
          { label: 'GST and registration documents checked', done: false },
          { label: 'EMD requirement reviewed', done: false },
          { label: 'Technical specifications reviewed', done: false }
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-slate-800"
          >
            {item.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Square className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
            )}
            <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
          </div>
        ))}
      </div>
    </div>

    <p className="mt-3 text-center text-[11px] text-slate-400 dark:text-slate-500">
      Fictional illustrative example for demonstration of workflow layout — not a live government tender.
    </p>
  </div>
);

/**
 * Visual Before-and-After Workflow Infographic (Manual vs Automated).
 */
export const BeforeAfterWorkflowVisual: React.FC = () => (
  <div className="grid gap-6 md:grid-cols-2">
    <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs dark:border-rose-900/50 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-rose-100 pb-3 dark:border-rose-900/40">
        <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
          <XCircle className="h-5 w-5" />
          Before: Fragmented Manual Bidding
        </h3>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          High Risk
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        {[
          { step: '12+ Portals Checked Manually', detail: 'Daily repetitive browsing across CPPP, GeM & states' },
          { step: '120-Page PDF Reading', detail: 'Turnover, experience & EMD clauses missed under pressure' },
          { step: 'Expired Certs & Missed Corrigenda', detail: 'Disqualification from stale ISO/GST or unnoticed date shifts' },
          { step: 'Spreadsheet Copy-Paste Quotes', detail: 'Manual BOQ & GST arithmetic errors before deadline' }
        ].map((row) => (
          <div key={row.step} className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50/40 p-3 text-xs dark:border-rose-950 dark:bg-rose-950/20">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{row.step}</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-400">{row.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs dark:border-emerald-900/50 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-emerald-100 pb-3 dark:border-emerald-900/40">
        <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
          After: Automated TenderSetu Operations
        </h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Centralized
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        {[
          { step: 'Automated Hunting & Deduplication', detail: 'Unified searchable database merging cross-posted tenders' },
          { step: 'Gemini AI Reader + 6-Point Checklist', detail: 'Extracts specs, EMD & flags missing compliance evidence' },
          { step: 'Corrigendum & Expiry Alerts', detail: 'T-10 to T-1 deadline & 30/15/7-day certificate warnings' },
          { step: 'Deterministic GST BOQ & PDF Export', detail: 'CGST/SGST vs. IGST math exported to Drive for sign-off' }
        ].map((row) => (
          <div key={row.step} className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 text-xs dark:border-emerald-950 dark:bg-emerald-950/20">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{row.step}</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-400">{row.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * Automated Tender-to-Business Pipeline SVG-Connected Diagram.
 */
export const PipelineArchitectureDiagram: React.FC = () => {
  const nodes = [
    {
      step: '01',
      title: 'Procurement Sources',
      sub: 'CPPP • GeM • GePNIC • State • PSU • Private',
      tone: 'border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70'
    },
    {
      step: '02',
      title: 'Discovery & Dedup',
      sub: 'Normalize, hash-deduplicate & detect corrigenda',
      tone: 'border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/40'
    },
    {
      step: '03',
      title: 'AI Tender Reader',
      sub: 'Gemini extracts scope, specs, dates & eligibility',
      tone: 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/40'
    },
    {
      step: '04',
      title: 'Matching & Scoring',
      sub: '0–100 deterministic fit vs. profile & vault docs',
      tone: 'border-amber-200 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/40'
    },
    {
      step: '05',
      title: 'Quotes & Alerts',
      sub: 'Checklists, BOQ PDF drafts, T-10 to T-1 reminders',
      tone: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
    }
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-2">
        {nodes.map((n, i) => (
          <React.Fragment key={n.step}>
            <div className={`flex-1 rounded-xl border p-4 ${n.tone}`}>
              <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                STAGE {n.step}
              </span>
              <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{n.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {n.sub}
              </p>
            </div>
            {i < nodes.length - 1 && (
              <div className="flex items-center justify-center py-0.5 lg:px-0.5">
                <svg className="h-5 w-5 rotate-90 text-blue-500 lg:rotate-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/**
 * Interactive Multi-Tab Product Showcase for the Homepage.
 */
export const InteractiveDashboardShowcase: React.FC = () => {
  const [tab, setTab] = useState<'discovery' | 'ai' | 'quote' | 'analytics'>('discovery');

  const tabs = [
    { id: 'discovery' as const, label: 'Tender Aggregator', icon: <Search className="h-3.5 w-3.5" /> },
    { id: 'ai' as const, label: 'AI Reader & Q&A', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'quote' as const, label: 'BOQ & GST Quote', icon: <FileText className="h-3.5 w-3.5" /> },
    { id: 'analytics' as const, label: 'Pipeline & Analytics', icon: <BarChart3 className="h-3.5 w-3.5" /> }
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
        <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Interactive UI Preview (Illustrative Sample)
        </span>
      </div>

      <div className="p-4 sm:p-6">
        {tab === 'discovery' && (
          <div className="space-y-2.5 text-xs">
            {[
              { portal: 'CPPP', title: 'Supply & Commissioning of Industrial Centrifugal Pumps', state: 'West Bengal', score: 84, elig: 'Review Required' },
              { portal: 'GeM', title: 'Annual Maintenance of 250kVA DG Sets & Switchgear', state: 'Maharashtra', score: 78, elig: 'Likely Eligible' },
              { portal: 'PSU (BHEL)', title: 'Fabrication of SS304 Heat Exchanger Assemblies', state: 'Tamil Nadu', score: 71, elig: 'Partial Gap (ISO)' }
            ].map((row) => (
              <div key={row.title} className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{row.portal}</span>
                    <span className="text-slate-500">{row.state}</span>
                  </div>
                  <p className="mt-1 font-bold text-slate-900 dark:text-white">{row.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{row.elig}</span>
                  <span className="font-mono text-sm font-extrabold text-emerald-600">{row.score}/100</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'ai' && (
          <div className="grid gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="font-bold uppercase tracking-wider text-slate-500">Extracted Thresholds</p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div><dt className="text-slate-500">Min Turnover</dt><dd className="font-mono font-bold">₹30,00,000</dd></div>
                <div><dt className="text-slate-500">Min Experience</dt><dd className="font-mono font-bold">3 Years</dd></div>
                <div><dt className="text-slate-500">Required Certs</dt><dd className="font-semibold">GST, PAN, ISO 9001</dd></div>
                <div><dt className="text-slate-500">Risk Flag</dt><dd className="font-semibold text-amber-600">0.5%/wk LD Clause</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900 dark:bg-blue-950/20">
              <p className="font-bold text-blue-800 dark:text-blue-300">Ask AI Assistant: &ldquo;Is MSME EMD exemption permitted?&rdquo;</p>
              <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-300">
                Extracted Clause 4.2 indicates MSEs registered under Udyam for the quoted product category are eligible for EMD exemption upon attaching a valid Udyam Certificate. Verify Clause 4.2 in the official PDF.
              </p>
            </div>
          </div>
        )}

        {tab === 'quote' && <QuotationMathVisual />}
        {tab === 'analytics' && <BidKanbanVisual />}
      </div>
    </div>
  );
};

/**
 * Custom SVG Visual for AboutPage: Tenant Isolation & Human-in-the-Loop Security.
 */
export const SecurityArchitectureVisual: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <Lock className="h-4 w-4 text-blue-600" />
        Defense-in-Depth Architecture
      </span>
      <span className="font-mono text-[11px] text-emerald-600">Zero Frontend Secrets</span>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <ShieldCheck className="h-5 w-5 text-blue-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">Salted Auth &amp; RBAC</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Iterative SHA-256 hashes, hashed sessions &amp; backend company scoping.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <Server className="h-5 w-5 text-emerald-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">Private Drive Vault</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Each tenant company gets an isolated Drive folder for certificates.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <Sparkles className="h-5 w-5 text-indigo-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">AI Privacy Filter</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">PAN, bank details &amp; passwords are never sent to Gemini AI endpoints.</p>
      </div>
    </div>
  </div>
);

/**
 * Custom Visual for ServiceDetailPage: Automated Value Delivery Flow.
 */
export const ServiceArchitectureVisual: React.FC<{ serviceName: string }> = ({ serviceName }) => (
  <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span className="font-bold text-blue-800 dark:text-blue-300">
        Activation Workflow: {serviceName}
      </span>
      <span className="font-mono text-[11px] text-slate-500">Deterministic GST Invoice</span>
    </div>
    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
      <div className="rounded-lg bg-white p-2.5 dark:bg-slate-900">1. Select Plan &amp; Preview Tax</div>
      <div className="rounded-lg bg-white p-2.5 dark:bg-slate-900">2. Submit UPI / NEFT UTR Proof</div>
      <div className="rounded-lg bg-white p-2.5 dark:bg-slate-900">3. Admin Verifies &rarr; PDF Invoice + Active Quota</div>
    </div>
  </div>
);

export const CorrigendumDiffVisual: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <Bell className="h-4 w-4 text-amber-600" />
        Corrigendum &amp; Deadline Monitor
      </div>
      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
        Auto-Detected
      </span>
    </div>
    <div className="mt-4 space-y-3 text-xs">
      <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/30">
        <span className="font-semibold text-rose-700 dark:text-rose-300">Previous Closing Date</span>
        <p className="mt-0.5 font-mono text-slate-700 line-through dark:text-slate-300">18 Dec 2026, 17:00 IST</p>
      </div>
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <span className="font-semibold text-emerald-700 dark:text-emerald-300">Extended Closing Date</span>
        <p className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">28 Dec 2026, 17:00 IST</p>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-blue-600" />
          Multi-stage email &amp; calendar alerts synced
        </span>
        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">T-10 / T-5 / T-1</span>
      </div>
    </div>
  </div>
);

export const DocumentVaultVisual: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        Company Compliance Vault
      </div>
      <span className="text-xs text-slate-500 dark:text-slate-400">Drive Isolated</span>
    </div>
    <div className="mt-4 space-y-2.5 text-xs">
      {[
        { name: 'GST Registration & PAN', state: 'Valid', tone: 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/50' },
        { name: 'Udyam / MSME Certificate', state: 'Valid', tone: 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/50' },
        { name: 'ISO 9001:2015 Certificate', state: 'Expiring in 21d', tone: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/50' },
        { name: 'Audited Turnover (3 FYs)', state: 'Missing PDF', tone: 'text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-950/50' }
      ].map((doc) => (
        <div
          key={doc.name}
          className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-800"
        >
          <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
            <FileCheck2 className="h-4 w-4 text-slate-400" />
            {doc.name}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${doc.tone}`}>{doc.state}</span>
        </div>
      ))}
    </div>
  </div>
);

export const QuotationMathVisual: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <FileText className="h-4 w-4 text-blue-600" />
        Draft Quotation &amp; GST Builder
      </div>
      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        Draft &rarr; PDF
      </span>
    </div>
    <div className="mt-4 space-y-2 text-xs">
      <div className="flex justify-between text-slate-600 dark:text-slate-400">
        <span>BOQ Subtotal (4 Line Items)</span>
        <span className="font-mono font-medium text-slate-900 dark:text-white">₹10,00,000.00</span>
      </div>
      <div className="flex justify-between text-slate-600 dark:text-slate-400">
        <span>CGST (9%) + SGST (9%)</span>
        <span className="font-mono font-medium text-slate-900 dark:text-white">₹1,80,000.00</span>
      </div>
      <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
        <span>Deterministic Grand Total</span>
        <span className="font-mono text-blue-600 dark:text-blue-400">₹11,80,000.00</span>
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        Exported as Google Docs PDF with mandatory Human Approval checkpoint.
      </div>
    </div>
  </div>
);

export const BidKanbanVisual: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <Layers className="h-4 w-4 text-indigo-600" />
        Bid Lifecycle Pipeline
      </div>
      <span className="text-xs text-slate-500 dark:text-slate-400">End-to-End</span>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
      {[
        { stage: 'Under Review', color: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300' },
        { stage: 'Preparing Bid', color: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300' },
        { stage: 'Submitted / Won', color: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300' }
      ].map((col) => (
        <div key={col.stage} className={`rounded-xl border p-3 font-semibold ${col.color}`}>
          {col.stage}
        </div>
      ))}
    </div>
  </div>
);
