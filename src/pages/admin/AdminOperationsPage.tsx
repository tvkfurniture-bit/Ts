import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  DatabaseBackup,
  Download,
  ExternalLink,
  Megaphone,
  Play,
  Plus,
  Save,
  Sliders,
  XCircle
} from 'lucide-react';
import { INDIAN_STATES, formatDateIn, formatInr } from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { callGasApi, downloadCsvReport } from '@/services/apiClient';
import {
  AuditLogRecord,
  AutomationLogRecord,
  CampaignRecord,
  CompanyProfile,
  ExpenseRecord,
  LeadReferralRecord,
  PaymentRecord,
  ServiceCatalogItem,
  ServiceRequestRecord,
  SubscriptionRecord,
  SystemSettings,
  UserClient
} from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

/* ---------------------- AdminCustomersPage ------------------------ */
interface CustomerBundle {
  company: CompanyProfile;
  subscription: SubscriptionRecord | null;
  primaryUser: UserClient | null;
}

export const AdminCustomersPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<CustomerBundle[]>([]);
  const [search, setSearch] = useState('');
  const [confirmTarget, setConfirmTarget] = useState<{ userId: string; nextStatus: 'ACTIVE' | 'SUSPENDED'; name: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<CustomerBundle[]>('admin.customers.list', {});
      setRows(list || []);
    } catch (err) {
      showToast('Failed to load customers', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleStatus = async () => {
    if (!confirmTarget) return;
    try {
      await callGasApi('admin.customers.setStatus', {
        userId: confirmTarget.userId,
        status: confirmTarget.nextStatus
      });
      showToast('Customer status updated', 'success');
      setConfirmTarget(null);
      await load();
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const filtered = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      !q ||
      r.company.company_name.toLowerCase().includes(q) ||
      (r.primaryUser?.email || '').toLowerCase().includes(q) ||
      (r.company.gstin || '').toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout title="Customer Organizations" subtitle={`${rows.length} registered tenant workspace(s)`}>
      <div className="space-y-4">
        <Input
          placeholder="Filter by company name, email, or GSTIN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Card padding="none" className="overflow-x-auto">
          {loading ? (
            <div className="p-5"><Skeleton className="h-44 w-full" /></div>
          ) : (
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3 font-bold">Company / State</th>
                  <th className="px-4 py-3 font-bold">Primary Contact</th>
                  <th className="px-4 py-3 font-bold">Plan &amp; AI Quota</th>
                  <th className="px-4 py-3 font-bold">Account Status</th>
                  <th className="px-4 py-3 font-bold text-right">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => {
                  const u = item.primaryUser;
                  const s = item.subscription;
                  const isSuspended = u?.status === 'SUSPENDED';
                  return (
                    <tr key={item.company.company_id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900 dark:text-white">{item.company.company_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {item.company.primary_state} {item.company.gstin ? `• ${item.company.gstin}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p>{u?.fullName || '-'}</p>
                        <p className="text-[11px] text-slate-500">{u?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="blue">{s?.plan_code || 'TRIAL'}</Badge>
                        <span className="ml-2 font-mono text-[11px] text-slate-500">
                          AI: {s?.ai_used_this_month || 0}/{s?.ai_quota_monthly || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={isSuspended ? 'rose' : 'emerald'}>{u?.status || 'ACTIVE'}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u && (
                          <Button
                            size="sm"
                            variant={isSuspended ? 'outline' : 'danger'}
                            onClick={() =>
                              setConfirmTarget({
                                userId: u.userId,
                                nextStatus: isSuspended ? 'ACTIVE' : 'SUSPENDED',
                                name: item.company.company_name
                              })
                            }
                          >
                            {isSuspended ? 'Reactivate' : 'Suspend'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleToggleStatus}
        danger={confirmTarget?.nextStatus === 'SUSPENDED'}
        title={`${confirmTarget?.nextStatus === 'SUSPENDED' ? 'Suspend' : 'Reactivate'} Account`}
        message={`Confirm setting primary access for "${confirmTarget?.name}" to ${confirmTarget?.nextStatus}.`}
        confirmLabel={confirmTarget?.nextStatus === 'SUSPENDED' ? 'Suspend' : 'Reactivate'}
      />
    </DashboardLayout>
  );
};

/* -------------------- AdminSubscriptionsPage ---------------------- */
export const AdminSubscriptionsPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [verifyTarget, setVerifyTarget] = useState<{ payment: PaymentRecord; approve: boolean } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<PaymentRecord[]>('admin.payments.list', {});
      setPayments(list || []);
    } catch (err) {
      showToast('Failed to load payments', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleVerify = async () => {
    if (!verifyTarget) return;
    setProcessing(true);
    try {
      await callGasApi('admin.payments.verify', {
        paymentId: verifyTarget.payment.payment_id,
        approve: verifyTarget.approve,
        rejectionReason: rejectReason
      });
      showToast(
        verifyTarget.approve ? 'Payment Verified & GST Invoice Generated' : 'Payment Rejected',
        'success'
      );
      setVerifyTarget(null);
      setRejectReason('');
      await load();
    } catch (err) {
      showToast('Verification failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout title="Payments, Subscriptions & GST Invoices" subtitle="Verify UPI/NEFT UTR proofs and activate customer entitlements">
      <Card padding="none" className="overflow-x-auto">
        {loading ? (
          <div className="p-5"><Skeleton className="h-44 w-full" /></div>
        ) : (
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Invoice / Date</th>
                <th className="px-4 py-3 font-bold">Company / Plan</th>
                <th className="px-4 py-3 font-bold">Tax &amp; Total</th>
                <th className="px-4 py-3 font-bold">Method / UTR</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {payments.map((p) => (
                <tr key={p.payment_id}>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold">{p.invoice_no}</p>
                    <p className="text-[11px] text-slate-500">{formatDateIn(p.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{p.plan_or_service_code}</p>
                    <p className="font-mono text-[11px] text-slate-500">{p.company_id} ({p.customer_state})</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-slate-900 dark:text-white">{formatInr(p.total_amount_inr)}</p>
                    <p className="text-[11px] text-slate-500">Base {formatInr(p.base_amount_inr)} + {p.tax_mode}</p>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {p.payment_method} &bull; {p.utr_reference}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === 'VERIFIED' ? 'emerald' : p.status === 'REJECTED' ? 'rose' : 'amber'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.status === 'PENDING_VERIFICATION' ? (
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="primary"
                          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => setVerifyTarget({ payment: p, approve: true })}
                        >
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          icon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => setVerifyTarget({ payment: p, approve: false })}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : p.invoice_drive_url ? (
                      <a href={p.invoice_drive_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
                        <ExternalLink className="h-3.5 w-3.5" /> Invoice PDF
                      </a>
                    ) : (
                      <span className="text-slate-400">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title={verifyTarget?.approve ? 'Approve Payment & Generate GST Invoice' : 'Reject Payment Proof'}
        size="md"
      >
        <div className="space-y-4 text-xs">
          <p>
            Invoice <strong>{verifyTarget?.payment.invoice_no}</strong> &bull; UTR:{' '}
            <strong className="font-mono">{verifyTarget?.payment.utr_reference}</strong> &bull; Amount:{' '}
            <strong className="font-mono">{formatInr(verifyTarget?.payment.total_amount_inr)}</strong>
          </p>
          {!verifyTarget?.approve && (
            <Input
              label="Rejection Reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="UTR not found in bank statement"
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifyTarget(null)}>Cancel</Button>
            <Button
              variant={verifyTarget?.approve ? 'primary' : 'danger'}
              loading={processing}
              onClick={handleVerify}
            >
              {verifyTarget?.approve ? 'Confirm Verification & Activate' : 'Confirm Rejection'}
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

/* ---------------- AdminExpensesAndCatalogPage --------------------- */
export const AdminExpensesAndCatalogPage: React.FC = () => {
  const { refreshPublicCatalog } = useAuth();
  const { showToast } = useToast();

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);
  const [expOpen, setExpOpen] = useState(false);
  const [expForm, setExpForm] = useState({
    expenseDate: new Date().toISOString().substring(0, 10),
    category: 'Bid Specialist Payout',
    vendorOrPayee: '',
    description: '',
    amountInr: '',
    gstInputInr: '0',
    paymentMode: 'BANK_TRANSFER',
    referenceNo: ''
  });

  const [catOpen, setCatOpen] = useState(false);
  const [catForm, setCatForm] = useState({
    serviceCode: '',
    serviceName: '',
    serviceType: 'ADDON',
    billingCycle: 'ONE_TIME',
    priceInr: '999',
    aiQuotaMonthly: '0',
    seatLimit: '1',
    apiAccessEnabled: false,
    summary: '',
    isActive: true
  });

  const load = useCallback(async () => {
    try {
      const [expList, catList] = await Promise.all([
        callGasApi<ExpenseRecord[]>('admin.expenses.list', {}),
        callGasApi<ServiceCatalogItem[]>('admin.catalog.list', {})
      ]);
      setExpenses(expList || []);
      setCatalog(catList || []);
    } catch (err) {
      showToast('Failed to load data', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await callGasApi('admin.expenses.upsert', {
        ...expForm,
        amountInr: Number(expForm.amountInr),
        gstInputInr: Number(expForm.gstInputInr || 0)
      });
      showToast('Expense recorded', 'success');
      setExpOpen(false);
      await load();
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Check amount.');
    }
  };

  const handleSaveCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await callGasApi('admin.catalog.upsert', {
        ...catForm,
        priceInr: Number(catForm.priceInr),
        aiQuotaMonthly: Number(catForm.aiQuotaMonthly),
        seatLimit: Number(catForm.seatLimit)
      });
      await Promise.all([load(), refreshPublicCatalog()]);
      showToast('Service Catalog updated', 'success');
      setCatOpen(false);
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const openEditCat = (c: ServiceCatalogItem) => {
    setCatForm({
      serviceCode: c.service_code,
      serviceName: c.service_name,
      serviceType: c.service_type,
      billingCycle: c.billing_cycle,
      priceInr: String(c.price_inr),
      aiQuotaMonthly: String(c.ai_quota_monthly),
      seatLimit: String(c.seat_limit),
      apiAccessEnabled: Boolean(c.api_access_enabled),
      summary: c.summary,
      isActive: Boolean(c.is_active)
    });
    setCatOpen(true);
  };

  return (
    <DashboardLayout
      title="Operational Expenses & Service Catalog"
      subtitle="Track business expenses for net profit & manage subscription/add-on pricing"
      actions={
        <>
          <Button
            size="sm"
            variant="outline"
            icon={<Download className="h-4 w-4" />}
            disabled={expenses.length === 0}
            onClick={() =>
              downloadCsvReport(
                'tendersetu_expenses.csv',
                ['Date', 'Category', 'Payee', 'Description', 'Amount INR', 'GST Input INR', 'Ref'],
                expenses.map((e) => [e.expense_date, e.category, e.vendor_or_payee, e.description, e.amount_inr, e.gst_input_inr, e.reference_no])
              )
            }
          >
            Export Expenses CSV
          </Button>
          <Button size="sm" variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setExpOpen(true)}>
            Record Expense
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <Card padding="none" className="overflow-x-auto">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recorded Expenses ({expenses.length})
            </h2>
          </div>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Vendor / Payee</th>
                <th className="px-4 py-3 font-bold">Description</th>
                <th className="px-4 py-3 font-bold text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {expenses.map((e) => (
                <tr key={e.expense_id}>
                  <td className="px-4 py-3 font-mono">{e.expense_date}</td>
                  <td className="px-4 py-3"><Badge tone="slate">{e.category}</Badge></td>
                  <td className="px-4 py-3 font-semibold">{e.vendor_or_payee}</td>
                  <td className="px-4 py-3">{e.description}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-rose-600">{formatInr(e.amount_inr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card padding="none" className="overflow-x-auto">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Service &amp; Pricing Catalog ({catalog.length})
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCatForm({
                  serviceCode: '',
                  serviceName: '',
                  serviceType: 'ADDON',
                  billingCycle: 'ONE_TIME',
                  priceInr: '999',
                  aiQuotaMonthly: '0',
                  seatLimit: '1',
                  apiAccessEnabled: false,
                  summary: '',
                  isActive: true
                });
                setCatOpen(true);
              }}
            >
              Add Catalog Item
            </Button>
          </div>
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Code / Name</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Price (Excl. GST)</th>
                <th className="px-4 py-3 font-bold">AI / Seats</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {catalog.map((c) => (
                <tr key={c.service_code}>
                  <td className="px-4 py-3">
                    <span className="font-mono font-bold">{c.service_code}</span> &bull; {c.service_name}
                  </td>
                  <td className="px-4 py-3">{c.service_type} ({c.billing_cycle})</td>
                  <td className="px-4 py-3 font-mono font-bold">{formatInr(c.price_inr)}</td>
                  <td className="px-4 py-3 font-mono">{c.ai_quota_monthly} AI / {c.seat_limit} seats</td>
                  <td className="px-4 py-3"><Badge tone={c.is_active ? 'emerald' : 'slate'}>{c.is_active ? 'Active' : 'Hidden'}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEditCat(c)}>Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal open={expOpen} onClose={() => setExpOpen(false)} title="Record Business Expense">
        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Expense Date" type="date" required value={expForm.expenseDate} onChange={(e) => setExpForm({ ...expForm, expenseDate: e.target.value })} />
            <Input label="Category" required value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} />
            <Input label="Vendor / Payee *" required value={expForm.vendorOrPayee} onChange={(e) => setExpForm({ ...expForm, vendorOrPayee: e.target.value })} />
            <Input label="Amount (INR) *" type="number" min={1} required value={expForm.amountInr} onChange={(e) => setExpForm({ ...expForm, amountInr: e.target.value })} />
            <Input label="GST Input Credit (INR)" type="number" min={0} value={expForm.gstInputInr} onChange={(e) => setExpForm({ ...expForm, gstInputInr: e.target.value })} />
            <Input label="Reference No" value={expForm.referenceNo} onChange={(e) => setExpForm({ ...expForm, referenceNo: e.target.value })} />
          </div>
          <Textarea label="Description" rows={2} value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setExpOpen(false)}>Cancel</Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Modal>

      <Modal open={catOpen} onClose={() => setCatOpen(false)} title="Edit Service Catalog Item">
        <form onSubmit={handleSaveCatalog} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Service Code *" required value={catForm.serviceCode} onChange={(e) => setCatForm({ ...catForm, serviceCode: e.target.value.toUpperCase() })} />
            <Input label="Service Name *" required value={catForm.serviceName} onChange={(e) => setCatForm({ ...catForm, serviceName: e.target.value })} />
            <Select label="Type" value={catForm.serviceType} onChange={(e) => setCatForm({ ...catForm, serviceType: e.target.value })} options={[{ value: 'SUBSCRIPTION', label: 'SUBSCRIPTION' }, { value: 'ADDON', label: 'ADDON' }]} />
            <Input label="Price (INR)" type="number" min={0} value={catForm.priceInr} onChange={(e) => setCatForm({ ...catForm, priceInr: e.target.value })} />
            <Input label="AI Quota / Month" type="number" min={0} value={catForm.aiQuotaMonthly} onChange={(e) => setCatForm({ ...catForm, aiQuotaMonthly: e.target.value })} />
            <Input label="Seat Limit" type="number" min={0} value={catForm.seatLimit} onChange={(e) => setCatForm({ ...catForm, seatLimit: e.target.value })} />
          </div>
          <Textarea label="Summary" rows={2} value={catForm.summary} onChange={(e) => setCatForm({ ...catForm, summary: e.target.value })} />
          <div className="flex gap-4 text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" checked={catForm.isActive} onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })} /> Active Publicly</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={catForm.apiAccessEnabled} onChange={(e) => setCatForm({ ...catForm, apiAccessEnabled: e.target.checked })} /> API Access Included</label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCatOpen(false)}>Cancel</Button>
            <Button type="submit">Save Catalog Item</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

/* ----------------------- AdminRequestsPage ------------------------ */
export const AdminRequestsPage: React.FC = () => {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [editing, setEditing] = useState<ServiceRequestRecord | null>(null);
  const [form, setForm] = useState({
    status: 'IN_PROGRESS',
    assignedStaff: '',
    dueDate: '',
    quotedFeeInr: '0',
    adminNotes: '',
    deliverableDriveUrl: ''
  });

  const load = useCallback(async () => {
    try {
      const list = await callGasApi<ServiceRequestRecord[]>('admin.requests.list', {});
      setRequests(list || []);
    } catch (err) {
      showToast('Failed to load requests', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openTaskModal = (r: ServiceRequestRecord) => {
    setEditing(r);
    setForm({
      status: r.status,
      assignedStaff: r.assigned_staff || '',
      dueDate: r.due_date || '',
      quotedFeeInr: String(r.quoted_fee_inr || 0),
      adminNotes: r.admin_notes || '',
      deliverableDriveUrl: r.deliverable_drive_url || ''
    });
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await callGasApi('admin.requests.update', {
        requestId: editing.request_id,
        ...form,
        quotedFeeInr: Number(form.quotedFeeInr || 0)
      });
      showToast('Task updated & customer notified', 'success');
      setEditing(null);
      await load();
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  return (
    <DashboardLayout title="Task Allocation & Support Desk" subtitle="Assign Specialized Analyses, Assisted Bid packages & support tickets">
      <Card padding="none" className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
            <tr>
              <th className="px-4 py-3 font-bold">Request / Company</th>
              <th className="px-4 py-3 font-bold">Type</th>
              <th className="px-4 py-3 font-bold">Assigned Staff &amp; Due</th>
              <th className="px-4 py-3 font-bold">Fee (INR)</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.map((r) => (
              <tr key={r.request_id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-900 dark:text-white">{r.subject}</p>
                  <p className="font-mono text-[11px] text-slate-500">{r.company_id} {r.tender_id ? `• ${r.tender_id}` : ''}</p>
                </td>
                <td className="px-4 py-3"><Badge tone="blue">{r.request_type}</Badge></td>
                <td className="px-4 py-3">
                  <p>{r.assigned_staff || 'Unassigned'}</p>
                  <p className="text-[11px] text-slate-500">{r.due_date || 'No due date'}</p>
                </td>
                <td className="px-4 py-3 font-mono">{formatInr(r.quoted_fee_inr)}</td>
                <td className="px-4 py-3"><Badge tone={r.status === 'COMPLETED' ? 'emerald' : 'amber'}>{r.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="outline" onClick={() => openTaskModal(r)}>Assign / Update</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Task Allocation & Deliverable">
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'OPEN', label: 'OPEN' },
                { value: 'IN_PROGRESS', label: 'IN_PROGRESS' },
                { value: 'AWAITING_PAYMENT', label: 'AWAITING_PAYMENT' },
                { value: 'COMPLETED', label: 'COMPLETED' },
                { value: 'CLOSED', label: 'CLOSED' }
              ]}
            />
            <Input label="Assigned Specialist" value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })} />
            <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            <Input label="Quoted Fee (INR)" type="number" min={0} value={form.quotedFeeInr} onChange={(e) => setForm({ ...form, quotedFeeInr: e.target.value })} />
          </div>
          <Input label="Deliverable Google Drive URL" value={form.deliverableDriveUrl} onChange={(e) => setForm({ ...form, deliverableDriveUrl: e.target.value })} />
          <Textarea label="Admin Notes (Visible to Customer)" rows={3} value={form.adminNotes} onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit">Save Task Update</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

/* ------------------ AdminCampaignsAndLeadsPage -------------------- */
export const AdminCampaignsAndLeadsPage: React.FC = () => {
  const { showToast } = useToast();
  const [leads, setLeads] = useState<LeadReferralRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [campOpen, setCampOpen] = useState(false);
  const [campForm, setCampForm] = useState({
    campaignName: '',
    targetSegment: 'TRIAL_USERS',
    subject: '',
    bodyHtml: '<p>Hello {{name}},</p><p>Your TenderSetu trial is ready to match tenders...</p>'
  });

  const load = useCallback(async () => {
    try {
      const [l, c] = await Promise.all([
        callGasApi<LeadReferralRecord[]>('admin.leads.list', {}),
        callGasApi<CampaignRecord[]>('admin.campaigns.list', {})
      ]);
      setLeads(l || []);
      setCampaigns(c || []);
    } catch (err) {
      showToast('Load failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await callGasApi('admin.campaigns.create', campForm);
      showToast('Campaign created', 'success');
      setCampOpen(false);
      await load();
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const handleRunCampaign = async (campaignId: string) => {
    try {
      const res = await callGasApi<{ sentCount: number; status: string }>('admin.campaigns.run', { campaignId });
      showToast('Campaign executed', 'success', `Sent ${res.sentCount} emails (${res.status})`);
      await load();
    } catch (err) {
      showToast('Run failed', 'error', err instanceof Error ? err.message : 'Check daily Gmail quota.');
    }
  };

  const handleLeadStatus = async (recordId: string, status: string) => {
    await callGasApi('admin.leads.update', { recordId, status });
    showToast('Lead status updated', 'success');
    await load();
  };

  return (
    <DashboardLayout
      title="Marketing Campaigns & Lead CRM"
      subtitle="Quota-safe email outreach & website lead/referral tracking"
      actions={
        <Button size="sm" variant="primary" icon={<Megaphone className="h-4 w-4" />} onClick={() => setCampOpen(true)}>
          New Campaign
        </Button>
      }
    >
      <div className="space-y-6">
        <Card padding="none" className="overflow-x-auto">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Email Campaigns ({campaigns.length})
            </h2>
          </div>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Campaign</th>
                <th className="px-4 py-3 font-bold">Segment</th>
                <th className="px-4 py-3 font-bold">Sent / Recipients</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {campaigns.map((c) => (
                <tr key={c.campaign_id}>
                  <td className="px-4 py-3">
                    <p className="font-bold">{c.campaign_name}</p>
                    <p className="text-[11px] text-slate-500">{c.subject}</p>
                  </td>
                  <td className="px-4 py-3"><Badge tone="indigo">{c.target_segment}</Badge></td>
                  <td className="px-4 py-3 font-mono">{c.sent_count} / {c.recipients_count || '-'}</td>
                  <td className="px-4 py-3"><Badge tone={c.status === 'COMPLETED' ? 'emerald' : 'amber'}>{c.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" icon={<Play className="h-3.5 w-3.5" />} onClick={() => handleRunCampaign(c.campaign_id)}>
                      Send Batch
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card padding="none" className="overflow-x-auto">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Leads &amp; Referrals ({leads.length})
            </h2>
          </div>
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 font-bold">Name / Email</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Message / Source</th>
                <th className="px-4 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leads.map((l) => (
                <tr key={l.record_id}>
                  <td className="px-4 py-3">
                    <p className="font-bold">{l.name} ({l.company_name || 'N/A'})</p>
                    <p className="text-[11px] text-slate-500">{l.email} {l.phone ? `• ${l.phone}` : ''}</p>
                  </td>
                  <td className="px-4 py-3"><Badge tone="blue">{l.record_type}</Badge></td>
                  <td className="px-4 py-3 max-w-xs truncate">{l.message_or_source}</td>
                  <td className="px-4 py-3">
                    <select
                      value={l.status}
                      onChange={(e) => handleLeadStatus(l.record_id, e.target.value)}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="REWARDED">REWARDED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal open={campOpen} onClose={() => setCampOpen(false)} title="Create Quota-Safe Email Campaign">
        <form onSubmit={handleCreateCampaign} className="space-y-4">
          <Input label="Campaign Name *" required value={campForm.campaignName} onChange={(e) => setCampForm({ ...campForm, campaignName: e.target.value })} />
          <Select
            label="Target Segment"
            value={campForm.targetSegment}
            onChange={(e) => setCampForm({ ...campForm, targetSegment: e.target.value })}
            options={[
              { value: 'TRIAL_USERS', label: 'Active Trial Organizations' },
              { value: 'EXPIRED_USERS', label: 'Expired Plans (Win-back)' },
              { value: 'OPEN_LEADS', label: 'Open Website Leads' },
              { value: 'ALL_CUSTOMERS', label: 'All Active Customers' }
            ]}
          />
          <Input label="Email Subject *" required value={campForm.subject} onChange={(e) => setCampForm({ ...campForm, subject: e.target.value })} />
          <Textarea label="HTML Message (supports {{name}}) *" required rows={4} value={campForm.bodyHtml} onChange={(e) => setCampForm({ ...campForm, bodyHtml: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCampOpen(false)}>Cancel</Button>
            <Button type="submit">Save Campaign Draft</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

/* ---------------------- AdminAutomationPage ----------------------- */
export const AdminAutomationPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{
    triggers: Array<{ triggerId: string; handler: string }>;
    emailQuota: { remainingGas: number; sentToday: number; available: number };
    automationLogs: AutomationLogRecord[];
    auditLogs: AuditLogRecord[];
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callGasApi<typeof status>('admin.automation.status', {});
      setStatus(res);
    } catch (err) {
      showToast('Load failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const installTriggers = async () => {
    try {
      await callGasApi('admin.automation.installTriggers', {});
      showToast('4 Scheduled Triggers Installed', 'success');
      await load();
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Check permissions.');
    }
  };

  const backupNow = async () => {
    try {
      const res = await callGasApi<{ backupName: string }>('admin.automation.backupNow', {});
      showToast('Backup Created', 'success', res.backupName);
      await load();
    } catch (err) {
      showToast('Backup failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  return (
    <DashboardLayout
      title="Automation Monitor & Security Audits"
      subtitle="Manage Apps Script triggers, Gmail quotas, backups, and append-only audit logs"
      actions={
        <>
          <Button size="sm" variant="outline" icon={<DatabaseBackup className="h-4 w-4" />} onClick={backupNow}>
            Backup DB Now
          </Button>
          <Button size="sm" variant="primary" icon={<Activity className="h-4 w-4" />} onClick={installTriggers}>
            Install / Reset Triggers
          </Button>
        </>
      }
    >
      {loading || !status ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Installed Time-Driven Triggers ({status.triggers.length})
              </h2>
              <div className="mt-3 space-y-1.5 text-xs">
                {status.triggers.length === 0 ? (
                  <p className="text-amber-600">No triggers installed yet. Click "Install / Reset Triggers".</p>
                ) : (
                  status.triggers.map((t) => (
                    <div key={t.triggerId} className="flex justify-between rounded-lg border border-slate-200 px-3 py-2 font-mono dark:border-slate-800">
                      <span>{t.handler}</span>
                      <Badge tone="emerald">ACTIVE</Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
            <Card>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Daily Gmail Quota Status</h2>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-slate-500">GAS Remaining</p>
                  <p className="mt-1 font-mono text-lg font-bold">{status.emailQuota.remainingGas}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-slate-500">Sent Today</p>
                  <p className="mt-1 font-mono text-lg font-bold">{status.emailQuota.sentToday}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-slate-500">Soft Cap Left</p>
                  <p className="mt-1 font-mono text-lg font-bold text-emerald-600">{status.emailQuota.available}</p>
                </div>
              </div>
            </Card>
          </div>

          <Card padding="none" className="overflow-x-auto">
            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Automation Runs</h2>
            </div>
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-2.5">Job</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Records / AI / Emails</th>
                  <th className="px-4 py-2.5">Duration</th>
                  <th className="px-4 py-2.5">Executed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {status.automationLogs.map((l) => (
                  <tr key={l.run_id}>
                    <td className="px-4 py-2.5 font-mono font-semibold">{l.job_name}</td>
                    <td className="px-4 py-2.5"><Badge tone={l.status === 'SUCCESS' ? 'emerald' : 'amber'}>{l.status}</Badge></td>
                    <td className="px-4 py-2.5 font-mono">{l.records_processed} / {l.ai_calls_used} / {l.emails_sent}</td>
                    <td className="px-4 py-2.5 font-mono">{l.duration_ms}ms</td>
                    <td className="px-4 py-2.5 text-slate-500">{formatDateIn(l.executed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card padding="none" className="overflow-x-auto">
            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Append-Only Security Audit Logs</h2>
            </div>
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Target</th>
                  <th className="px-4 py-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {status.auditLogs.map((a) => (
                  <tr key={a.audit_id}>
                    <td className="px-4 py-2.5 font-mono font-semibold">{a.action}</td>
                    <td className="px-4 py-2.5">{a.actor_role} ({a.actor_user_id})</td>
                    <td className="px-4 py-2.5 font-mono">{a.target_entity} {a.target_id}</td>
                    <td className="px-4 py-2.5 text-slate-500">{formatDateIn(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
};

/* ----------------------- AdminSettingsPage ------------------------ */
export const AdminSettingsPage: React.FC = () => {
  const { refreshPublicCatalog } = useAuth();
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    callGasApi<SystemSettings>('admin.settings.get', {})
      .then((res) => setSettings(res))
      .catch((err) => showToast('Failed to load settings', 'error', err instanceof Error ? err.message : 'Retry.'));
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await callGasApi<SystemSettings>('admin.settings.update', { ...settings });
      setSettings(updated);
      await refreshPublicCatalog();
      showToast('System settings saved', 'success');
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="System Settings" subtitle="Billing state, UPI/bank details, social links & quota caps">
      {!settings ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Sliders className="h-4 w-4 text-blue-600" /> Billing, Tax &amp; Platform Identity
              </h2>
              <Badge tone={settings.geminiConfigured ? 'emerald' : 'amber'}>
                {settings.geminiConfigured ? 'Gemini API Key Set' : 'Set GEMINI_API_KEY in GAS'}
              </Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Brand Name" value={settings.brandName} onChange={(e) => setSettings({ ...settings, brandName: e.target.value })} />
              <Select label="Supplier Billing State (GST Origin)" value={settings.supplierState} onChange={(e) => setSettings({ ...settings, supplierState: e.target.value })} options={INDIAN_STATES.filter((s) => s !== 'All India').map((s) => ({ value: s, label: s }))} />
              <Input label="Supplier GSTIN" value={settings.gstin} onChange={(e) => setSettings({ ...settings, gstin: e.target.value.toUpperCase() })} />
              <Input label="Support Email" value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} />
              <Input label="UPI ID for Payments" value={settings.upiId} onChange={(e) => setSettings({ ...settings, upiId: e.target.value })} />
              <Input label="Frontend Base URL (for email links)" value={settings.frontendUrl} onChange={(e) => setSettings({ ...settings, frontendUrl: e.target.value })} placeholder="https://youruser.github.io/tendersetu" />
              <Input label="Daily Email Soft Cap" type="number" min={10} max={1500} value={settings.emailDailyLimit} onChange={(e) => setSettings({ ...settings, emailDailyLimit: Number(e.target.value) })} />
              <Input label="Gemini Model" value={settings.geminiModel} onChange={(e) => setSettings({ ...settings, geminiModel: e.target.value })} />
            </div>
            <Textarea label="Bank Transfer Details" rows={2} value={settings.bankAccountInfo} onChange={(e) => setSettings({ ...settings, bankAccountInfo: e.target.value })} />
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Footer Social Links &amp; Optional WhatsApp Webhook
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="LinkedIn URL" value={settings.socialLinkedIn} onChange={(e) => setSettings({ ...settings, socialLinkedIn: e.target.value })} />
              <Input label="X / Twitter URL" value={settings.socialTwitter} onChange={(e) => setSettings({ ...settings, socialTwitter: e.target.value })} />
              <Input label="YouTube URL" value={settings.socialYouTube} onChange={(e) => setSettings({ ...settings, socialYouTube: e.target.value })} />
              <Input label="WhatsApp Community / Contact URL" value={settings.socialWhatsApp} onChange={(e) => setSettings({ ...settings, socialWhatsApp: e.target.value })} />
            </div>
            <Input
              label="Optional Outbound WhatsApp Webhook URL (Leave blank unless self-hosted/authorized)"
              value={settings.whatsappWebhookUrl}
              onChange={(e) => setSettings({ ...settings, whatsappWebhookUrl: e.target.value })}
            />
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" loading={saving} icon={<Save className="h-4 w-4" />}>
              Save System Settings
            </Button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};
