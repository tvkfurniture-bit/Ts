import React, { useCallback, useEffect, useState } from 'react';
import {
  Copy,
  ExternalLink,
  FolderLock,
  KeyRound,
  Lock,
  Plus,
  Save,
  Trash2,
  Upload,
  UserPlus
} from 'lucide-react';
import {
  DOCUMENT_TYPES,
  INDIAN_STATES,
  PROCUREMENT_CATEGORIES,
  formatDateIn,
  formatInr,
  getGasApiUrl,
  safeJsonParse
} from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { callGasApi, readFileAsBase64 } from '@/services/apiClient';
import { CompanyDocumentRecord, ProductCatalogItem } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea
} from '@/components/ui/Primitives';

/* ----------------------- DocumentVaultPage ------------------------ */
export const DocumentVaultPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [docs, setDocs] = useState<CompanyDocumentRecord[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CompanyDocumentRecord | null>(null);

  const [docType, setDocType] = useState('GST');
  const [docTitle, setDocTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    try {
      const list = await callGasApi<CompanyDocumentRecord[]>('documents.list', {});
      setDocs(list || []);
    } catch (err) {
      showToast('Failed to load documents', 'error', err instanceof Error ? err.message : 'Retry.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Select a file', 'warning', 'Upload PDF, JPG, or PNG up to 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const filePayload = await readFileAsBase64(selectedFile);
      await callGasApi('documents.upload', {
        docType,
        docTitle: docTitle || selectedFile.name,
        docNumber,
        issueDate,
        expiryDate,
        ...filePayload
      });
      showToast('Document uploaded', 'success', 'Saved to Google Drive vault & rescored tenders.');
      setUploadOpen(false);
      setSelectedFile(null);
      setDocTitle('');
      setDocNumber('');
      setIssueDate('');
      setExpiryDate('');
      await loadDocs();
    } catch (err) {
      showToast('Upload failed', 'error', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await callGasApi('documents.delete', { docId: deleteTarget.doc_id });
      showToast('Document removed', 'success');
      setDeleteTarget(null);
      await loadDocs();
    } catch (err) {
      showToast('Delete failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  return (
    <DashboardLayout
      title="Company Document Vault"
      subtitle="Tenant-isolated Drive storage with automated 30/15/7-day expiry reminders"
      actions={
        <Button size="sm" variant="primary" icon={<Upload className="h-4 w-4" />} onClick={() => setUploadOpen(true)}>
          Upload Document
        </Button>
      }
    >
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={<FolderLock className="h-6 w-6" />}
          title="No compliance documents uploaded"
          description="Upload your GST, PAN, Udyam/MSME, ISO, Turnover Certificates, and Work Orders so Eligibility Checker can verify your bid readiness."
          action={
            <Button icon={<Upload className="h-4 w-4" />} onClick={() => setUploadOpen(true)}>
              Upload First Document
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => {
            const tone =
              doc.status === 'VALID' ? 'emerald' : doc.status === 'EXPIRING_SOON' ? 'amber' : 'rose';
            return (
              <Card key={doc.doc_id} padding="sm" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{doc.doc_type}</Badge>
                    <Badge tone={tone}>{doc.status.replace('_', ' ')}</Badge>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    {doc.doc_title}
                  </h3>
                  {doc.doc_number && (
                    <p className="mt-0.5 font-mono text-xs text-slate-500">No: {doc.doc_number}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">
                    Expiry: <strong>{doc.expiry_date ? formatDateIn(doc.expiry_date) : 'No expiry'}</strong>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <a
                    href={doc.drive_view_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View in Drive
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(doc)}
                    aria-label="Delete document"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Compliance Document"
        subtitle="Stored securely in your organization's Drive folder (Max 5 MB, PDF/JPG/PNG)."
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Select
            label="Document Type *"
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            options={DOCUMENT_TYPES.map((d) => ({ value: d.code, label: d.label }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Document Title *"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. ISO 9001:2015 Certificate"
            />
            <Input
              label="Certificate / Registration No."
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
            />
            <Input
              label="Issue Date"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
            <Input
              label="Expiry Date (Triggers Alerts)"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Select File (PDF, JPG, PNG &le; 5 MB) *
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:text-slate-300 dark:file:bg-blue-950 dark:file:text-blue-300"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={uploading}>
              Upload to Vault
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        danger
        title="Delete Compliance Document"
        message={`Are you sure you want to remove "${deleteTarget?.doc_title}" from your vault?`}
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
};

/* ---------------------- BusinessProfilePage ----------------------- */
export const BusinessProfilePage: React.FC = () => {
  const { workspace, refreshWorkspace } = useAuth();
  const { showToast } = useToast();
  const c = workspace?.company;

  const [companyName, setCompanyName] = useState(c?.company_name || '');
  const [gstin, setGstin] = useState(c?.gstin || '');
  const [pan, setPan] = useState(c?.pan || '');
  const [udyamNo, setUdyamNo] = useState(c?.udyam_no || '');
  const [entityType, setEntityType] = useState(c?.entity_type || 'SME / Supplier');
  const [annualTurnoverInr, setAnnualTurnoverInr] = useState(String(c?.annual_turnover_inr || 0));
  const [yearsInBusiness, setYearsInBusiness] = useState(String(c?.years_in_business || 0));
  const [primaryState, setPrimaryState] = useState(c?.primary_state || 'West Bengal');
  const [preferredStates, setPreferredStates] = useState<string[]>(
    safeJsonParse<string[]>(c?.preferred_states_json, [])
  );
  const [categories, setCategories] = useState<string[]>(
    safeJsonParse<string[]>(c?.categories_json, [])
  );
  const [keywordsRaw, setKeywordsRaw] = useState(
    safeJsonParse<string[]>(c?.keywords_json, []).join(', ')
  );
  const [pastProjectsSummary, setPastProjectsSummary] = useState(c?.past_projects_summary || '');
  const [standardCommercialTerms, setStandardCommercialTerms] = useState(
    c?.standard_commercial_terms || ''
  );
  const [authorizedSignatory, setAuthorizedSignatory] = useState(c?.authorized_signatory || '');
  const [productCatalog, setProductCatalog] = useState<ProductCatalogItem[]>(
    safeJsonParse<ProductCatalogItem[]>(c?.product_catalog_json, [])
  );
  const [saving, setSaving] = useState(false);

  const toggleItem = (list: string[], val: string, setter: (v: string[]) => void) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await callGasApi('company.updateProfile', {
        companyName,
        gstin,
        pan,
        udyamNo,
        entityType,
        annualTurnoverInr: Number(annualTurnoverInr || 0),
        yearsInBusiness: Number(yearsInBusiness || 0),
        primaryState,
        preferredStates,
        categories,
        keywords: keywordsRaw.split(',').map((k) => k.trim()).filter(Boolean),
        pastProjectsSummary,
        standardCommercialTerms,
        authorizedSignatory,
        productCatalog
      });
      await refreshWorkspace();
      showToast('Profile Saved & Tenders Rescored', 'success');
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Check inputs.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Business Profile & Product Catalog"
      subtitle="Powers tender matching, eligibility scoring, and quotation pre-fill"
    >
      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Legal &amp; Financial Credentials
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="Company Name *" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            <Input label="GSTIN" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="19ABCDE1234F1Z5" />
            <Input label="PAN" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" />
            <Input label="Udyam / MSME No." value={udyamNo} onChange={(e) => setUdyamNo(e.target.value)} />
            <Input label="Annual Turnover (INR)" type="number" min={0} value={annualTurnoverInr} onChange={(e) => setAnnualTurnoverInr(e.target.value)} />
            <Input label="Years in Business" type="number" min={0} value={yearsInBusiness} onChange={(e) => setYearsInBusiness(e.target.value)} />
            <Select
              label="Primary State"
              value={primaryState}
              onChange={(e) => setPrimaryState(e.target.value)}
              options={INDIAN_STATES.filter((s) => s !== 'All India').map((s) => ({ value: s, label: s }))}
            />
            <Input label="Entity Type" value={entityType} onChange={(e) => setEntityType(e.target.value)} />
            <Input label="Authorized Signatory (For Quotes)" value={authorizedSignatory} onChange={(e) => setAuthorizedSignatory(e.target.value)} />
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Tender Matching Preferences
          </h2>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Target Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {PROCUREMENT_CATEGORIES.map((cat) => {
                const active = categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleItem(categories, cat, setCategories)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Preferred Operating States
            </label>
            <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
              {INDIAN_STATES.map((st) => {
                const active = preferredStates.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleItem(preferredStates, st, setPreferredStates)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Matching Keywords (comma separated)"
            value={keywordsRaw}
            onChange={(e) => setKeywordsRaw(e.target.value)}
            placeholder="pump, valve, cable, transformer, solar"
          />
          <Textarea
            label="Verified Past Projects Summary (Used for Technical Bid Drafts)"
            rows={3}
            value={pastProjectsSummary}
            onChange={(e) => setPastProjectsSummary(e.target.value)}
          />
          <Textarea
            label="Standard Commercial Terms (Auto-loaded into Quotations)"
            rows={2}
            value={standardCommercialTerms}
            onChange={(e) => setStandardCommercialTerms(e.target.value)}
          />
        </Card>

        {/* Approved Product / Service Catalog for Quotations */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Approved Product / Service Catalog
              </h2>
              <p className="text-xs text-slate-500">Pre-fill BOQ quotations with 1 click</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                setProductCatalog((prev) => [
                  ...prev,
                  { name: '', hsnSac: '', unit: 'Nos', unitRateInr: 0, specs: '' }
                ])
              }
            >
              Add Product/Service
            </Button>
          </div>

          {productCatalog.length === 0 ? (
            <p className="text-xs text-slate-500">No catalog items added yet.</p>
          ) : (
            <div className="space-y-2.5">
              {productCatalog.map((item, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-4">
                    <Input
                      label={idx === 0 ? 'Item Name' : undefined}
                      value={item.name}
                      onChange={(e) =>
                        setProductCatalog((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p))
                        )
                      }
                      placeholder="10HP Industrial Pump"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      label={idx === 0 ? 'HSN/SAC' : undefined}
                      value={item.hsnSac || ''}
                      onChange={(e) =>
                        setProductCatalog((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, hsnSac: e.target.value } : p))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      label={idx === 0 ? 'Rate (INR)' : undefined}
                      type="number"
                      min={0}
                      value={item.unitRateInr || 0}
                      onChange={(e) =>
                        setProductCatalog((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, unitRateInr: Number(e.target.value) } : p))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      label={idx === 0 ? 'Key Spec' : undefined}
                      value={item.specs || ''}
                      onChange={(e) =>
                        setProductCatalog((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, specs: e.target.value } : p))
                        )
                      }
                      placeholder="SS304, 415V"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setProductCatalog((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg p-2 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={saving} icon={<Save className="h-4 w-4" />}>
            Save Profile &amp; Recompute Matches
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
};

/* ---------------------- AccountSettingsPage ----------------------- */
export const AccountSettingsPage: React.FC = () => {
  const { workspace, user, refreshWorkspace } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const [memberEmail, setMemberEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const [keyName, setKeyName] = useState('');
  const [creatingKey, setCreatingKey] = useState(false);
  const [revealedKey, setRevealedKey] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPwd(true);
    try {
      await callGasApi('auth.changePassword', { currentPassword, newPassword });
      showToast('Password updated', 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast('Failed', 'error', err instanceof Error ? err.message : 'Check current password.');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingMember(true);
    try {
      await callGasApi('company.addMember', {
        fullName: memberName,
        email: memberEmail,
        password: memberPassword
      });
      showToast('Team member added', 'success');
      setMemberEmail('');
      setMemberName('');
      setMemberPassword('');
      await refreshWorkspace();
    } catch (err) {
      showToast('Cannot add seat', 'error', err instanceof Error ? err.message : 'Check seat limit.');
    } finally {
      setAddingMember(false);
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await callGasApi<{ rawKey: string }>('company.createApiKey', { keyName });
      setRevealedKey(res.rawKey);
      setKeyName('');
      showToast('API Key Created', 'success', 'Copy and store this key securely—it will not be shown again.');
      await refreshWorkspace();
    } catch (err) {
      showToast('API Key error', 'error', err instanceof Error ? err.message : 'Requires Business Plan or API Add-on.');
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    try {
      await callGasApi('company.revokeApiKey', { keyId });
      showToast('API Key revoked', 'success');
      await refreshWorkspace();
    } catch (err) {
      showToast('Revoke failed', 'error', err instanceof Error ? err.message : 'Retry.');
    }
  };

  const sub = workspace?.subscription;
  const gasUrl = getGasApiUrl();

  return (
    <DashboardLayout title="Account, Team & API Settings" subtitle="Security, multi-user seats, and ERP API access">
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Password */}
          <Card>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Lock className="h-4 w-4 text-blue-600" /> Change Password
            </h2>
            <form onSubmit={handlePasswordChange} className="mt-4 space-y-3">
              <Input
                label="Current Password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                label="New Password (min 8 chars, letters + numbers)"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" loading={changingPwd}>
                Update Password
              </Button>
            </form>
          </Card>

          {/* Team Seats */}
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <UserPlus className="h-4 w-4 text-indigo-600" /> Team Seats
              </h2>
              <Badge tone="blue">
                {workspace?.teamMembers.length || 1} / {sub?.seat_limit || 1} seats
              </Badge>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              {(workspace?.teamMembers || []).map((m) => (
                <div key={m.userId} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{m.fullName}</p>
                    <p className="text-slate-500">{m.email}</p>
                  </div>
                  <Badge tone="slate">{m.role}</Badge>
                </div>
              ))}
            </div>
            {user?.role === 'CUSTOMER' && (
              <form onSubmit={handleAddMember} className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label="Member Name" required value={memberName} onChange={(e) => setMemberName(e.target.value)} />
                  <Input label="Member Email" type="email" required value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} />
                </div>
                <Input label="Temporary Password" type="password" required value={memberPassword} onChange={(e) => setMemberPassword(e.target.value)} />
                <Button type="submit" size="sm" loading={addingMember}>
                  Add Team Seat
                </Button>
              </form>
            )}
          </Card>
        </div>

        {/* Authorized Procurement Intelligence API Keys */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <KeyRound className="h-4 w-4 text-emerald-600" /> Authorized Procurement Intelligence API
              </h2>
              <p className="text-xs text-slate-500">
                Available on Business Plan or Authorized API Access Add-On.
              </p>
            </div>
            <Badge tone={sub?.api_access_enabled ? 'emerald' : 'amber'}>
              {sub?.api_access_enabled ? 'API Entitlement Active' : 'Upgrade Required'}
            </Badge>
          </div>

          {revealedKey && (
            <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs dark:border-emerald-800 dark:bg-emerald-950/30">
              <p className="font-bold text-emerald-900 dark:text-emerald-200">
                Save your new API Key now (shown once):
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <code className="flex-1 break-all rounded bg-white px-2.5 py-1.5 font-mono text-slate-900 dark:bg-slate-900 dark:text-white">
                  {revealedKey}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Copy className="h-3.5 w-3.5" />}
                  onClick={() => {
                    navigator.clipboard?.writeText(revealedKey);
                    showToast('Copied API Key', 'success');
                  }}
                >
                  Copy
                </Button>
              </div>
              {gasUrl && (
                <p className="mt-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  Endpoint: {gasUrl}?action=api.v1.tenders&amp;api_key={revealedKey}
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleCreateApiKey} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Key Label (e.g. SAP / Zoho ERP Sync)"
              className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <Button type="submit" loading={creatingKey} disabled={!sub?.api_access_enabled}>
              Generate API Key
            </Button>
          </form>

          {(workspace?.apiKeys || []).length > 0 && (
            <div className="mt-4 space-y-2 text-xs">
              {workspace?.apiKeys.map((k) => (
                <div key={k.keyId} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-800">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{k.keyName}</span>
                    <span className="ml-2 font-mono text-slate-500">{k.prefix}</span>
                    <p className="text-[11px] text-slate-500">
                      Calls today: {k.callsToday}/{k.rateLimitDaily} &bull; Status: {k.status}
                    </p>
                  </div>
                  {k.status === 'ACTIVE' && (
                    <Button size="sm" variant="outline" onClick={() => handleRevokeKey(k.keyId)}>
                      Revoke
                    </Button>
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
