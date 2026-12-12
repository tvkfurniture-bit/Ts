import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CalendarPlus,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Send,
  Share2,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { formatDateIn, formatInr, safeJsonParse } from '@/config/constants';
import { useToast } from '@/context/ToastContext';
import {
  buildEmailShareUrl,
  buildGoogleCalendarUrl,
  buildWhatsAppShareUrl,
  callGasApi,
  downloadTextFile
} from '@/services/apiClient';
import { EligibilityChecklistItem, TenderDetailResponse } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  HumanReviewBanner,
  ScoreRing,
  Skeleton
} from '@/components/ui/Primitives';

export const TenderDetailPage: React.FC = () => {
  const { tenderId } = useParams<{ tenderId: string }>();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<TenderDetailResponse | null>(null);
  const [checklist, setChecklist] = useState<EligibilityChecklistItem[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  const [question, setQuestion] = useState('');
  const [askingAi, setAskingAi] = useState(false);
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string; disclaimer: string }>>([]);

  const loadDetail = useCallback(async () => {
    if (!tenderId) return;
    setLoading(true);
    try {
      const res = await callGasApi<TenderDetailResponse>('tenders.detail', { tenderId });
      setDetail(res);
      setChecklist(safeJsonParse<EligibilityChecklistItem[]>(res.match?.checklist_json, []));
    } catch (err) {
      showToast('Failed to load tender', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [tenderId, showToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleRunAiReader = async () => {
    if (!tenderId) return;
    setAnalyzing(true);
    try {
      await callGasApi('ai.analyzeTender', { tenderId });
      showToast('AI analysis complete', 'success', 'Review extracted specifications and checklist.');
      await loadDetail();
    } catch (err) {
      showToast('AI analysis failed', 'error', err instanceof Error ? err.message : 'Check quota or key.');
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleChecklistItem = (key: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.key === key
          ? {
              ...item,
              checked: !item.checked,
              status: !item.checked ? 'PASS' : 'REVIEW_REQUIRED'
            }
          : item
      )
    );
  };

  const handleConfirmHumanReview = async () => {
    if (!tenderId) return;
    setSavingReview(true);
    try {
      await callGasApi('eligibility.confirmReview', { tenderId, checklist });
      showToast('Human review recorded', 'success', 'Eligibility checklist audit timestamp saved.');
      await loadDetail();
    } catch (err) {
      showToast('Failed to save review', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleTrackBid = async () => {
    if (!tenderId) return;
    try {
      await callGasApi('bids.upsert', { tenderId, stage: 'UNDER_REVIEW' });
      showToast('Bid added to pipeline', 'success', 'Moved to Under Review stage.');
      await loadDetail();
    } catch (err) {
      showToast('Could not update bid', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const handleDownloadIcs = async () => {
    if (!tenderId) return;
    try {
      const res = await callGasApi<{ fileName: string; icsContent: string }>('tenders.ics', { tenderId });
      downloadTextFile(res.fileName, res.icsContent, 'text/calendar;charset=utf-8');
      showToast('Calendar file downloaded', 'success');
    } catch (err) {
      showToast('Calendar export failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenderId || !question.trim()) return;
    setAskingAi(true);
    try {
      const res = await callGasApi<{ answer: string; disclaimer: string }>('ai.askTender', {
        tenderId,
        question
      });
      setQaHistory((prev) => [...prev, { q: question, a: res.answer, disclaimer: res.disclaimer }]);
      setQuestion('');
    } catch (err) {
      showToast('AI Assistant error', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setAskingAi(false);
    }
  };

  const handleRequestSpecializedAnalysis = async () => {
    if (!detail) return;
    try {
      await callGasApi('requests.create', {
        requestType: 'SPECIALIZED_ANALYSIS',
        tenderId: detail.tender.tender_id,
        subject: `Specialized Tender Analysis: ${detail.tender.title}`,
        description: `Requesting human-verified eligibility & commercial risk matrix for Ref ${detail.tender.external_ref_no || detail.tender.tender_id}.`,
        priority: 'HIGH'
      });
      showToast('Specialized Analysis Requested', 'success', 'Track progress under Support & Add-Ons.');
    } catch (err) {
      showToast('Request failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Tender Intelligence">
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!detail) {
    return (
      <DashboardLayout title="Tender Not Found">
        <Card>
          <p className="text-sm text-slate-600 dark:text-slate-300">Requested tender could not be loaded.</p>
          <Button className="mt-4" onClick={() => navigate('/app/tenders')}>
            Back to Discovery
          </Button>
        </Card>
      </DashboardLayout>
    );
  }

  const { tender, analysis, match, bid, corrigenda, crossPostedSources } = detail;
  const specs = safeJsonParse<Array<{ parameter: string; requirement: string }>>(analysis?.technical_specs_json, []);
  const commercial = safeJsonParse<Array<{ clause: string; detail: string }>>(analysis?.commercial_conditions_json, []);
  const requiredCerts = safeJsonParse<string[]>(analysis?.required_certs_json, []);
  const riskFlags = safeJsonParse<string[]>(analysis?.risk_flags_json, []);
  const missingDocs = safeJsonParse<string[]>(match?.missing_docs_json, []);

  const shareMessage = `Tender Opportunity: ${tender.title} (${tender.organization}) | Est: ${formatInr(tender.estimated_value_inr)} | Closing: ${formatDateIn(tender.closing_at)}`;

  return (
    <DashboardLayout
      title="Tender Intelligence & Checklist"
      subtitle={`${tender.portal_name} • ${tender.external_ref_no || tender.tender_id}`}
      actions={
        <Button size="sm" variant="outline" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate('/app/tenders')}>
          All Tenders
        </Button>
      }
    >
      <div className="space-y-6">
        <HumanReviewBanner />

        {/* Header Summary Card */}
        <Card>
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">{tender.portal_name}</Badge>
                <Badge tone="slate">{tender.state}</Badge>
                <Badge tone="slate">{tender.category}</Badge>
                <Badge tone={tender.status === 'ACTIVE' ? 'emerald' : 'amber'}>{tender.status}</Badge>
                {match?.human_reviewed && (
                  <Badge tone="emerald">
                    <ShieldCheck className="h-3 w-3" /> Human Verified
                  </Badge>
                )}
              </div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {tender.title}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {tender.organization} {tender.department ? `• ${tender.department}` : ''}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {match && (
                <div className="text-center">
                  <ScoreRing score={match.total_score} size={58} />
                  <p className="mt-1 text-[11px] font-semibold text-slate-500">Match Score</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Estimated Value</p>
              <p className="mt-0.5 font-mono text-sm font-bold">
                {tender.estimated_value_inr ? formatInr(tender.estimated_value_inr) : 'Verify PDF'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">EMD Required</p>
              <p className="mt-0.5 font-mono text-sm font-bold">
                {tender.emd_inr ? formatInr(tender.emd_inr) : 'Verify PDF'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Closing Date</p>
              <p className="mt-0.5 text-sm font-bold">{formatDateIn(tender.closing_at)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Bid Pipeline</p>
              <p className="mt-0.5 text-sm font-bold text-blue-600 dark:text-blue-400">
                {bid ? bid.stage : 'Not Tracked'}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button
              size="sm"
              variant="primary"
              icon={<FileText className="h-4 w-4" />}
              onClick={() => navigate(`/app/quotations?tenderId=${tender.tender_id}`)}
            >
              Generate Draft Quotation
            </Button>
            <Button size="sm" variant="secondary" onClick={handleTrackBid}>
              {bid ? `Stage: ${bid.stage}` : 'Add to Bid Pipeline'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              loading={analyzing}
              icon={<Sparkles className="h-4 w-4" />}
              onClick={handleRunAiReader}
            >
              {analysis ? 'Refresh AI Reader' : 'Run AI Tender Reader'}
            </Button>
            <Button size="sm" variant="outline" icon={<Download className="h-4 w-4" />} onClick={handleDownloadIcs}>
              .ics Reminder
            </Button>
            {tender.closing_at && (
              <a
                href={buildGoogleCalendarUrl({
                  title: `[Bid Deadline] ${tender.title}`,
                  details: shareMessage,
                  location: tender.state,
                  startIso: tender.closing_at
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <CalendarPlus className="h-3.5 w-3.5" /> Google Calendar
              </a>
            )}
            {tender.source_url && (
              <a
                href={tender.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Official Source
              </a>
            )}
            <a
              href={buildWhatsAppShareUrl(shareMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Share2 className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <a
              href={buildEmailShareUrl(`Tender: ${tender.title}`, shareMessage)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Email
            </a>
          </div>
        </Card>

        {/* Corrigenda & Duplicate Sources */}
        {corrigenda.length > 0 && (
          <Card className="border-amber-300 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/20">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4" /> Corrigenda &amp; Amendments ({corrigenda.length})
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {corrigenda.map((c) => (
                <div key={c.corrigendum_id} className="rounded-lg border border-amber-200 bg-white p-3 dark:border-amber-900 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <Badge tone="amber">{c.change_type}</Badge>
                    <span className="text-[11px] text-slate-500">{formatDateIn(c.detected_at)}</span>
                  </div>
                  <p className="mt-1.5 text-slate-700 dark:text-slate-300">{c.summary}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    Old: {c.old_value || '-'} &rarr; New: {c.new_value || '-'}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {crossPostedSources.length > 0 && (
          <Card padding="sm">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong>Duplicate Detector:</strong> Also detected on{' '}
              {crossPostedSources.map((s) => s.portal_name).join(', ')} and consolidated here.
            </p>
          </Card>
        )}

        {/* 2-Column Intelligence & 6-Point Checklist */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* 6-Point Eligibility Checklist */}
          <Card className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                6-Point Eligibility Checklist
              </h2>
              <Badge tone={match?.human_reviewed ? 'emerald' : 'amber'}>
                {match?.human_reviewed ? 'Reviewed' : 'Review Required'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Verify each requirement against the official PDF and confirm your human review sign-off.
            </p>

            <div className="mt-4 space-y-2.5">
              {checklist.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleChecklistItem(item.key)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{item.label}</span>
                      <Badge
                        tone={
                          item.status === 'PASS'
                            ? 'emerald'
                            : item.status === 'GAP'
                              ? 'rose'
                              : 'amber'
                        }
                      >
                        {item.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{item.note}</p>
                  </div>
                </label>
              ))}
            </div>

            {missingDocs.length > 0 && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                <strong>Missing Evidence Flagged:</strong> {missingDocs.join(', ')}.{' '}
                <Link to="/app/documents" className="font-semibold underline">
                  Upload in Document Vault
                </Link>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="primary"
                loading={savingReview}
                icon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleConfirmHumanReview}
              >
                Confirm Authorized Human Review
              </Button>
              <Button variant="outline" size="sm" onClick={handleRequestSpecializedAnalysis}>
                Request Specialized Human Analysis (₹999)
              </Button>
            </div>
          </Card>

          {/* AI Extracted Scope, Specs & Commercial Conditions */}
          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Tender Reader Intelligence
              </h2>
              {analysis && (
                <Badge tone="indigo">
                  Confidence {analysis.confidence_score}% &bull; {analysis.model_used}
                </Badge>
              )}
            </div>

            {!analysis ? (
              <div className="py-10 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-blue-600" />
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  AI extraction not run yet for this tender
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Run Gemini AI Tender Reader to extract technical specifications, commercial
                  clauses, turnover thresholds, and risk flags.
                </p>
                <Button className="mt-4" loading={analyzing} onClick={handleRunAiReader}>
                  Run AI Tender Reader Now
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-5 text-xs">
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-slate-500">Scope Summary</h3>
                  <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">
                    {analysis.scope_summary || 'No scope summary extracted.'}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                    <span className="text-slate-500">Min Turnover</span>
                    <p className="mt-0.5 font-mono font-bold">
                      {analysis.min_turnover_inr ? formatInr(analysis.min_turnover_inr) : 'Not stated'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                    <span className="text-slate-500">Min Experience</span>
                    <p className="mt-0.5 font-mono font-bold">
                      {analysis.min_experience_years ? `${analysis.min_experience_years} Years` : 'Not stated'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                    <span className="text-slate-500">Required Certs</span>
                    <p className="mt-0.5 font-semibold">
                      {requiredCerts.length > 0 ? requiredCerts.join(', ') : 'Standard'}
                    </p>
                  </div>
                </div>

                {specs.length > 0 && (
                  <div>
                    <h3 className="font-bold uppercase tracking-wider text-slate-500">
                      Technical Specifications
                    </h3>
                    <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                      {specs.map((s, idx) => (
                        <div key={idx} className="grid grid-cols-3 gap-2 px-3 py-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{s.parameter}</span>
                          <span className="col-span-2 text-slate-600 dark:text-slate-400">{s.requirement}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {commercial.length > 0 && (
                  <div>
                    <h3 className="font-bold uppercase tracking-wider text-slate-500">
                      Commercial Conditions
                    </h3>
                    <div className="mt-2 space-y-1.5">
                      {commercial.map((c, idx) => (
                        <div key={idx} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                          <strong>{c.clause}:</strong> {c.detail}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {riskFlags.length > 0 && (
                  <div>
                    <h3 className="font-bold uppercase tracking-wider text-rose-600">Risk Flags</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-rose-700 dark:text-rose-300">
                      {riskFlags.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Interactive AI Tender Assistant Q&A */}
        <Card>
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Interactive AI Tender Assistant
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ask specific questions grounded in this tender&apos;s extracted text and attached PDF.
          </p>

          <form onSubmit={handleAskAi} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What is the warranty period, delivery timeline, or LD penalty clause?"
              className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <Button type="submit" loading={askingAi} icon={<Send className="h-4 w-4" />}>
              Ask AI
            </Button>
          </form>

          {qaHistory.length > 0 && (
            <div className="mt-4 space-y-3">
              {qaHistory.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                  <p className="font-bold text-slate-900 dark:text-white">Q: {item.q}</p>
                  <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.a}
                  </p>
                  <p className="mt-2 text-[11px] italic text-amber-700 dark:text-amber-400">
                    {item.disclaimer}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};
