import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookmarkPlus,
  CheckCircle2,
  Columns3,
  Download,
  ExternalLink,
  Search,
  X
} from 'lucide-react';
import {
  INDIAN_STATES,
  PROCUREMENT_CATEGORIES,
  daysRemaining,
  formatDateIn,
  formatInr,
  safeJsonParse
} from '@/config/constants';
import { useToast } from '@/context/ToastContext';
import { callGasApi, downloadCsvReport } from '@/services/apiClient';
import { TenderComparisonResponse, TenderListItem } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  ScoreRing,
  Select,
  Skeleton
} from '@/components/ui/Primitives';

const COMPARE_STORAGE_KEY = 'ts_compare_ids';

export const TenderDiscoveryPage: React.FC = () => {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<TenderListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [portalFilter, setPortalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [minScore, setMinScore] = useState('0');

  // Persist comparison selections in sessionStorage to survive pagination and filter changes
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(COMPARE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [compareOpen, setCompareOpen] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [compareData, setCompareData] = useState<TenderComparisonResponse | null>(null);

  const loadTenders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callGasApi<{
        items: TenderListItem[];
        total: number;
        page: number;
        totalPages: number;
      }>('tenders.list', {
        page,
        limit: 15,
        search,
        state: stateFilter,
        portal: portalFilter,
        category: categoryFilter,
        minScore: Number(minScore || 0)
      });
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      showToast('Failed to load tenders', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [page, search, stateFilter, portalFilter, categoryFilter, minScore, showToast]);

  useEffect(() => {
    loadTenders();
  }, [loadTenders]);

  const toggleSelect = (tenderId: string) => {
    setSelectedIds((prev) => {
      let updated: string[];
      if (prev.includes(tenderId)) {
        updated = prev.filter((id) => id !== tenderId);
      } else {
        if (prev.length >= 3) {
          showToast('Comparison limit', 'warning', 'You can select up to 3 tenders to compare side by side.');
          return prev;
        }
        updated = [...prev, tenderId];
      }
      try {
        sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  const clearSelected = () => {
    setSelectedIds([]);
    try {
      sessionStorage.removeItem(COMPARE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) {
      showToast('Select at least 2 tenders', 'warning', 'Check 2 or 3 tenders across any page to compare.');
      return;
    }
    setComparing(true);
    setCompareOpen(true);
    try {
      const res = await callGasApi<TenderComparisonResponse>('tenders.compare', {
        tenderIds: selectedIds
      });
      setCompareData(res);
    } catch (err) {
      showToast('Comparison failed', 'error', err instanceof Error ? err.message : 'Retry.');
      setCompareOpen(false);
    } finally {
      setComparing(false);
    }
  };

  const handleShortlist = async (tenderId: string) => {
    try {
      await callGasApi('bids.upsert', { tenderId, stage: 'INTERESTED' });
      showToast('Added to Bid Pipeline', 'success');
      loadTenders();
    } catch (err) {
      showToast('Could not shortlist', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const handleExportCsv = () => {
    if (items.length === 0) return;
    downloadCsvReport(
      `tendersetu_matches_p${page}.csv`,
      ['Tender ID', 'Ref No', 'Portal', 'Title', 'Organization', 'State', 'Est. Value INR', 'EMD INR', 'Closing Date', 'Match Score', 'Eligibility'],
      items.map((it) => [
        it.tender.tender_id,
        it.tender.external_ref_no,
        it.tender.portal_name,
        it.tender.title,
        it.tender.organization,
        it.tender.state,
        it.tender.estimated_value_inr,
        it.tender.emd_inr,
        it.tender.closing_at,
        it.matchScore,
        it.eligibilityStatus
      ])
    );
  };

  return (
    <DashboardLayout
      title="Tender Discovery & Aggregator"
      subtitle={`${total} matched procurement notice(s) across connected portals`}
      actions={
        <>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-xs dark:border-blue-900 dark:bg-blue-950">
              <span className="font-semibold text-blue-700 dark:text-blue-300">
                {selectedIds.length}/3 Selected
              </span>
              <button
                type="button"
                onClick={clearSelected}
                aria-label="Clear selections"
                className="rounded p-0.5 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <Button
            size="sm"
            variant="outline"
            icon={<Columns3 className="h-4 w-4" />}
            disabled={selectedIds.length < 2}
            onClick={handleCompare}
          >
            Compare ({selectedIds.length}/3)
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={<Download className="h-4 w-4" />}
            disabled={items.length === 0}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Filter Bar */}
        <Card padding="sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <Input
                label="Search Keyword / Ref / Org"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. pump, solar, BHEL, cabling..."
              />
            </div>
            <Select
              label="State"
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All States' },
                ...INDIAN_STATES.map((s) => ({ value: s, label: s }))
              ]}
            />
            <Select
              label="Portal"
              value={portalFilter}
              onChange={(e) => {
                setPortalFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Portals' },
                { value: 'CPPP', label: 'CPPP' },
                { value: 'GEM', label: 'GeM' },
                { value: 'GEPNIC', label: 'NIC GePNIC' },
                { value: 'STATE', label: 'State Portals' },
                { value: 'PSU', label: 'PSU Portals' },
                { value: 'Private', label: 'Private RFQ' }
              ]}
            />
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Categories' },
                ...PROCUREMENT_CATEGORIES.map((c) => ({ value: c, label: c }))
              ]}
            />
            <Select
              label="Min Score"
              value={minScore}
              onChange={(e) => {
                setMinScore(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '0', label: 'Any Score (0+)' },
                { value: '50', label: 'Relevant (50+)' },
                { value: '70', label: 'High Fit (70+)' },
                { value: '85', label: 'Top Match (85+)' }
              ]}
            />
          </div>
        </Card>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} padding="sm">
                <Skeleton className="h-16 w-full" />
              </Card>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No matching tenders found"
            description="Adjust your search filters or wait for the next Tender Hunter cycle. You can also upload a private RFQ from your Dashboard."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const t = item.tender;
              const days = daysRemaining(t.closing_at);
              const isSelected = selectedIds.includes(t.tender_id);
              return (
                <Card key={t.tender_id} padding="sm" className="transition-colors hover:border-blue-300 dark:hover:border-blue-800">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(t.tender_id)}
                        aria-label={`Select ${t.title} for comparison`}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="blue">{t.portal_name}</Badge>
                          <Badge tone="slate">{t.state}</Badge>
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
                          {item.humanReviewed && (
                            <Badge tone="emerald">
                              <CheckCircle2 className="h-3 w-3" /> Reviewed
                            </Badge>
                          )}
                          {t.status !== 'ACTIVE' && <Badge tone="amber">{t.status}</Badge>}
                          {days !== null && days >= 0 && days <= 7 && (
                            <Badge tone="rose">Closes in {days}d</Badge>
                          )}
                        </div>

                        <Link
                          to={`/app/tenders/${t.tender_id}`}
                          className="mt-1.5 block text-sm font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {t.title}
                        </Link>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {t.organization} {t.external_ref_no ? `• Ref: ${t.external_ref_no}` : ''} &bull;{' '}
                          {t.category}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                          <span>
                            Est. Value:{' '}
                            <strong className="font-mono">
                              {t.estimated_value_inr ? formatInr(t.estimated_value_inr) : 'Verify PDF'}
                            </strong>
                          </span>
                          <span>
                            EMD:{' '}
                            <strong className="font-mono">
                              {t.emd_inr ? formatInr(t.emd_inr) : 'Verify PDF'}
                            </strong>
                          </span>
                          <span>
                            Closing: <strong>{formatDateIn(t.closing_at)}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 md:border-t-0 md:pt-0">
                      <ScoreRing score={item.matchScore} />
                      <div className="flex items-center gap-2">
                        {item.bidStage ? (
                          <Badge tone="indigo">{item.bidStage}</Badge>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={<BookmarkPlus className="h-3.5 w-3.5" />}
                            onClick={() => handleShortlist(t.tender_id)}
                          >
                            Track
                          </Button>
                        )}
                        <Link to={`/app/tenders/${t.tender_id}`}>
                          <Button size="sm" variant="primary" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                            Inspect
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}

            {/* Pagination */}
            <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Side-by-Side Spec & Commercial Comparison Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Side-by-Side Tender & Specification Comparison"
        subtitle="Compare financial thresholds, technical specs, commercial terms, and match scores."
        size="xl"
      >
        {comparing ? (
          <div className="space-y-3 py-6">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : compareData ? (
          <div className="space-y-4 overflow-x-auto">
            {compareData.companyCapabilities && (
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3 text-xs dark:border-blue-900 dark:bg-blue-950/30">
                <strong>Your Benchmark ({compareData.companyCapabilities.companyName}):</strong>{' '}
                Turnover {formatInr(compareData.companyCapabilities.annualTurnoverInr)} &bull;{' '}
                Experience {compareData.companyCapabilities.yearsInBusiness} yrs
              </div>
            )}
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="w-40 py-2.5 pr-3 font-bold text-slate-500">Parameter</th>
                  {compareData.comparisons.map((c) => (
                    <th key={c.tender.tender_id} className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                      {c.tender.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Portal / State</td>
                  {compareData.comparisons.map((c) => (
                    <td key={c.tender.tender_id} className="py-2.5 px-3">
                      {c.tender.portal_name} ({c.tender.state})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Match Score</td>
                  {compareData.comparisons.map((c) => (
                    <td key={c.tender.tender_id} className="py-2.5 px-3 font-mono font-bold text-blue-600">
                      {c.match ? `${c.match.total_score}/100` : 'N/A'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Est. Value / EMD</td>
                  {compareData.comparisons.map((c) => (
                    <td key={c.tender.tender_id} className="py-2.5 px-3 font-mono">
                      {formatInr(c.tender.estimated_value_inr)} / EMD {formatInr(c.tender.emd_inr)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Closing Date</td>
                  {compareData.comparisons.map((c) => (
                    <td key={c.tender.tender_id} className="py-2.5 px-3">
                      {formatDateIn(c.tender.closing_at)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Min Turnover / Exp</td>
                  {compareData.comparisons.map((c) => (
                    <td key={c.tender.tender_id} className="py-2.5 px-3">
                      {c.analysis
                        ? `${formatInr(c.analysis.min_turnover_inr)} / ${c.analysis.min_experience_years} yrs`
                        : 'Run AI Reader'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Technical Specs</td>
                  {compareData.comparisons.map((c) => {
                    const specs = safeJsonParse<Array<{ parameter: string; requirement: string }>>(
                      c.analysis?.technical_specs_json,
                      []
                    );
                    return (
                      <td key={c.tender.tender_id} className="py-2.5 px-3 align-top">
                        {specs.length > 0 ? (
                          <ul className="space-y-1">
                            {specs.slice(0, 4).map((sp, i) => (
                              <li key={i}>
                                <strong>{sp.parameter}:</strong> {sp.requirement}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-400">Not extracted yet</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-slate-500">Commercial Terms</td>
                  {compareData.comparisons.map((c) => {
                    const conds = safeJsonParse<Array<{ clause: string; detail: string }>>(
                      c.analysis?.commercial_conditions_json,
                      []
                    );
                    return (
                      <td key={c.tender.tender_id} className="py-2.5 px-3 align-top">
                        {conds.length > 0 ? (
                          <ul className="space-y-1">
                            {conds.slice(0, 4).map((cd, i) => (
                              <li key={i}>
                                <strong>{cd.clause}:</strong> {cd.detail}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-400">Not extracted yet</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
};
