import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  Layers,
  Lock,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Square,
  Zap
} from 'lucide-react';

interface MockTenderScenario {
  id: string;
  categoryTag: string;
  department: string;
  state: string;
  title: string;
  valueFormatted: string;
  emdFormatted: string;
  deadlineDays: number;
  baseChecklist: Array<{ key: string; label: string; checked: boolean; note: string }>;
}

const LIVE_PRESETS: MockTenderScenario[] = [
  {
    id: 'TND-WB-PUMP',
    categoryTag: 'Industrial Machinery',
    department: 'Public Health Engineering Dept',
    state: 'West Bengal',
    title: 'Supply, Testing & Commissioning of 15HP Submersible Centrifugal Pumps',
    valueFormatted: '₹48.5 Lakh',
    emdFormatted: '₹97,000',
    deadlineDays: 14,
    baseChecklist: [
      { key: 'cat', label: 'Product category matched (Pumps & Fluid Handling)', checked: true, note: 'Matches registered business profile' },
      { key: 'exp', label: 'Past 3-year municipal supply experience verified', checked: true, note: '2 completion certificates verified' },
      { key: 'turnover', label: 'Average annual turnover > ₹30 Lakh', checked: false, note: 'Turnover check: Pending human verification' },
      { key: 'docs', label: 'GSTIN, PAN & Trade License valid', checked: true, note: 'All 3 documents active in vault' },
      { key: 'emd', label: 'EMD exemption for Udyam / MSEs verified', checked: false, note: 'Verify MSE exemption clause in tender PDF' },
      { key: 'specs', label: '415V, 50Hz, SS304 Impeller engineering sign-off', checked: false, note: 'Requires chief engineer sign-off' }
    ]
  },
  {
    id: 'TND-MH-SOLAR',
    categoryTag: 'Solar & Renewable EPC',
    department: 'Maharashtra Energy Dev Agency (MEDA)',
    state: 'Maharashtra',
    title: 'Design, Supply & EPC of 500kW Grid-Tied Rooftop Solar Photovoltaic Plant',
    valueFormatted: '₹2.1 Crore',
    emdFormatted: '₹4,20,000',
    deadlineDays: 21,
    baseChecklist: [
      { key: 'cat', label: 'Product category matched (Renewable Solar EPC)', checked: true, note: 'Category verified in profile' },
      { key: 'exp', label: 'Minimum 250kW single commissioned project experience', checked: false, note: 'Attach past work order #WO-2024' },
      { key: 'turnover', label: 'Average turnover > ₹1.5 Crore in last 3 FYs', checked: true, note: 'Audited ITR certificates matched' },
      { key: 'docs', label: 'Class-A Electrical Contractor License attached', checked: false, note: 'Expiring in 28 days - renewal required' },
      { key: 'emd', label: 'Bank Guarantee / EMD submission format checked', checked: false, note: 'Format annexure verified' },
      { key: 'specs', label: 'Mono-PERC Tier-1 modules & IP65 Inverter compliance', checked: true, note: 'Datasheet pre-matched' }
    ]
  },
  {
    id: 'TND-TN-SMART',
    categoryTag: 'IT & Security Infrastructure',
    department: 'Greater Chennai Smart City Ltd',
    state: 'Tamil Nadu',
    title: 'Installation of Integrated City-Wide CCTV Surveillance & Command Network',
    valueFormatted: '₹1.45 Crore',
    emdFormatted: '₹2,90,000',
    deadlineDays: 9,
    baseChecklist: [
      { key: 'cat', label: 'Product category matched (IT Hardware & Surveillance)', checked: true, note: 'Profile keywords matched' },
      { key: 'exp', label: 'Similar municipal fiber/CCTV deployment completed', checked: false, note: 'Attach client completion letter' },
      { key: 'turnover', label: 'Annual IT turnover criteria satisfied', checked: true, note: 'Financial statements verified' },
      { key: 'docs', label: 'ISO 27001 & OEM Authorization certificate valid', checked: true, note: 'Active MAF attached' },
      { key: 'emd', label: 'EMD online portal payment verified', checked: true, note: 'Challan verified' },
      { key: 'specs', label: '4K PTZ ONVIF Profile-S & Redundant NVR storage', checked: false, note: 'Review OEM datasheet compliance' }
    ]
  }
];

/**
 * Flagship Live Interactive Hero Simulation Workbench.
 * Visitors can toggle real procurement sectors, click checklist items to watch the score animate,
 * and simulate corrigendum alerts in real-time.
 */
