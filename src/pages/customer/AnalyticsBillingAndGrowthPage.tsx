import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  CheckCheck,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Gift,
  HelpCircle,
  IndianRupee,
  Send,
  Share2,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { formatDateIn, formatInr } from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  buildEmailShareUrl,
  buildLinkedInShareUrl,
  buildWhatsAppShareUrl,
  calculateClientTaxPreview,
  callGasApi,
  downloadCsvReport,
  readFileAsBase64
} from '@/services/apiClient';
import {
  CustomerAnalytics,
  LeadReferralRecord,
  NotificationRecord,
  PaymentRecord,
  ServiceRequestRecord
} from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DonutBreakdownChart, PipelineFunnelChart } from '@/components/shared/Charts';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  KpiCard,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

/* -------------------- CustomerAnalyticsPage ----------------------- */
export const CustomerAnalyticsPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CustomerAnalytics | null>(null);

  useEffect(() => {
    callGasApi<CustomerAnalytics>('analytics.customer', {})
      .then((res) => setData(res))
      .catch((err) => showToast('Failed to load analytics', 'error', err instanceof Error ? err.message : 'Retry.'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleExport = () => {
    if (!data) return;
    downloadCsvReport(
      'tendersetu_customer_analytics.csv',
      ['Metric', 'Value'],
      [
        ['Matched Tenders', data.totalMatchedTenders],
        ['High Score Matches (>=70)', data.highScoreMatches],
        ['Active Bids', data.activeBidsCount],
        ['Submitted Bids', data.submittedCount],
        ['Won Bids', data.wonCount],
        ['Lost Bids', data.lostCount],
        ['Win Rate %', data.winRatePct],
        ['Estimated Pipeline INR', data.totalPipelineInr],
        ['Won Value INR', data.wonValueInr],
        ['Quotations Created', data.quotationsCount]
      ]
    );
  };

  return (
    <DashboardLayout
      title="Performance Analytics"
      subtitle="Deterministic tender participation, win-rate & pipeline metrics"
      actions={
        <Button size="sm" variant="outline" icon={<Download className="h-4 w-4" />} disabled={!data} onClick={handleExport}>
          Export Summary CSV
        </Button>
      }
    >
      {loading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Win Rate" value={`${data.winRatePct}%`} subtext={`${data.wonCount} Won / ${data.lostCount} Lost`} icon={<Award className="h-5 w-5" />} tone="emerald" />
            <KpiCard label="Total Pipeline Value" value={formatInr(data.totalPipelineInr)} subtext={`${data.activeBidsCount} active bids`} icon={<TrendingUp className="h-5 w-5" />} tone="blue" />
            <KpiCard label="Won Contract Value" value={formatInr(data.wonValueInr)} subtext={`${data.quotationsCount} quotations drafted`} icon={<IndianRupee className="h-5 w-5" />} tone="indigo" />
            <KpiCard label="Matched Tenders" value={data.totalMatchedTenders} subtext={`${data.highScoreMatches} high-fit opportunities`} icon={<Sparkles className="h-5 w-5" />} tone="amber" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
                Bid Participation Funnel
              </h2>
              <PipelineFunnelChart
                stages={[
                  { label: 'Interested', count: data.stageCounts.INTERESTED, tone: 'bg-slate-600' },
                  { label: 'Under Review', count: data.stageCounts.UNDER_REVIEW, tone: 'bg-amber-600' },
                  { label: 'Preparing', count: data.stageCounts.PREPARING, tone: 'bg-blue-600' },
                  { label: 'Submitted', count: data.stageCounts.SUBMITTED, tone: 'bg-indigo-600' },
                  { label: 'Won', count: data.stageCounts.WON, tone: 'bg-emerald-600' },
                  { label: 'Lost', count: data.stageCounts.LOST, tone: 'bg-rose-600' }
                ]}
              />
            </Card>

            <Card>
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
                Compliance Document Health
              </h2>
              <DonutBreakdownChart
                centerLabel="Total Docs"
                centerValue={data.documentsHealth.total}
                segments={[
                  { label: 'Valid', value: data.documentsHealth.valid, hexColor: '#059669' },
                  { label: 'Expiring Soon', value: data.documentsHealth.expiringSoon, hexColor: '#D97706' },
                  { label: 'Expired', value: data.documentsHealth.expired, hexColor: '#DC2626' }
                ]}
              />
            </Card>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

/* -------------------- SubscriptionBillingPage --------------------- */
export const SubscriptionBillingPage: React.FC = () => {
  const { workspace, refreshWorkspace } = useAuth();
  const { showToast } = useToast();

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedCode, setSelectedCode] = useState('PRO');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [utrReference, setUtrReference] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      const list = await callGasApi<PaymentRecord[]>('billing.listPayments', {});
      setPayments(list || []);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const paidCatalog = (workspace?.catalog || []).filter((c) => Number(c.price_inr) > 0 && c.is_active);
  const chosen = paidCatalog.find((c) => c.service_code === selectedCode) || paidCatalog[0];
  const companyState = workspace?.company?.primary_state || 'West Bengal';
  const supplierState = workspace?.paymentSettings?.supplierState || 'West Bengal';
  const tax = chosen
    ? calculateClientTaxPreview(chosen.price_inr, chosen.gst_rate_pct, supplierState, companyState)
    : null;

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosen) return;
    setSubmitting(true);
    try {
      let proofPayload: { proofBase64?: string; proofMimeType?: string; proofFileName?: string } = {};
      if (proofFile) {
        const read = await readFileAsBase64(proofFile);
        proofPayload = {
          proofBase64: read.base64Data,
          proofMimeType: read.mimeType,
          proofFileName: read.fileName
        };
      }
      await callGasApi('billing.submitProof', {
        planOrServiceCode: chosen.service_code,
        paymentMethod,
        utrReference,
        ...proofPayload
      });
      showToast('Payment proof submitted', 'success', 'Plan activates as soon as Admin verifies your UTR.');
      setUtrReference('');
      setProofFile(null);
      await Promise.all([loadPayments(), refreshWorkspace()]);
    } catch (err) {
      showToast('Submission failed', 'error', err instanceof Error ? err.message : 'Check UTR.');
    } finally {
      setSubmitting(false);
    }
  };

  const sub = workspace?.subscription;

  return (
    <DashboardLayout title="Subscription & GST Invoices" subtitle="Manage plan quotas, submit UPI/NEFT payment proof, and download invoices">
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Subscription Card */}
          <Card className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Current Plan</h2>
              <Badge tone={sub?.status === 'ACTIVE' || sub?.status === 'TRIAL' ? 'emerald' : 'rose'}>
                {sub?.status || 'TRIAL'}
              </Badge>
            </div>
            <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{sub?.plan_code || 'TRIAL'}</p>
            <dl className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <dt className="text-slate-500">Valid Until</dt>
                <dd className="font-semibold">{formatDateIn(sub?.end_date)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">AI Quota Used</dt>
                <dd className="font-mono font-semibold">{sub?.ai_used_this_month || 0} / {sub?.ai_quota_monthly || 0}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Team Seats</dt>
                <dd className="font-mono font-semibold">{sub?.seat_limit || 1}</dd>
              </div>
              <div>
                <dt className="text-slate-500">API Access</dt>
                <dd className="font-semibold">{sub?.api_access_enabled ? 'Enabled' : 'Disabled'}</dd>
              </div>
            </dl>
          </Card>

          {/* Upgrade / Renew Proof Form */}
          <Card className="lg:col-span-7">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <CreditCard className="h-4 w-4 text-blue-600" /> Upgrade Plan or Purchase Add-On
            </h2>
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
              <p><strong>UPI ID:</strong> <span className="font-mono">{workspace?.paymentSettings?.upiId}</span></p>
              <p className="mt-1"><strong>Bank Transfer:</strong> {workspace?.paymentSettings?.bankAccountInfo}</p>
            </div>

            <form onSubmit={handleSubmitProof} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Select Plan / Service"
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  options={paidCatalog.map((c) => ({
                    value: c.service_code,
                    label: `${c.service_name} (${formatInr(c.price_inr)})`
                  }))}
                />
                <Select
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  options={[
                    { value: 'UPI', label: 'UPI Transfer' },
                    { value: 'NEFT', label: 'NEFT / RTGS / IMPS' },
                    { value: 'BANK', label: 'Bank Deposit' }
                  ]}
                />
              </div>

              {tax && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-xs dark:border-blue-900 dark:bg-blue-950/30">
                  <span>Base: {formatInr(tax.taxableInr)} + {tax.taxMode.replace('_', '+')}: {formatInr(tax.gstAmountInr)}</span>
                  <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-300">
                    Payable: {formatInr(tax.grandTotalInr)}
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="UTR / Transaction Ref *"
                  required
                  value={utrReference}
                  onChange={(e) => setUtrReference(e.target.value)}
                  placeholder="12-digit UTR or UPI Ref"
                />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    Payment Screenshot (Optional)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-slate-600"
                  />
                </div>
              </div>

              <Button type="submit" loading={submitting}>
                Submit Payment Proof for Verification
              </Button>
            </form>
          </Card>
        </div>

        {/* Payment & Invoice History */}
        <Card padding="none" className="overflow-x-auto">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Payment History &amp; GST Invoices
            </h2>
          </div>
          {payments.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">No payments submitted yet.</p>
          ) : (
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3 font-bold">Invoice No</th>
                  <th className="px-4 py-3 font-bold">Plan / Service</th>
                  <th className="px-4 py-3 font-bold">Total (INR)</th>
                  <th className="px-4 py-3 font-bold">UTR Ref</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">GST Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => (
                  <tr key={p.payment_id}>
                    <td className="px-4 py-3 font-mono font-semibold">{p.invoice_no}</td>
                    <td className="px-4 py-3">{p.plan_or_service_code}</td>
                    <td className="px-4 py-3 font-mono font-bold">{formatInr(p.total_amount_inr)}</td>
                    <td className="px-4 py-3 font-mono">{p.utr_reference}</td>
                    <td className="px-4 py-3">
                      <Badge tone={p.status === 'VERIFIED' ? 'emerald' : p.status === 'REJECTED' ? 'rose' : 'amber'}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.invoice_drive_url ? (
                        <a
                          href={p.invoice_drive_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> PDF
                        </a>
                      ) : (
                        <span className="text-slate-400">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

/* -------------------- ReferralsAndGrowthPage ---------------------- */
export const ReferralsAndGrowthPage: React.FC = () => {
  const { workspace } = useAuth();
  const { showToast } = useToast();
  const [referrals, setReferrals] = useState<LeadReferralRecord[]>([]);

  useEffect(() => {
    callGasApi<LeadReferralRecord[]>('referrals.list', {})
      .then((res) => setReferrals(res || []))
      .catch(() => {});
  }, []);

  const code = workspace?.company?.referral_code || '';
  const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const inviteUrl = `${origin}#/register?ref=${encodeURIComponent(code)}`;
  const shareText = `Manage government & private tenders effortlessly with TenderSetu. Use my partner referral code ${code} for a 14-day guided trial: ${inviteUrl}`;

  return (
    <DashboardLayout title="Referrals & Partner Growth" subtitle="Invite contractors, suppliers, and consortium partners">
      <div className="space-y-6">
        <Card>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <Badge tone="emerald">
                <Gift className="h-3.5 w-3.5" /> Partner Referral Program
              </Badge>
              <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                Your Referral Code: <span className="font-mono text-blue-600 dark:text-blue-400">{code}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Earn 10% referral credit on first verified paid subscription conversions from invited firms.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                icon={<Copy className="h-3.5 w-3.5" />}
                onClick={() => {
                  navigator.clipboard?.writeText(inviteUrl);
                  showToast('Referral link copied!', 'success');
                }}
              >
                Copy Link
              </Button>
              <a
                href={buildWhatsAppShareUrl(shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Share2 className="h-3.5 w-3.5" /> Share on WhatsApp
              </a>
              <a
                href={buildLinkedInShareUrl(inviteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                LinkedIn
              </a>
              <a
                href={buildEmailShareUrl('Invitation to TenderSetu Procurement Platform', shareText)}
                className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                Email Invite
              </a>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
            {inviteUrl}
          </div>
        </Card>

        <Card>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Referral Attribution Tracker ({referrals.length})
          </h3>
          {referrals.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No referrals registered with your code yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2 text-xs">
              {referrals.map((r) => (
                <div key={r.record_id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{r.company_name || r.name}</p>
                    <p className="text-slate-500">Joined {formatDateIn(r.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <Badge tone={r.status === 'CONVERTED' || r.status === 'REWARDED' ? 'emerald' : 'blue'}>
                      {r.status}
                    </Badge>
                    {Number(r.reward_inr) > 0 && (
                      <p className="mt-1 font-mono font-bold text-emerald-600">{formatInr(r.reward_inr)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

/* --------------------- SupportAndAddonsPage ----------------------- */
export const SupportAndAddonsPage: React.FC = () => {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [requestType, setRequestType] = useState<'SUPPORT_TICKET' | 'SPECIALIZED_ANALYSIS' | 'ASSISTED_BID'>('SUPPORT_TICKET');
  const [tenderId, setTenderId] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('NORMAL');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<ServiceRequestRecord[]>('requests.list', {});
      setRequests(list || []);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await callGasApi('requests.create', {
        requestType,
        tenderId,
        subject,
        description,
        priority
      });
      showToast('Request submitted', 'success');
      setSubject('');
      setDescription('');
      setTenderId('');
      await loadRequests();
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Support & On-Demand Bid Services" subtitle="Request Specialized Tender Analysis, Assisted Bid Documentation, or Support">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <HelpCircle className="h-4 w-4 text-blue-600" /> New Request / Ticket
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <Select
              label="Request Type"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as typeof requestType)}
              options={[
                { value: 'SUPPORT_TICKET', label: 'Platform Support Ticket' },
                { value: 'SPECIALIZED_ANALYSIS', label: 'Specialized Tender Analysis (₹499–₹1,999)' },
                { value: 'ASSISTED_BID', label: 'Assisted Bid Documentation (₹2,000–₹10,000)' }
              ]}
            />
            <Input
              label="Subject *"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of request"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Tender ID (Optional)"
                value={tenderId}
                onChange={(e) => setTenderId(e.target.value)}
                placeholder="TND_..."
              />
              <Select
                label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                options={[
                  { value: 'NORMAL', label: 'Normal' },
                  { value: 'HIGH', label: 'High (Urgent Deadline)' }
                ]}
              />
            </div>
            <Textarea
              label="Details *"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />} className="w-full">
              Submit Request
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Your Requests &amp; Deliverables ({requests.length})
          </h2>
          {loading ? (
            <Skeleton className="mt-4 h-36 w-full" />
          ) : requests.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No requests submitted yet.</p>
          ) : (
            <div className="mt-4 space-y-3 text-xs">
              {requests.map((r) => (
                <div key={r.request_id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{r.request_type}</Badge>
                      <Badge tone={r.status === 'COMPLETED' ? 'emerald' : 'amber'}>{r.status}</Badge>
                    </div>
                    <span className="text-[11px] text-slate-500">{formatDateIn(r.created_at)}</span>
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{r.subject}</h3>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">{r.description}</p>
                  {r.admin_notes && (
                    <p className="mt-2 rounded-lg bg-slate-50 p-2 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                      <strong>Team Note:</strong> {r.admin_notes}
                    </p>
                  )}
                  {r.deliverable_drive_url && (
                    <a
                      href={r.deliverable_drive_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open Deliverable
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

/* -------------------- NotificationCentrePage ---------------------- */
export const NotificationCentrePage: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<NotificationRecord[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<NotificationRecord[]>('notifications.list', { unreadOnly: false });
      setItems(list || []);
    } catch (err) {
      showToast('Load failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const markAll = async () => {
    await callGasApi('notifications.markAllRead', {});
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    showToast('All marked read', 'success');
  };

  return (
    <DashboardLayout
      title="Notification Centre"
      subtitle="Tender match digests, corrigendum alerts, deadline & expiry notices"
      actions={
        <Button size="sm" variant="outline" icon={<CheckCheck className="h-4 w-4" />} onClick={markAll}>
          Mark All Read
        </Button>
      }
    >
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications yet"
          description="Alerts for matched tenders, corrigenda, and approaching deadlines will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <Card
              key={n.notif_id}
              padding="sm"
              className={!n.is_read ? 'border-blue-300 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/20' : ''}
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={!n.is_read ? 'blue' : 'slate'}>{n.type}</Badge>
                    <span className="text-[11px] text-slate-500">{formatDateIn(n.created_at)}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{n.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
                </div>
                {n.link_path && (
                  <Button size="sm" variant="outline" onClick={() => navigate(n.link_path)}>
                    Open
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
