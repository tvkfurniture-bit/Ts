import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FileDown,
  FileText,
  Plus,
  Save,
  Sparkles,
  Trash2
} from 'lucide-react';
import { INDIAN_STATES, formatDateIn, formatInr, safeJsonParse } from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { calculateClientTaxPreview, callGasApi } from '@/services/apiClient';
import {
  ProductCatalogItem,
  QuotationLineItem,
  QuotationRecord,
  TenderDetailResponse
} from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  HumanReviewBanner,
  Input,
  Select,
  Textarea
} from '@/components/ui/Primitives';

function parseSafeNum(val: unknown, fallback = 0, min?: number, max?: number): number {
  const n = typeof val === 'number' ? val : parseFloat(String(val || '').trim());
  if (isNaN(n) || !isFinite(n)) return fallback;
  let res = n;
  if (min !== undefined && res < min) res = min;
  if (max !== undefined && res > max) res = max;
  return res;
}

export const QuotationBuilderPage: React.FC = () => {
  const { workspace, user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialTenderId = searchParams.get('tenderId') || '';

  const [quotes, setQuotes] = useState<QuotationRecord[]>([]);
  const [activeQuoteId, setActiveQuoteId] = useState<string>('');
  const [tenderId, setTenderId] = useState(initialTenderId);
  const [title, setTitle] = useState('');
  const [customerOrgName, setCustomerOrgName] = useState('');
  const [customerState, setCustomerState] = useState(workspace?.company?.primary_state || 'West Bengal');
  const [discountInr, setDiscountInr] = useState('0');
  const [gstRatePct, setGstRatePct] = useState('18');
  const [termsText, setTermsText] = useState(workspace?.company?.standard_commercial_terms || '');
  const [technicalDraftText, setTechnicalDraftText] = useState('');
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([
    { description: '', hsnSac: '', unit: 'Nos', qty: 1, unitRateInr: 0 }
  ]);

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [generatingTech, setGeneratingTech] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);

  const company = workspace?.company;
  const catalogItems = safeJsonParse<ProductCatalogItem[]>(company?.product_catalog_json, []);

  const loadQuotes = useCallback(async () => {
    try {
      const list = await callGasApi<QuotationRecord[]>('quotations.list', {});
      setQuotes(list || []);
    } catch {
      // Handled gracefully
    }
  }, []);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  useEffect(() => {
    if (!initialTenderId) return;
    callGasApi<TenderDetailResponse>('tenders.detail', { tenderId: initialTenderId })
      .then((res) => {
        setTenderId(res.tender.tender_id);
        setTitle(`Bid Quotation: ${res.tender.title}`);
        setCustomerOrgName(res.tender.organization || '');
        if (res.tender.state && res.tender.state !== 'All India') {
          setCustomerState(res.tender.state);
        }
      })
      .catch(() => {});
  }, [initialTenderId]);

  const loadQuoteIntoEditor = (q: QuotationRecord) => {
    setActiveQuoteId(q.quote_id);
    setTenderId(q.tender_id || '');
    setTitle(q.title);
    setCustomerOrgName(q.customer_org_name);
    setCustomerState(q.customer_state || company?.primary_state || 'West Bengal');
    setDiscountInr(String(q.discount_inr !== undefined && q.discount_inr !== null ? q.discount_inr : 0));
    setGstRatePct(String(q.gst_rate_pct !== undefined && q.gst_rate_pct !== null ? q.gst_rate_pct : 18));
    setTermsText(q.terms_text || '');
    setTechnicalDraftText(q.technical_draft_text || '');
    const parsedItems = safeJsonParse<QuotationLineItem[]>(q.line_items_json, []);
    setLineItems(parsedItems.length > 0 ? parsedItems : [{ description: '', hsnSac: '', unit: 'Nos', qty: 1, unitRateInr: 0 }]);
  };

  const resetNewQuote = () => {
    setActiveQuoteId('');
    setTenderId('');
    setTitle('');
    setCustomerOrgName('');
    setDiscountInr('0');
    setGstRatePct('18');
    setTechnicalDraftText('');
    setTermsText(company?.standard_commercial_terms || '');
    setLineItems([{ description: '', hsnSac: '', unit: 'Nos', qty: 1, unitRateInr: 0 }]);
  };

  const addCatalogItem = (item: ProductCatalogItem) => {
    setLineItems((prev) => [
      ...prev.filter((row) => row.description.trim() !== ''),
      {
        description: item.name + (item.specs ? ` (${item.specs})` : ''),
        hsnSac: item.hsnSac || '',
        unit: item.unit || 'Nos',
        qty: 1,
        unitRateInr: parseSafeNum(item.unitRateInr, 0, 0)
      }
    ]);
  };

  const updateRow = (idx: number, patch: Partial<QuotationLineItem>) => {
    setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const subtotal = lineItems.reduce(
    (sum, r) => sum + parseSafeNum(r.qty, 0, 0) * parseSafeNum(r.unitRateInr, 0, 0),
    0
  );
  const rawDiscount = parseSafeNum(discountInr, 0, 0);
  const discount = Math.min(subtotal, rawDiscount);
  const safeGstRate = parseSafeNum(gstRatePct, 18, 0, 28);

  const taxPreview = calculateClientTaxPreview(
    subtotal - discount,
    safeGstRate,
    company?.primary_state || 'West Bengal',
    customerState || company?.primary_state || 'West Bengal'
  );

  const handleSaveDraft = async (): Promise<QuotationRecord | null> => {
    setSaving(true);
    try {
      const sanitizedLineItems = lineItems.map((item, idx) => ({
        sn: idx + 1,
        description: String(item.description || '').trim() || `Item ${idx + 1}`,
        hsnSac: String(item.hsnSac || '').trim(),
        unit: String(item.unit || 'Nos').trim(),
        qty: parseSafeNum(item.qty, 1, 0),
        unitRateInr: parseSafeNum(item.unitRateInr, 0, 0)
      }));

      const saved = await callGasApi<QuotationRecord>('quotations.save', {
        quoteId: activeQuoteId || undefined,
        tenderId,
        title: title.trim() || 'Draft Technical & Commercial Quotation',
        customerOrgName: customerOrgName.trim() || 'Procurement Authority',
        customerState: customerState || company?.primary_state || 'West Bengal',
        lineItems: sanitizedLineItems,
        discountInr: discount,
        gstRatePct: safeGstRate,
        termsText,
        technicalDraftText
      });
      setActiveQuoteId(saved.quote_id);
      showToast('Quotation Draft Saved', 'success', `${saved.quote_number} (${formatInr(saved.grand_total_inr)})`);
      await loadQuotes();
      return saved;
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Check line items.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = async (approve: boolean) => {
    setExporting(true);
    try {
      const saved = await handleSaveDraft();
      if (!saved) return;
      const exported = await callGasApi<QuotationRecord>('quotations.exportApprove', {
        quoteId: saved.quote_id,
        approve
      });
      showToast(
        approve ? 'Quotation Approved & PDF Generated' : 'Draft PDF Generated',
        'success',
        'Saved to Google Drive Quotations folder.'
      );
      setApproveDialogOpen(false);
      await loadQuotes();
      if (exported.doc_drive_url) {
        window.open(exported.doc_drive_url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      showToast('PDF Export failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setExporting(false);
    }
  };

  const handleGenerateTechnicalDraft = async () => {
    if (!tenderId) {
      showToast('Link a Tender ID first', 'warning', 'Open a tender or enter its ID to draft technical compliance.');
      return;
    }
    setGeneratingTech(true);
    try {
      const res = await callGasApi<{ draftText: string }>('ai.technicalDraft', { tenderId });
      setTechnicalDraftText(res.draftText);
      showToast('AI Technical Draft Inserted', 'success', 'Review placeholders carefully.');
    } catch (err) {
      showToast('Draft generation failed', 'error', err instanceof Error ? err.message : 'Check quota.');
    } finally {
      setGeneratingTech(false);
    }
  };

  return (
    <DashboardLayout
      title="Quotation Builder"
      subtitle="Build BOQ pricing, technical drafts & deterministic GST PDFs"
      actions={
        <Button size="sm" variant="outline" icon={<Plus className="h-4 w-4" />} onClick={resetNewQuote}>
          New Draft
        </Button>
      }
    >
      <div className="space-y-6">
        <HumanReviewBanner message="Generated quotations are marked DRAFT until explicitly verified and Human-Approved by an authorized company signatory." />

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Editor */}
          <Card className="space-y-5 lg:col-span-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Quotation Title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Offer for Supply of Centrifugal Pumps"
              />
              <Input
                label="Buyer / Department Name *"
                value={customerOrgName}
                onChange={(e) => setCustomerOrgName(e.target.value)}
                placeholder="Public Works Department"
              />
              <Select
                label="Buyer State (Determines CGST/SGST vs IGST)"
                value={customerState}
                onChange={(e) => setCustomerState(e.target.value)}
                options={INDIAN_STATES.filter((s) => s !== 'All India').map((s) => ({ value: s, label: s }))}
              />
              <Input
                label="Linked Tender ID (Optional)"
                value={tenderId}
                onChange={(e) => setTenderId(e.target.value)}
                placeholder="TND_..."
              />
            </div>

            {/* Approved Catalog Quick-Insert */}
            {catalogItems.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Quick-Add from Your Approved Product Catalog:
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {catalogItems.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => addCatalogItem(item)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                    >
                      + {item.name} ({formatInr(item.unitRateInr)})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* BOQ Table */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Commercial BOQ Schedule
                </h2>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    setLineItems((prev) => [
                      ...prev,
                      { description: '', hsnSac: '', unit: 'Nos', qty: 1, unitRateInr: 0 }
                    ])
                  }
                >
                  Add Line Item
                </Button>
              </div>

              <div className="space-y-2.5">
                {lineItems.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-4">
                      <Input
                        label={idx === 0 ? 'Item Description' : undefined}
                        value={row.description}
                        onChange={(e) => updateRow(idx, { description: e.target.value })}
                        placeholder="Item / Service description"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label={idx === 0 ? 'HSN/SAC' : undefined}
                        value={row.hsnSac || ''}
                        onChange={(e) => updateRow(idx, { hsnSac: e.target.value })}
                        placeholder="8413"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label={idx === 0 ? 'Qty' : undefined}
                        type="number"
                        min={0}
                        value={isNaN(row.qty) ? '' : row.qty}
                        onChange={(e) => updateRow(idx, { qty: parseSafeNum(e.target.value, 0, 0) })}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Input
                        label={idx === 0 ? 'Unit Rate (₹)' : undefined}
                        type="number"
                        min={0}
                        value={isNaN(row.unitRateInr) ? '' : row.unitRateInr}
                        onChange={(e) => updateRow(idx, { unitRateInr: parseSafeNum(e.target.value, 0, 0) })}
                      />
                    </div>
                    <div className="flex items-center justify-between sm:col-span-1 sm:justify-end">
                      <button
                        type="button"
                        disabled={lineItems.length === 1}
                        onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove item"
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tax & Totals */}
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 sm:grid-cols-2">
              <div className="space-y-3">
                <Input
                  label="Discount (INR)"
                  type="number"
                  min={0}
                  value={discountInr}
                  onChange={(e) => setDiscountInr(e.target.value)}
                />
                <Input
                  label="GST Rate (%)"
                  type="number"
                  min={0}
                  max={28}
                  value={gstRatePct}
                  onChange={(e) => setGstRatePct(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal:</span>
                  <span className="font-mono font-semibold">{formatInr(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Taxable Value:</span>
                  <span className="font-mono font-semibold">{formatInr(taxPreview.taxableInr)}</span>
                </div>
                {taxPreview.taxMode === 'CGST_SGST' ? (
                  <>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>CGST ({safeGstRate / 2}%):</span>
                      <span className="font-mono">{formatInr(taxPreview.cgstInr)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>SGST ({safeGstRate / 2}%):</span>
                      <span className="font-mono">{formatInr(taxPreview.sgstInr)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>IGST ({safeGstRate}%):</span>
                    <span className="font-mono">{formatInr(taxPreview.igstInr)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold dark:border-slate-800">
                  <span>Deterministic Grand Total:</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">
                    {formatInr(taxPreview.grandTotalInr)}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Proposal Draft */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  Technical Compliance &amp; Methodology Draft
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  loading={generatingTech}
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  onClick={handleGenerateTechnicalDraft}
                >
                  AI Technical Draft
                </Button>
              </div>
              <Textarea
                rows={5}
                value={technicalDraftText}
                onChange={(e) => setTechnicalDraftText(e.target.value)}
                placeholder="Technical scope compliance notes..."
              />
            </div>

            <Textarea
              label="Commercial Terms & Conditions"
              rows={3}
              value={termsText}
              onChange={(e) => setTermsText(e.target.value)}
            />

            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" loading={saving} icon={<Save className="h-4 w-4" />} onClick={handleSaveDraft}>
                Save Draft
              </Button>
              <Button
                variant="secondary"
                loading={exporting}
                icon={<FileDown className="h-4 w-4" />}
                onClick={() => handleExportPdf(false)}
              >
                Export Draft PDF
              </Button>
              {user?.role !== 'CUSTOMER_MEMBER' && (
                <Button
                  variant="primary"
                  loading={exporting}
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => setApproveDialogOpen(true)}
                >
                  Approve &amp; Export Final PDF
                </Button>
              )}
            </div>
          </Card>

          {/* Saved Quotations Sidebar */}
          <Card className="lg:col-span-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Saved Quotations ({quotes.length})
            </h2>
            <div className="mt-4 space-y-2.5">
              {quotes.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">No quotations saved yet.</p>
              ) : (
                quotes.map((q) => (
                  <div
                    key={q.quote_id}
                    className={`rounded-xl border p-3 text-xs transition-colors ${
                      activeQuoteId === q.quote_id
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        {q.quote_number}
                      </span>
                      <Badge tone={q.status === 'HUMAN_APPROVED' ? 'emerald' : 'amber'}>
                        {q.status}
                      </Badge>
                    </div>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">{q.title}</p>
                    <p className="mt-0.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {formatInr(q.grand_total_inr)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">Updated {formatDateIn(q.updated_at)}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <Button size="sm" variant="outline" icon={<FileText className="h-3.5 w-3.5" />} onClick={() => loadQuoteIntoEditor(q)}>
                        Load
                      </Button>
                      {q.doc_drive_url && (
                        <a
                          href={q.doc_drive_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> PDF
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={approveDialogOpen}
        onClose={() => setApproveDialogOpen(false)}
        onConfirm={() => handleExportPdf(true)}
        loading={exporting}
        title="Confirm Human Approval & PDF Export"
        message="Confirm that an authorized representative has verified all BOQ rates, GST mode, technical specs, and commercial terms. This action is audit-logged and generates the approved PDF in Google Drive."
        confirmLabel="Approve & Generate PDF"
      />
    </DashboardLayout>
  );
};