export const HeroTenderWorkspaceMockup: React.FC = () => {
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const scenario = LIVE_PRESETS[selectedScenarioIdx];

  const [activeChecklist, setActiveChecklist] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    LIVE_PRESETS[0].baseChecklist.forEach((it) => { map[it.key] = it.checked; });
    return map;
  });

  const [corrigendumActive, setCorrigendumActive] = useState(false);

  const handleScenarioChange = (idx: number) => {
    setSelectedScenarioIdx(idx);
    const newScenario = LIVE_PRESETS[idx];
    const map: Record<string, boolean> = {};
    newScenario.baseChecklist.forEach((it) => { map[it.key] = it.checked; });
    setActiveChecklist(map);
    setCorrigendumActive(false);
  };

  const toggleCheck = (key: string) => {
    setActiveChecklist((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Deterministic dynamic score calculation based on interactive user checkboxes
  const liveScore = useMemo(() => {
    let score = 35; // base sector & geography score
    const checkedCount = Object.values(activeChecklist).filter(Boolean).length;
    score += checkedCount * 10;
    if (corrigendumActive) score += 3;
    return Math.min(98, score);
  }, [activeChecklist, corrigendumActive]);

  const scoreCirc = 2 * Math.PI * 22;
  const strokeOffset = scoreCirc - (liveScore / 100) * scoreCirc;

  return (
    <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xl transition-all duration-300 dark:border-white/10 dark:bg-slate-900/90 dark:shadow-blue-950/20 sm:p-5">
      {/* Top Interactive Selector Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="pulse-indicator pulse-emerald" />
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
            LIVE TENDER SIMULATOR
          </span>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
          Try clicking checklist &amp; tabs below
        </span>
      </div>

      {/* Interactive Sector Switcher Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
        {LIVE_PRESETS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleScenarioChange(idx)}
            className={`truncate rounded-lg py-1.5 px-2 text-[11px] font-bold transition-all ${
              selectedScenarioIdx === idx
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {idx === 0 ? '💧 Pumps' : idx === 1 ? '☀️ Solar EPC' : '📹 CCTV Network'}
          </button>
        ))}
      </div>

      {/* Main Opportunity Card */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-100/80 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                {scenario.state}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {scenario.department}
              </span>
            </div>
            <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white sm:text-base">
              {scenario.title}
            </h3>
          </div>

          {/* Interactive Dynamic SVG Score Ring */}
          <div className="flex shrink-0 flex-col items-center">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 52 52">
                <circle cx="26" cy="26" r="22" className="text-slate-200 dark:text-slate-800" strokeWidth="4.5" fill="none" stroke="currentColor" />
                <circle
                  cx="26"
                  cy="26"
                  r="22"
                  strokeWidth="4.5"
                  strokeDasharray={scoreCirc}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-500"
                  stroke={liveScore >= 80 ? '#10b981' : liveScore >= 65 ? '#3b82f6' : '#f59e0b'}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {liveScore}
                </span>
                <span className="text-[8px] font-bold uppercase text-slate-400">FIT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Metrics Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-200/80 bg-white p-2 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Est. Value</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
              {scenario.valueFormatted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white p-2 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">EMD Required</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
              {scenario.emdFormatted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white p-2 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Deadline</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
              {corrigendumActive ? `${scenario.deadlineDays + 10} Days (Ext)` : `${scenario.deadlineDays} Days left`}
            </p>
          </div>
        </div>
      </div>

      {/* Corrigendum Simulator Toggle Bar */}
      <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-200/90 bg-amber-50/70 p-2.5 dark:border-amber-900/60 dark:bg-amber-950/30">
        <div className="flex items-center gap-2 text-xs">
          <Bell className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span className="font-semibold text-amber-900 dark:text-amber-200">
            {corrigendumActive ? 'Corrigendum #1 detected: +10 Day Extension applied' : 'Simulate Corrigendum Monitor'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCorrigendumActive(!corrigendumActive)}
          className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
            corrigendumActive
              ? 'bg-amber-600 text-white'
              : 'border border-amber-300 bg-white text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-300'
          }`}
        >
          {corrigendumActive ? 'Reset Alert' : 'Trigger Corrigendum'}
        </button>
      </div>

      {/* Interactive AI Eligibility Checklist */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Interactive AI Eligibility Checklist (Click to Test)
          </span>
          <span className="font-mono text-blue-600 dark:text-blue-400">
            {Object.values(activeChecklist).filter(Boolean).length}/6 Passed
          </span>
        </div>

        <div className="space-y-1.5">
          {scenario.baseChecklist.map((item) => {
            const isChecked = Boolean(activeChecklist[item.key]);
            return (
              <div
                key={item.key}
                onClick={() => toggleCheck(item.key)}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-all ${
                  isChecked
                    ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-950 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/80'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isChecked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Square className="h-4 w-4 text-slate-400 dark:text-slate-600" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${isChecked ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.note}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isChecked ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {isChecked ? 'PASS' : 'REQUIRED'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
        <span>Click any checkbox above to watch score update</span>
        <span className="font-mono text-emerald-600 dark:text-emerald-400">100% Deterministic Engine</span>
      </div>
    </div>
  );
};

/**
 * Visual Before-and-After Workflow Infographic (Manual vs Automated).
 */
export const BeforeAfterWorkflowVisual: React.FC = () => (
  <div className="grid gap-6 md:grid-cols-2">
    <div className="card-premium rounded-2xl border-rose-200/80 p-5 dark:border-rose-900/40">
      <div className="flex items-center justify-between border-b border-rose-100 pb-3 dark:border-rose-900/40">
        <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 text-rose-500" />
          Before: Fragmented Manual Bidding
        </h3>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          High Failure Rate
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        {[
          { step: '12+ Portals Checked Manually', detail: 'Employees spend 3–4 hours daily hunting CPPP, GeM & states' },
          { step: '120-Page PDF Clause Blindspots', detail: 'Crucial turnover, experience & EMD clauses missed under tight deadlines' },
          { step: 'Expired Certs & Stale Notices', detail: 'Disqualifications caused by lapsed ISO/GST or unnoticed corrigenda' },
          { step: 'Manual Spreadsheet Quotations', detail: 'Calculation errors in CGST/SGST vs IGST and formula typos' }
        ].map((row) => (
          <div key={row.step} className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50/40 p-3 text-xs dark:border-rose-950 dark:bg-rose-950/20">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-200 text-[10px] font-bold text-rose-800 dark:bg-rose-900 dark:text-rose-200">&times;</span>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{row.step}</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-400">{row.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="card-premium rounded-2xl border-emerald-200/80 p-5 dark:border-emerald-900/40">
      <div className="flex items-center justify-between border-b border-emerald-100 pb-3 dark:border-emerald-900/40">
        <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          After: Automated TenderSetu Operations
        </h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Centralized &amp; Verified
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        {[
          { step: 'Automated Hunter & Duplicate Merger', detail: 'Consolidates all portals into a single searchable stream' },
          { step: 'Gemini AI Reader + 6-Point Checklist', detail: 'Extracts specs, EMD & flags missing compliance evidence' },
          { step: 'Multi-Stage Corrigendum Radar', detail: 'Automated T-10 to T-1 deadline & certificate renewal alerts' },
          { step: 'Deterministic GST BOQ & PDF Export', detail: 'Exact tax math exported to Google Drive for authorized human sign-off' }
        ].map((row) => (
          <div key={row.step} className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 text-xs dark:border-emerald-950 dark:bg-emerald-950/20">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
 * Automated Tender-to-Business Pipeline SVG Diagram.
 */
export const PipelineArchitectureDiagram: React.FC = () => {
  const nodes = [
    { step: '01', title: 'Procurement Sources', sub: 'CPPP • GeM • GePNIC • State • PSU • Private' },
    { step: '02', title: 'Discovery & Dedup', sub: 'Normalize, hash-deduplicate & detect corrigenda' },
    { step: '03', title: 'AI Tender Reader', sub: 'Gemini extracts scope, specs, dates & eligibility' },
    { step: '04', title: 'Matching & Scoring', sub: '0–100 deterministic fit vs. profile & vault docs' },
    { step: '05', title: 'Quotes & Alerts', sub: 'Checklists, BOQ PDF drafts, T-10 to T-1 reminders' }
  ];

  return (
    <div className="card-premium rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-2">
        {nodes.map((n, i) => (
          <React.Fragment key={n.step}>
            <div className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <span className="font-mono text-xs font-extrabold text-blue-600 dark:text-blue-400">
                STAGE {n.step}
              </span>
              <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{n.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {n.sub}
              </p>
            </div>
            {i < nodes.length - 1 && (
              <div className="flex items-center justify-center py-1 lg:px-1">
                <svg className="h-5 w-5 rotate-90 text-blue-500 lg:rotate-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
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
    <div className="card-premium rounded-2xl overflow-hidden shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
        <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Interactive Live UI Preview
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
                    <span className="rounded bg-blue-50 px-2 py-0.5 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{row.portal}</span>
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
                Extracted Clause 4.2 indicates MSEs registered under Udyam for the quoted product category are eligible for EMD exemption upon attaching a valid Udyam Certificate. Verify Clause 4.2 in the official PDF before bidding.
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

export const SecurityArchitectureVisual: React.FC = () => (
  <div className="card-premium rounded-2xl p-5 shadow-xs">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
      <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <Lock className="h-4 w-4 text-blue-600" />
        Zero-Trust Tenant Data Architecture
      </span>
      <span className="font-mono text-[11px] text-emerald-600 font-bold">Zero Frontend Secrets</span>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <ShieldCheck className="h-5 w-5 text-blue-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">Salted Auth &amp; RBAC</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Iterative SHA-256 hashes, hashed sessions &amp; backend company scoping.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <Server className="h-5 w-5 text-emerald-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">Private Drive Vault</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Each tenant company gets an isolated Drive folder for certificates.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950">
        <Sparkles className="h-5 w-5 text-indigo-600" />
        <p className="mt-2 font-bold text-slate-900 dark:text-white">AI Privacy Filter</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">PAN, bank details &amp; passwords are never sent to Gemini AI endpoints.</p>
      </div>
    </div>
  </div>
);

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
  <div className="card-premium rounded-2xl p-5 shadow-sm">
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
  <div className="card-premium rounded-2xl p-5 shadow-sm">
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
  <div className="card-premium rounded-2xl p-5 shadow-sm">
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
  <div className="card-premium rounded-2xl p-5 shadow-sm">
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
