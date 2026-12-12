import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CalendarPlus,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  LayoutGrid,
  List
} from 'lucide-react';
import { BID_STAGE_META, daysRemaining, formatDateIn, formatInr } from '@/config/constants';
import { useToast } from '@/context/ToastContext';
import {
  buildGoogleCalendarUrl,
  callGasApi,
  downloadCsvReport,
  downloadTextFile
} from '@/services/apiClient';
import { BidStage, BidWithTender } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

/* ------------------------ BidPipelinePage ------------------------- */
export const BidPipelinePage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bids, setBids] = useState<BidWithTender[]>([]);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [editing, setEditing] = useState<BidWithTender | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<{
    stage: BidStage;
    quotedValueInr: string;
    emdPaid: boolean;
    submissionRef: string;
    notes: string;
    outcomeReason: string;
  }>({
    stage: 'INTERESTED',
    quotedValueInr: '0',
    emdPaid: false,
    submissionRef: '',
    notes: '',
    outcomeReason: ''
  });

  const loadBids = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<BidWithTender[]>('bids.list', {});
      setBids(list || []);
    } catch (err) {
      showToast('Failed to load bids', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBids();
  }, [loadBids]);

  const openEdit = (item: BidWithTender) => {
    setEditing(item);
    setForm({
      stage: item.bid.stage,
      quotedValueInr: String(item.bid.quoted_value_inr || 0),
      emdPaid: Boolean(item.bid.emd_paid),
      submissionRef: item.bid.submission_ref || '',
      notes: item.bid.notes || '',
      outcomeReason: item.bid.outcome_reason || ''
    });
  };

  const handleSaveBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await callGasApi('bids.upsert', {
        tenderId: editing.bid.tender_id,
        stage: form.stage,
        quotedValueInr: Number(form.quotedValueInr || 0),
        emdPaid: form.emdPaid,
        submissionRef: form.submissionRef,
        notes: form.notes,
        outcomeReason: form.outcomeReason
      });
      showToast('Bid updated', 'success');
      setEditing(null);
      await loadBids();
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    if (bids.length === 0) return;
    downloadCsvReport(
      'tendersetu_bid_pipeline.csv',
      ['Bid ID', 'Tender Title', 'Organization', 'Stage', 'Quoted Value INR', 'EMD Paid', 'Submission Ref', 'Closing Date', 'Outcome Reason'],
      bids.map((b) => [
        b.bid.bid_id,
        b.tender?.title || b.bid.tender_id,
        b.tender?.organization || '',
        b.bid.stage,
        b.bid.quoted_value_inr,
        b.bid.emd_paid ? 'Yes' : 'No',
        b.bid.submission_ref,
        b.tender?.closing_at || '',
        b.bid.outcome_reason
      ])
    );
  };

  return (
    <DashboardLayout
      title="Bid Management Pipeline"
      subtitle="Track bids from Interested through Submission & Award"
      actions={
        <>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>
          <Button size="sm" variant="outline" icon={<Download className="h-4 w-4" />} disabled={bids.length === 0} onClick={handleExportCsv}>
            Export CSV
          </Button>
        </>
      }
    >
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : bids.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet className="h-6 w-6" />}
          title="No tracked bids yet"
          description="Open Tender Discovery and click Track on any opportunity to add it to your Bid Pipeline."
          action={
            <Link to="/app/tenders">
              <Button>Browse Tenders</Button>
            </Link>
          }
        />
      ) : viewMode === 'kanban' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {BID_STAGE_META.map((col) => {
            const stageItems = bids.filter((b) => b.bid.stage === col.code);
            return (
              <Card key={col.code} padding="sm" className="flex flex-col">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {col.label}
                  </span>
                  <Badge tone={col.color}>{stageItems.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {stageItems.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">No bids in this stage</p>
                  ) : (
                    stageItems.map((item) => (
                      <div
                        key={item.bid.bid_id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <Link
                          to={`/app/tenders/${item.bid.tender_id}`}
                          className="font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {item.tender?.title || item.bid.tender_id}
                        </Link>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {item.tender?.organization} &bull; Closes: {formatDateIn(item.tender?.closing_at)}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                            {item.bid.quoted_value_inr ? formatInr(item.bid.quoted_value_inr) : 'No quote set'}
                          </span>
                          <Button size="sm" variant="ghost" icon={<Edit3 className="h-3.5 w-3.5" />} onClick={() => openEdit(item)}>
                            Update
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Tender</th>
                <th className="px-4 py-3 font-bold">Stage</th>
                <th className="px-4 py-3 font-bold">Quoted Value</th>
                <th className="px-4 py-3 font-bold">EMD</th>
                <th className="px-4 py-3 font-bold">Closing</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bids.map((item) => (
                <tr key={item.bid.bid_id}>
                  <td className="px-4 py-3">
                    <Link to={`/app/tenders/${item.bid.tender_id}`} className="font-semibold text-slate-900 hover:text-blue-600 dark:text-white">
                      {item.tender?.title || item.bid.tender_id}
                    </Link>
                    <p className="text-[11px] text-slate-500">{item.tender?.organization}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="blue">{item.bid.stage}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold">
                    {formatInr(item.bid.quoted_value_inr)}
                  </td>
                  <td className="px-4 py-3">{item.bid.emd_paid ? 'Paid' : 'Pending'}</td>
                  <td className="px-4 py-3">{formatDateIn(item.tender?.closing_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Update Bid Pipeline Stage"
        subtitle={editing?.tender?.title}
      >
        <form onSubmit={handleSaveBid} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Pipeline Stage"
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as BidStage })}
              options={BID_STAGE_META.map((s) => ({ value: s.code, label: s.label }))}
            />
            <Input
              label="Quoted Bid Value (INR)"
              type="number"
              min={0}
              value={form.quotedValueInr}
              onChange={(e) => setForm({ ...form, quotedValueInr: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Portal Submission Ref No."
              value={form.submissionRef}
              onChange={(e) => setForm({ ...form, submissionRef: e.target.value })}
              placeholder="e.g. BID/2026/8812"
            />
            <label className="flex items-center gap-2 pt-6 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.emdPaid}
                onChange={(e) => setForm({ ...form, emdPaid: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              EMD Paid / Exemption Submitted
            </label>
          </div>
          <Textarea
            label="Internal Preparation Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          {(form.stage === 'WON' || form.stage === 'LOST') && (
            <Input
              label="Award / Loss Reason (For Analytics)"
              value={form.outcomeReason}
              onChange={(e) => setForm({ ...form, outcomeReason: e.target.value })}
              placeholder="e.g. L1 competitive pricing / Technical disqualification"
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Bid Stage
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

/* ------------------------- DeadlinesPage -------------------------- */
export const DeadlinesPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bids, setBids] = useState<BidWithTender[]>([]);

  useEffect(() => {
    callGasApi<BidWithTender[]>('bids.list', {})
      .then((res) => setBids(res || []))
      .catch((err) => showToast('Failed to load deadlines', 'error', err instanceof Error ? err.message : 'Retry.'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const upcoming = bids
    .filter((b) => b.tender?.closing_at && b.bid.stage !== 'WON' && b.bid.stage !== 'LOST')
    .sort((a, b) => String(a.tender?.closing_at).localeCompare(String(b.tender?.closing_at)));

  const handleDownloadIcs = async (tenderId: string) => {
    try {
      const res = await callGasApi<{ fileName: string; icsContent: string }>('tenders.ics', { tenderId });
      downloadTextFile(res.fileName, res.icsContent, 'text/calendar;charset=utf-8');
      showToast('Calendar reminder downloaded', 'success');
    } catch (err) {
      showToast('Failed to export .ics', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  return (
    <DashboardLayout
      title="Deadline Manager & Calendar Sync"
      subtitle="Automated reminders run daily at T-10, T-5, T-48h, and T-24h IST"
    >
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : upcoming.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No upcoming submission deadlines"
          description="Track tenders in your Bid Pipeline to monitor submission dates and sync calendar reminders."
          action={
            <Link to="/app/tenders">
              <Button>Discover Tenders</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {upcoming.map((item) => {
            const t = item.tender!;
            const days = daysRemaining(t.closing_at);
            const urgentTone =
              days !== null && days <= 2 ? 'rose' : days !== null && days <= 7 ? 'amber' : 'blue';

            return (
              <Card key={item.bid.bid_id} padding="sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={urgentTone}>
                        {days !== null ? (days < 0 ? 'Closed' : `${days} day(s) left`) : 'Date TBD'}
                      </Badge>
                      <Badge tone="slate">{item.bid.stage}</Badge>
                      <span className="text-xs font-medium text-slate-500">{t.portal_name}</span>
                    </div>
                    <Link
                      to={`/app/tenders/${t.tender_id}`}
                      className="mt-1.5 block text-sm font-bold text-slate-900 hover:text-blue-600 dark:text-white"
                    >
                      {t.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Closing: <strong>{formatDateIn(t.closing_at)}</strong> &bull; {t.organization}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<Download className="h-3.5 w-3.5" />}
                      onClick={() => handleDownloadIcs(t.tender_id)}
                    >
                      .ics
                    </Button>
                    <a
                      href={buildGoogleCalendarUrl({
                        title: `[Bid Deadline] ${t.title}`,
                        details: `Portal: ${t.portal_name} | Ref: ${t.external_ref_no} | EMD: ${formatInr(t.emd_inr)}`,
                        location: t.state,
                        startIso: t.closing_at
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" /> Add to Google Calendar
                    </a>
                    <Link to={`/app/tenders/${t.tender_id}`}>
                      <Button size="sm" variant="primary" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                        Open
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};
