import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Code2,
  Download,
  Globe2,
  IndianRupee,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Upload
} from 'lucide-react';
import { INDIAN_STATES, PROCUREMENT_CATEGORIES, formatDateIn, formatInr } from '@/config/constants';
import { useToast } from '@/context/ToastContext';
import { callGasApi, downloadCsvReport } from '@/services/apiClient';
import { AdminExecutiveAnalytics, TenderSource } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DonutBreakdownChart, HorizontalBarChart } from '@/components/shared/Charts';
import {
  Badge,
  Button,
  Card,
  Input,
  KpiCard,
  Modal,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

/* ---------------------- AdminDashboardPage ------------------------ */
export const AdminDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminExecutiveAnalytics | null>(null);

  useEffect(() => {
    callGasApi<AdminExecutiveAnalytics>('admin.analytics', {})
      .then((res) => setData(res))
      .catch((err) => showToast('Failed to load admin KPIs', 'error', err instanceof Error ? err.message : 'Retry.'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleExport = () => {
    if (!data) return;
    downloadCsvReport(
      'tendersetu_admin_executive_report.csv',
      ['Metric', 'Value'],
      [
        ['Registered Companies', data.totalCompanies],
        ['Paid Subscribers', data.paidSubscribers],
        ['Verified Gross Revenue (INR)', data.verifiedRevenueInr],
        ['Verified Base Revenue Excl GST (INR)', data.verifiedBaseRevenueInr],
        ['Total Approved Expenses (INR)', data.totalExpensesInr],
        ['Net Operating Profit (INR)', data.netProfitInr],
        ['Trial-to-Paid Conversion (%)', data.growthMetrics.trialToPaidConversionPct],
        ['Referrals Count', data.growthMetrics.referralsCount],
        ['Referral Attribution Share (%)', data.growthMetrics.referralSharePct]
      ]
    );
  };

  return (
    <DashboardLayout
      title="Admin Executive Overview"
      subtitle="Verified revenue, expenses, net margin, and 60–90 day growth telemetry"
      actions={
        <Button size="sm" variant="outline" icon={<Download className="h-4 w-4" />} disabled={!data} onClick={handleExport}>
          Export CSV
        </Button>
      }
    >
      {loading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Verified Revenue (Incl. GST)"
              value={formatInr(data.verifiedRevenueInr)}
              subtext={`Base Excl. GST: ${formatInr(data.verifiedBaseRevenueInr)}`}
              icon={<IndianRupee className="h-5 w-5" />}
              tone="emerald"
            />
            <KpiCard
              label="Net Margin (Base - Expenses)"
              value={formatInr(data.netProfitInr)}
              subtext={`Expenses: ${formatInr(data.totalExpensesInr)}`}
              icon={<TrendingUp className="h-5 w-5" />}
              tone={data.netProfitInr >= 0 ? 'blue' : 'rose'}
            />
            <KpiCard
              label="Organizations & Paid Plans"
              value={`${data.totalCompanies} Orgs`}
              subtext={`${data.paidSubscribers} Paid (${data.growthMetrics.trialToPaidConversionPct}% conv.)`}
              icon={<Building2 className="h-5 w-5" />}
              tone="indigo"
            />
            <KpiCard
              label="Action Queue"
              value={`${data.pendingPaymentsCount} Payments`}
              subtext={`${data.openServiceRequestsCount} Open Tasks/Tickets • ${data.activeTendersCount} Active Tenders`}
              icon={<AlertTriangle className="h-5 w-5" />}
              tone={data.pendingPaymentsCount > 0 ? 'amber' : 'slate'}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
                Financial P&amp;L Breakdown (INR)
              </h2>
              <HorizontalBarChart
                data={[
                  {
                    label: 'Verified Base Revenue (Excl. GST)',
                    value: data.verifiedBaseRevenueInr,
                    displayValue: formatInr(data.verifiedBaseRevenueInr),
                    colorClass: 'bg-emerald-600'
                  },
                  {
                    label: 'Recorded Operational Expenses',
                    value: data.totalExpensesInr,
                    displayValue: formatInr(data.totalExpensesInr),
                    colorClass: 'bg-rose-600'
                  },
                  {
                    label: 'Net Operating Surplus',
                    value: Math.max(0, data.netProfitInr),
                    displayValue: formatInr(data.netProfitInr),
                    colorClass: 'bg-blue-600'
                  }
                ]}
              />
            </Card>

            <Card>
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
                Subscription Tier Distribution
              </h2>
              <DonutBreakdownChart
                centerLabel="Total Orgs"
                centerValue={data.totalCompanies}
                segments={[
                  { label: 'Trial', value: data.planBreakdown.TRIAL || 0, hexColor: '#64748B' },
                  { label: 'Starter (₹999)', value: data.planBreakdown.STARTER || 0, hexColor: '#2563EB' },
                  { label: 'Professional (₹2,999)', value: data.planBreakdown.PRO || 0, hexColor: '#059669' },
                  { label: 'Business (₹7,999)', value: data.planBreakdown.BUSINESS || 0, hexColor: '#6366F1' },
                  { label: 'Expired', value: data.planBreakdown.EXPIRED || 0, hexColor: '#DC2626' }
                ]}
              />
            </Card>
          </div>

          {/* 60-90 Day Measurable Growth Experiments */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge tone="blue">60–90 Day Measurable Growth Experiments</Badge>
                <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  Live Funnel &amp; Referral Attribution Telemetry
                </h2>
              </div>
              <div className="flex gap-2">
                <Link to="/admin/subscriptions">
                  <Button size="sm" variant="outline">Verify Payments</Button>
                </Link>
                <Link to="/admin/sources">
                  <Button size="sm" variant="primary">Manage Sources</Button>
                </Link>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-slate-500">Experiment 1: Trial &rarr; Paid Conversion</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  {data.growthMetrics.trialToPaidConversionPct}%
                </p>
                <p className="mt-1 text-slate-500">{data.paidSubscribers} paid of {data.totalCompanies} companies</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-slate-500">Experiment 2: Referral Share of Signups</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  {data.growthMetrics.referralSharePct}%
                </p>
                <p className="mt-1 text-slate-500">{data.growthMetrics.referralsCount} referral signups tracked</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-slate-500">Experiment 3: Inbound Website Leads</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  {data.growthMetrics.totalLeads}
                </p>
                <p className="mt-1 text-slate-500">Captured via Contact &amp; Google Forms</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
};

/* ------------------ AdminSourcesAndTendersPage -------------------- */
export const AdminSourcesAndTendersPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [sources, setSources] = useState<TenderSource[]>([]);
  const [runningHunter, setRunningHunter] = useState(false);
  const [runningAi, setRunningAi] = useState(false);

  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [sourceForm, setSourceForm] = useState({
    sourceId: '',
    sourceName: '',
    portalType: 'STATE',
    stateScope: 'All India',
    connectorType: 'XML_FEED',
    endpointUrl: '',
    parserConfig: '{\n  "rootTag": "tender",\n  "idTag": "tender_id",\n  "titleTag": "title",\n  "orgTag": "organization",\n  "closingTag": "closing_date",\n  "defaultState": "All India"\n}',
    isActive: true,
    pollIntervalHrs: '6',
    notes: ''
  });

  const [tenderModalOpen, setTenderModalOpen] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [tenderForm, setTenderForm] = useState({
    title: '',
    organization: '',
    external_ref_no: '',
    portal_name: 'CPPP',
    category: PROCUREMENT_CATEGORIES[0],
    state: 'West Bengal',
    estimated_value_inr: '',
    emd_inr: '',
    closing_at: '',
    source_url: '',
    raw_text: ''
  });

  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const [corrModalOpen, setCorrModalOpen] = useState(false);
  const [corrForm, setCorrForm] = useState({
    tenderId: '',
    changeType: 'DATE_EXTENDED',
    oldValue: '',
    newValue: '',
    docUrl: '',
    summary: ''
  });

  const loadSources = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<TenderSource[]>('admin.sources.list', {});
      setSources(list || []);
    } catch (err) {
      showToast('Load failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSources();
  }, [loadSources]);

  const handleRunHunter = async (sourceId?: string) => {
    setRunningHunter(true);
    try {
      const res = await callGasApi<{ totalInserted: number; totalDuplicates: number; processedSources: number }>(
        'admin.sources.runHunter',
        { sourceId }
      );
      showToast(
        'Tender Hunter completed',
        'success',
        `Sources: ${res.processedSources}, New: ${res.totalInserted}, Duplicates merged: ${res.totalDuplicates}`
      );
      await loadSources();
    } catch (err) {
      showToast('Hunter error', 'error', err instanceof Error ? err.message : 'Check source URLs.');
    } finally {
      setRunningHunter(false);
    }
  };

  const handleRunAiBatch = async () => {
    setRunningAi(true);
    try {
      const res = await callGasApi<{ recordsProcessed: number; aiCallsUsed: number }>(
        'admin.tenders.runAiBatch',
        {}
      );
      showToast('AI Batch completed', 'success', `Processed ${res.recordsProcessed} tender(s).`);
    } catch (err) {
      showToast('AI Batch error', 'error', err instanceof Error ? err.message : 'Check GEMINI_API_KEY.');
    } finally {
      setRunningAi(false);
    }
  };

  const openEditSource = (s?: TenderSource) => {
    if (s) {
      let formattedConfig = s.parser_config_json || '';
      try {
        formattedConfig = JSON.stringify(JSON.parse(s.parser_config_json || '{}'), null, 2);
      } catch {
        formattedConfig = s.parser_config_json || '';
      }
      setSourceForm({
        sourceId: s.source_id,
        sourceName: s.source_name,
        portalType: s.portal_type,
        stateScope: s.state_scope,
        connectorType: s.connector_type,
        endpointUrl: s.endpoint_url || '',
        parserConfig: formattedConfig,
        isActive: Boolean(s.is_active),
        pollIntervalHrs: String(s.poll_interval_hrs || 6),
        notes: s.notes || ''
      });
    } else {
      setSourceForm({
        sourceId: '',
        sourceName: '',
        portalType: 'STATE',
        stateScope: 'All India',
        connectorType: 'XML_FEED',
        endpointUrl: '',
        parserConfig: '{\n  "rootTag": "tender",\n  "idTag": "tender_id",\n  "titleTag": "title",\n  "orgTag": "organization",\n  "closingTag": "closing_date",\n  "defaultState": "All India"\n}',
        isActive: true,
        pollIntervalHrs: '6',
        notes: ''
      });
    }
    setSourceModalOpen(true);
  };

  const handleSaveSource = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate JSON syntax before sending
    if (sourceForm.parserConfig.trim()) {
      try {
        JSON.parse(sourceForm.parserConfig);
      } catch (err) {
        showToast('Invalid JSON Config', 'error', 'Check syntax (curly braces, quotes) in Parser Configuration.');
        return;
      }
    }
    try {
      await callGasApi('admin.sources.upsert', {
        ...sourceForm,
        parserConfig: sourceForm.parserConfig.trim(),
        pollIntervalHrs: Number(sourceForm.pollIntervalHrs || 6)
      });
      showToast('Source connector saved', 'success');
      setSourceModalOpen(false);
      await loadSources();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const handleIngestSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIngesting(true);
    try {
      const res = await callGasApi<{ inserted: number; duplicates: number }>('admin.tenders.ingest', {
        ...tenderForm,
        estimated_value_inr: Number(tenderForm.estimated_value_inr || 0),
        emd_inr: Number(tenderForm.emd_inr || 0),
        closing_at: tenderForm.closing_at ? new Date(tenderForm.closing_at).toISOString() : ''
      });
      showToast('Tender ingested', 'success', `Inserted: ${res.inserted}, Duplicates: ${res.duplicates}`);
      setTenderModalOpen(false);
      setTenderForm({
        title: '',
        organization: '',
        external_ref_no: '',
        portal_name: 'CPPP',
        category: PROCUREMENT_CATEGORIES[0],
        state: 'West Bengal',
        estimated_value_inr: '',
        emd_inr: '',
        closing_at: '',
        source_url: '',
        raw_text: ''
      });
    } catch (err) {
      showToast('Ingest failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setIngesting(false);
    }
  };

  const handleBulkCsvIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      showToast('Provide header + at least 1 tender row', 'warning');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const tenders = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj: Record<string, string | number> = {};
      headers.forEach((h, i) => { obj[h] = cols[i] || ''; });
      return {
        title: obj.title || '',
        organization: obj.organization || '',
        external_ref_no: obj.ref_no || obj.external_ref_no || '',
        portal_name: obj.portal || obj.portal_name || 'CSV Import',
        category: obj.category || 'General Goods & Services',
        state: obj.state || 'All India',
        estimated_value_inr: Number(obj.estimated_value_inr || 0),
        emd_inr: Number(obj.emd_inr || 0),
        closing_at: obj.closing_at ? new Date(String(obj.closing_at)).toISOString() : '',
        raw_text: String(obj.description || obj.raw_text || '')
      };
    });

    setIngesting(true);
    try {
      const res = await callGasApi<{ inserted: number; duplicates: number }>('admin.tenders.ingest', { tenders });
      showToast('CSV Bulk Ingestion Complete', 'success', `Inserted: ${res.inserted}, Duplicates: ${res.duplicates}`);
      setCsvModalOpen(false);
      setCsvText('');
    } catch (err) {
      showToast('CSV ingest failed', 'error', err instanceof Error ? err.message : 'Check formatting.');
    } finally {
      setIngesting(false);
    }
  };

  const handlePublishCorrigendum = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await callGasApi('admin.tenders.corrigendum', corrForm);
      showToast('Corrigendum published & alerts queued', 'success');
      setCorrModalOpen(false);
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Check Tender ID.');
    }
  };

  return (
    <DashboardLayout
      title="Tender Sources & Ingestion Console"
      subtitle="Manage government/PSU connectors, run Tender Hunter, and publish corrigenda"
      actions={
        <>
          <Button size="sm" variant="outline" icon={<Plus className="h-4 w-4" />} onClick={() => setTenderModalOpen(true)}>
            Add Tender
          </Button>
          <Button size="sm" variant="outline" icon={<Upload className="h-4 w-4" />} onClick={() => setCsvModalOpen(true)}>
            CSV Import
          </Button>
          <Button size="sm" variant="outline" onClick={() => setCorrModalOpen(true)}>
            Publish Corrigendum
          </Button>
          <Button size="sm" variant="secondary" loading={runningAi} icon={<Sparkles className="h-4 w-4" />} onClick={handleRunAiBatch}>
            Run AI Batch
          </Button>
          <Button size="sm" variant="primary" loading={runningHunter} icon={<Play className="h-4 w-4" />} onClick={() => handleRunHunter()}>
            Run Hunter
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Card padding="none" className="overflow-x-auto">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Configurable Source Connectors ({sources.length})
              </h2>
            </div>
            <Button size="sm" variant="outline" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => openEditSource()}>
              New Source
            </Button>
          </div>

          {loading ? (
            <div className="p-5">
              <Skeleton className="h-48 w-full" />
            </div>
          ) : (
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3 font-bold">Source Name</th>
                  <th className="px-4 py-3 font-bold">Type</th>
                  <th className="px-4 py-3 font-bold">Connector</th>
                  <th className="px-4 py-3 font-bold">State Scope</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Last Run</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sources.map((s) => (
                  <tr key={s.source_id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{s.source_name}</p>
                      <p className="max-w-xs truncate font-mono text-[11px] text-slate-500">
                        {s.endpoint_url || 'Endpoint unconfigured'}
                      </p>
                    </td>
                    <td className="px-4 py-3"><Badge tone="slate">{s.portal_type}</Badge></td>
                    <td className="px-4 py-3 font-mono">{s.connector_type}</td>
                    <td className="px-4 py-3">{s.state_scope}</td>
                    <td className="px-4 py-3">
                      <Badge tone={s.is_active ? 'emerald' : 'slate'}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {s.last_status} {s.last_run_at ? `(${formatDateIn(s.last_run_at)})` : ''}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => openEditSource(s)}>
                        Configure
                      </Button>
                      {s.is_active && s.connector_type !== 'MANUAL' && (
                        <Button size="sm" variant="outline" icon={<RefreshCw className="h-3 w-3" />} onClick={() => handleRunHunter(s.source_id)}>
                          Sync
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {/* Configure Source Modal with Direct JSON Parser Configuration Box */}
      <Modal open={sourceModalOpen} onClose={() => setSourceModalOpen(false)} title="Configure Tender Source Connector">
        <form onSubmit={handleSaveSource} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Source Name *"
              required
              value={sourceForm.sourceName}
              onChange={(e) => setSourceForm({ ...sourceForm, sourceName: e.target.value })}
            />
            <Select
              label="Portal Type"
              value={sourceForm.portalType}
              onChange={(e) => setSourceForm({ ...sourceForm, portalType: e.target.value })}
              options={[
                { value: 'CPPP', label: 'CPPP' },
                { value: 'GEM', label: 'GeM' },
                { value: 'GEPNIC', label: 'NIC GePNIC' },
                { value: 'STATE', label: 'State Portal' },
                { value: 'PSU', label: 'PSU Portal' },
                { value: 'PRIVATE', label: 'Private Procurement' }
              ]}
            />
            <Select
              label="Connector Method"
              value={sourceForm.connectorType}
              onChange={(e) => setSourceForm({ ...sourceForm, connectorType: e.target.value })}
              options={[
                { value: 'XML_FEED', label: 'Official XML Feed' },
                { value: 'RSS', label: 'RSS / Atom Feed' },
                { value: 'JSON_API', label: 'Authorized JSON API' },
                { value: 'EMAIL_PARSER', label: 'Gmail TenderAlerts Parser' },
                { value: 'MANUAL', label: 'Manual / CSV Curated' }
              ]}
            />
            <Select
              label="State Scope"
              value={sourceForm.stateScope}
              onChange={(e) => setSourceForm({ ...sourceForm, stateScope: e.target.value })}
              options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
            />
          </div>

          <Input
            label="Authorized Feed / API Endpoint URL"
            value={sourceForm.endpointUrl}
            onChange={(e) => setSourceForm({ ...sourceForm, endpointUrl: e.target.value })}
            placeholder="https://..."
          />

          {/* Dedicated Parser Configuration JSON Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Parser Configuration (JSON)
              </label>
              <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 flex items-center gap-1">
                <Code2 className="h-3 w-3" /> XML / JSON Tags
              </span>
            </div>
            <Textarea
              rows={4}
              value={sourceForm.parserConfig}
              onChange={(e) => setSourceForm({ ...sourceForm, parserConfig: e.target.value })}
              className="font-mono text-xs"
              placeholder='{\n  "rootTag": "tender",\n  "idTag": "tender_id",\n  "titleTag": "title",\n  "orgTag": "organization",\n  "closingTag": "closing_date"\n}'
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={sourceForm.isActive}
              onChange={(e) => setSourceForm({ ...sourceForm, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Connector Active in Scheduled Hunter
          </label>

          <Textarea
            label="Notes"
            rows={2}
            value={sourceForm.notes}
            onChange={(e) => setSourceForm({ ...sourceForm, notes: e.target.value })}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSourceModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Connector</Button>
          </div>
        </form>
      </Modal>

      {/* Add Single Tender Modal */}
      <Modal open={tenderModalOpen} onClose={() => setTenderModalOpen(false)} title="Ingest Curated / Official Tender">
        <form onSubmit={handleIngestSingle} className="space-y-4">
          <Input label="Tender Title *" required value={tenderForm.title} onChange={(e) => setTenderForm({ ...tenderForm, title: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Organization *" required value={tenderForm.organization} onChange={(e) => setTenderForm({ ...tenderForm, organization: e.target.value })} />
            <Input label="Reference No" value={tenderForm.external_ref_no} onChange={(e) => setTenderForm({ ...tenderForm, external_ref_no: e.target.value })} />
            <Input label="Portal Name" value={tenderForm.portal_name} onChange={(e) => setTenderForm({ ...tenderForm, portal_name: e.target.value })} />
            <Select label="State" value={tenderForm.state} onChange={(e) => setTenderForm({ ...tenderForm, state: e.target.value })} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
            <Select label="Category" value={tenderForm.category} onChange={(e) => setTenderForm({ ...tenderForm, category: e.target.value })} options={PROCUREMENT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <Input label="Closing Date" type="date" value={tenderForm.closing_at} onChange={(e) => setTenderForm({ ...tenderForm, closing_at: e.target.value })} />
            <Input label="Estimated Value (INR)" type="number" min={0} value={tenderForm.estimated_value_inr} onChange={(e) => setTenderForm({ ...tenderForm, estimated_value_inr: e.target.value })} />
            <Input label="EMD (INR)" type="number" min={0} value={tenderForm.emd_inr} onChange={(e) => setTenderForm({ ...tenderForm, emd_inr: e.target.value })} />
          </div>
          <Input label="Official Source URL" value={tenderForm.source_url} onChange={(e) => setTenderForm({ ...tenderForm, source_url: e.target.value })} />
          <Textarea label="Scope & Eligibility Text" rows={3} value={tenderForm.raw_text} onChange={(e) => setTenderForm({ ...tenderForm, raw_text: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTenderModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={ingesting}>Ingest &amp; Score</Button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Modal */}
      <Modal open={csvModalOpen} onClose={() => setCsvModalOpen(false)} title="Bulk CSV Tender Import">
        <form onSubmit={handleBulkCsvIngest} className="space-y-4">
          <p className="text-xs text-slate-500">
            Required header columns: <code>title,organization,ref_no,portal,category,state,estimated_value_inr,emd_inr,closing_at,description</code>
          </p>
          <Textarea
            rows={8}
            required
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="title,organization,ref_no,portal,category,state,estimated_value_inr,emd_inr,closing_at,description"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCsvModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={ingesting}>Import CSV Batch</Button>
          </div>
        </form>
      </Modal>

      {/* Publish Corrigendum Modal */}
      <Modal open={corrModalOpen} onClose={() => setCorrModalOpen(false)} title="Publish Tender Corrigendum">
        <form onSubmit={handlePublishCorrigendum} className="space-y-4">
          <Input label="Target Tender ID *" required value={corrForm.tenderId} onChange={(e) => setCorrForm({ ...corrForm, tenderId: e.target.value })} placeholder="TND_..." />
          <Select
            label="Change Type"
            value={corrForm.changeType}
            onChange={(e) => setCorrForm({ ...corrForm, changeType: e.target.value })}
            options={[
              { value: 'DATE_EXTENDED', label: 'Closing Date Extended' },
              { value: 'SPEC_AMENDED', label: 'Specification / Commercial Amended' },
              { value: 'ADDENDUM', label: 'New Addendum Document' },
              { value: 'CANCELLED', label: 'Tender Cancelled' }
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Previous Value (or YYYY-MM-DD)" value={corrForm.oldValue} onChange={(e) => setCorrForm({ ...corrForm, oldValue: e.target.value })} />
            <Input label="Updated Value (or YYYY-MM-DD)" value={corrForm.newValue} onChange={(e) => setCorrForm({ ...corrForm, newValue: e.target.value })} />
          </div>
          <Textarea label="Notice Summary *" required rows={3} value={corrForm.summary} onChange={(e) => setCorrForm({ ...corrForm, summary: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCorrModalOpen(false)}>Cancel</Button>
            <Button type="submit">Publish &amp; Alert Matched Customers</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
