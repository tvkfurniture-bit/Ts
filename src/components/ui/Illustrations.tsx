import React from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Square
} from 'lucide-react';

/**
 * Realistic product preview mockup for the Homepage Hero.
 * Explicitly labeled as an illustrative sample to comply with non-fabrication principles.
 */
export const HeroTenderWorkspaceMockup: React.FC = () => (
  <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-5">
    {/* Browser Chrome Header */}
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

    {/* Matched Tender Header */}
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

      {/* Deterministic Figures Grid */}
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

    {/* AI-Generated 6-Point Eligibility Checklist */}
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
 * Automated Tender-to-Business Pipeline SVG Diagram.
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
      title: 'Discovery & Dedup Engine',
      sub: 'Normalize, hash-deduplicate & detect corrigenda',
      tone: 'border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/40'
    },
    {
      step: '03',
      title: 'AI Tender Intelligence',
      sub: 'Gemini extracts scope, specs, dates & eligibility',
      tone: 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/40'
    },
    {
      step: '04',
      title: 'Business Matching & Scoring',
      sub: '0–100 deterministic fit vs. profile & vault docs',
      tone: 'border-amber-200 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/40'
    },
    {
      step: '05',
      title: 'Dashboard, Quotes & Alerts',
      sub: 'Checklists, BOQ PDF drafts, T-10 to T-1 reminders',
      tone: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
    }
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <div className="grid gap-3 lg:grid-cols-5">
        {nodes.map((n, i) => (
          <div key={n.step} className="relative flex flex-col">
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
              <div className="hidden items-center justify-center lg:flex lg:pt-2">
                <span className="text-xs font-semibold text-slate-400">Flow &rarr;</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Visual Preview Card 1: Corrigendum Monitor & Deadline Radar.
 */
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

/**
 * Visual Preview Card 2: Compliance Document Vault Health.
 */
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

/**
 * Visual Preview Card 3: Quotation Generator & Deterministic GST Preview.
 */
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

/**
 * Visual Preview Card 4: Bid Pipeline Stage Funnel.
 */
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
