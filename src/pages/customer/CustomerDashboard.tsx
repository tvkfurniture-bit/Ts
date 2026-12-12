import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  FolderLock,
  IndianRupee,
  Plus,
  Search,
  Sparkles
} from 'lucide-react';
import {
  INDIAN_STATES,
  PROCUREMENT_CATEGORIES,
  daysRemaining,
  formatDateIn,
  formatInr
} from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { callGasApi } from '@/services/apiClient';
import { BidWithTender, CustomerAnalytics, TenderListItem } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PipelineFunnelChart } from '@/components/shared/Charts';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  HumanReviewBanner,
  Input,
  KpiCard,
  Modal,
  ScoreRing,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

export const CustomerDashboard: React.FC = () => {
  const { workspace } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [topTenders, setTopTenders] = useState<TenderListItem[]>([]);
  const [bids, setBids] = useState<BidWithTender[]>([]);
  const [rfqOpen, setRfqOpen] = useState(false);
  const [savingRfq, setSavingRfq] = useState(false);
  const [rfqForm, setRfqForm] = useState({
    title: '',
    organization: '',
    external_ref_no: '',
    category: PROCUREMENT_CATEGORIES[0],
    state: workspace?.company?.primary_state || 'West Bengal',
    estimated_value_inr: '',
    emd_inr: '',
    closing_at: '',
    raw_text: ''
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [ana, tenderRes, bidRes] = await Promise.all([
        callGasApi<CustomerAnalytics>('analytics.customer', {}),
        callGasApi<{ items: TenderListItem[] }>('tenders.list', { page: 1, limit: 5 }),
        callGasApi<BidWithTender[]>('bids.list', {})
      ]);
      setAnalytics(ana);
      setTopTenders(tenderRes.items || []);
      setBids(bidRes || []);
    } catch (err) {
      showToast('Failed to load dashboard', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRfq(true);
    try {
      const res = await callGasApi<{ newTenderIds: string[] }>('tenders.ingestPrivateRfq', {
        ...rfqForm,
        estimated_value_inr: Number(rfqForm.estimated_value_inr || 0),
        emd_inr: Number(rfqForm.emd_inr || 0),
        closing_at: rfqForm.closing_at ? new Date(rfqForm.closing_at).toISOString() : ''
      });
      showToast('Private RFQ added', 'success', 'Opportunity scored against your profile.');
      setRfqOpen(false);
      setRfqForm({
        title: '',
        organization: '',
        external_ref_no: '',
        category: PROCUREMENT_CATEGORIES[0],
        state: workspace?.company?.primary_state || 'West Bengal',
        estimated_value_inr: '',
        emd_inr: '',
        closing_at: '',
        raw_text: ''
      });
      if (res.newTenderIds && res.newTenderIds[0]) {
        navigate(`/app/tenders/${res.newTenderIds[0]}`);
      } else {
        loadDashboard();
      }
    } catch (err) {
      showToast('Could not add RFQ', 'error', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setSavingRfq(false);
    }
  };

  const company = workspace?.company;
  const sub = workspace?.subscription;
  const urgentBids = bids.filter((b) => {
    if (!b.tender?.closing_at) return false;
    if (b.bid.stage === 'SUBMITTED' || b.bid.stage === 'WON' || b.bid.stage === 'LOST') return false;
    const d = daysRemaining(b.tender.closing_at);
    return d !== null && d >= 0 && d <= 10;
  });

  const onboardingSteps = [
    {
      label: 'Set annual turnover & matching keywords',
      done: Boolean(company && Number(company.annual_turnover_inr) > 0),
      to: '/app/profile'
    },
    {
      label: 'Upload GST, PAN or compliance certificates',
      done: Boolean(analytics && analytics.documentsHealth.total > 0),
      to: '/app/documents'
    },
    {
      label: 'Shortlist a tender to your Bid Pipeline',
      done: Boolean(analytics && (analytics.activeBidsCount > 0 || analytics.submittedCount > 0)),
      to: '/app/tenders'
    }
  ];
  const onboardingIncomplete = onboardingSteps.some((s) => !s.done);

  return (
    <DashboardLayout
      title={`Welcome, ${workspace?.user?.fullName || 'Partner'}`}
      subtitle={`${company?.company_name || 'Organization'} • ${sub?.plan_code || 'TRIAL'} Plan`}
      actions={
        <>
          <Button size="sm" variant="outline" icon={<Plus className="h-4 w-4" />} onClick={() => setRfqOpen(true)}>
            Add Private RFQ
          </Button>
          <Button size="sm" variant="primary" icon={<Search className="h-4 w-4" />} onClick={() => navigate('/app/tenders')}>
            Explore Tenders
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <HumanReviewBanner />

        {/* Onboarding Checklist if incomplete */}
        {!loading && onboardingIncomplete && (
          <Card className="border-blue-200 bg-blue-50/40 dark:border-blue-900/60 dark:bg-blue-950/20">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <Badge tone="blue">Quick Setup</Badge>
                <h2 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  Complete your procurement readiness setup
                </h2>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {onboardingSteps.map((s) => (
                  <Link
                    key={s.label}
                    to={s.to}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                      s.done
                        ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${s.done ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>{s.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* KPI Cards */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} padding="sm">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-3 h-7 w-20" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Matched Tenders"
              value={analytics?.totalMatchedTenders || 0}
              subtext={`${analytics?.highScoreMatches || 0} high-fit (Score ≥ 70)`}
              icon={<Sparkles className="h-5 w-5" />}
              tone="blue"
            />
            <KpiCard
              label="Active Bid Pipeline"
              value={analytics?.activeBidsCount || 0}
              subtext={`${analytics?.wonCount || 0} Won • ${analytics?.winRatePct || 0}% Win Rate`}
              icon={<FileText className="h-5 w-5" />}
              tone="indigo"
            />
            <KpiCard
              label="Estimated Pipeline Value"
              value={formatInr(analytics?.totalPipelineInr || 0)}
              subtext={`Won: ${formatInr(analytics?.wonValueInr || 0)}`}
              icon={<IndianRupee className="h-5 w-5" />}
              tone="emerald"
            />
            <KpiCard
              label="Compliance Vault"
              value={`${analytics?.documentsHealth.valid || 0} Valid`}
              subtext={`${(analytics?.documentsHealth.expiringSoon || 0) + (analytics?.documentsHealth.expired || 0)} expiring/expired`}
              icon={<FolderLock className="h-5 w-5" />}
              tone={(analytics?.documentsHealth.expired || 0) > 0 ? 'rose' : 'amber'}
            />
          </div>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Top Matched Opportunities */}
          <Card className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Matched Tenders
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ranked deterministically by category, state, eligibility &amp; deadline fit
                </p>
              </div>
              <Link
                to="/app/tenders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : topTenders.length === 0 ? (
              <EmptyState
                icon={<Search className="h-6 w-6" />}
                title="No tenders ingested yet"
                description="Matched tenders from connected government/PSU portals will appear here, or you can add a private RFQ directly."
                action={
                  <Button size="sm" onClick={() => setRfqOpen(true)}>
                    Add Private RFQ
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {topTenders.map((item) => {
                  const t = item.tender;
                  const days = daysRemaining(t.closing_at);
                  return (
                    <Link
                      key={t.tender_id}
                      to={`/app/tenders/${t.tender_id}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-blue-300 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-blue-800 dark:hover:bg-slate-800/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="blue">{t.portal_name}</Badge>
                          <Badge
                            tone={
                              item.eligibilityStatus === 'LIKELY_ELIGIBLE'
                                ? 'emerald'
                                : item.eligibilityStatus === 'PARTIAL_GAP'
                                  ? 'rose'
                                  : 'amber'
                            }
                          >
                            {item.eligibilityStatus.replace('_', ' ')}
                          </Badge>
                          {days !== null && days >= 0 && days <= 7 && (
                            <Badge tone="rose">{days}d left</Badge>
                          )}
                        </div>
                        <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                          {t.title}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {t.organization} &bull; {t.state} &bull; Est:{' '}
                          {t.estimated_value_inr ? formatInr(t.estimated_value_inr) : 'Verify PDF'} &bull; Closes:{' '}
                          {formatDateIn(t.closing_at)}
                        </p>
                      </div>
                      <ScoreRing score={item.matchScore} />
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Right Column: Urgent Deadlines + Bid Funnel */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <CalendarClock className="h-4 w-4 text-rose-600" />
                  Urgent Deadlines (&le; 10 Days)
                </h2>
                <Link to="/app/deadlines" className="text-xs font-semibold text-blue-600 hover:underline">
                  Calendar
                </Link>
              </div>
              {urgentBids.length === 0 ? (
                <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                  No active bids closing within the next 10 days.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {urgentBids.slice(0, 4).map((b) => {
                    const d = daysRemaining(b.tender?.closing_at);
                    return (
                      <Link
                        key={b.bid.bid_id}
                        to={`/app/tenders/${b.bid.tender_id}`}
                        className="flex items-center justify-between rounded-lg border border-rose-200/70 bg-rose-50/40 px-3 py-2 text-xs dark:border-rose-900/50 dark:bg-rose-950/20"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-semibold text-slate-900 dark:text-white">
                            {b.tender?.title}
                          </p>
                          <p className="text-[11px] text-slate-500">{b.bid.stage}</p>
                        </div>
                        <Badge tone="rose">{d}d left</Badge>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Bid Pipeline Funnel
                </h2>
                <Link to="/app/bids" className="text-xs font-semibold text-blue-600 hover:underline">
                  Manage
                </Link>
              </div>
              <PipelineFunnelChart
                stages={[
                  { label: 'Interested', count: analytics?.stageCounts.INTERESTED || 0, tone: 'bg-slate-600' },
                  { label: 'Under Review', count: analytics?.stageCounts.UNDER_REVIEW || 0, tone: 'bg-amber-600' },
                  { label: 'Preparing', count: analytics?.stageCounts.PREPARING || 0, tone: 'bg-blue-600' },
                  { label: 'Submitted', count: analytics?.stageCounts.SUBMITTED || 0, tone: 'bg-indigo-600' },
                  { label: 'Won', count: analytics?.stageCounts.WON || 0, tone: 'bg-emerald-600' }
                ]}
              />
            </Card>
          </div>
        </div>
      </div>

      {/* Add Private RFQ Modal */}
      <Modal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        title="Add Private RFQ or Direct Tender Notice"
        subtitle="Automatically scores eligibility & enables Gemini AI Tender Reader on your RFQ."
      >
        <form onSubmit={handleSubmitRfq} className="space-y-4">
          <Input
            label="Tender / RFQ Title *"
            required
            value={rfqForm.title}
            onChange={(e) => setRfqForm({ ...rfqForm, title: e.target.value })}
            placeholder="Supply of 10HP Centrifugal Pumps & Control Panels"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Issuing Organization *"
              required
              value={rfqForm.organization}
              onChange={(e) => setRfqForm({ ...rfqForm, organization: e.target.value })}
            />
            <Input
              label="Reference No"
              value={rfqForm.external_ref_no}
              onChange={(e) => setRfqForm({ ...rfqForm, external_ref_no: e.target.value })}
            />
            <Select
              label="Category"
              value={rfqForm.category}
              onChange={(e) => setRfqForm({ ...rfqForm, category: e.target.value })}
              options={PROCUREMENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Select
              label="State"
              value={rfqForm.state}
              onChange={(e) => setRfqForm({ ...rfqForm, state: e.target.value })}
              options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
            />
            <Input
              label="Estimated Value (INR)"
              type="number"
              min={0}
              value={rfqForm.estimated_value_inr}
              onChange={(e) => setRfqForm({ ...rfqForm, estimated_value_inr: e.target.value })}
            />
            <Input
              label="EMD Amount (INR)"
              type="number"
              min={0}
              value={rfqForm.emd_inr}
              onChange={(e) => setRfqForm({ ...rfqForm, emd_inr: e.target.value })}
            />
            <Input
              label="Closing Date"
              type="date"
              value={rfqForm.closing_at}
              onChange={(e) => setRfqForm({ ...rfqForm, closing_at: e.target.value })}
            />
          </div>
          <Textarea
            label="Scope, Technical Specs & Eligibility Text"
            rows={4}
            value={rfqForm.raw_text}
            onChange={(e) => setRfqForm({ ...rfqForm, raw_text: e.target.value })}
            placeholder="Paste tender scope, turnover criteria, required certificates, or delivery terms..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRfqOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingRfq}>
              Save &amp; Score Opportunity
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
