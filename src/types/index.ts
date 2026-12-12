export type UserRole = 'ADMIN' | 'CUSTOMER' | 'CUSTOMER_MEMBER';

export type BidStage =
  | 'INTERESTED'
  | 'UNDER_REVIEW'
  | 'PREPARING'
  | 'SUBMITTED'
  | 'WON'
  | 'LOST';

export interface UserClient {
  userId: string;
  companyId: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  status: 'ACTIVE' | 'SUSPENDED' | 'PENDING';
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export interface ProductCatalogItem {
  name: string;
  category?: string;
  hsnSac?: string;
  unit?: string;
  unitRateInr?: number;
  specs?: string;
}

export interface BankDetails {
  accountName?: string;
  accountNumber?: string;
  ifsc?: string;
  bankName?: string;
  branch?: string;
}

export interface CompanyProfile {
  company_id: string;
  company_name: string;
  gstin: string;
  pan: string;
  udyam_no: string;
  entity_type: string;
  annual_turnover_inr: number;
  years_in_business: number;
  primary_state: string;
  preferred_states_json: string;
  categories_json: string;
  keywords_json: string;
  past_projects_summary: string;
  product_catalog_json: string;
  standard_commercial_terms: string;
  authorized_signatory: string;
  bank_details_json: string;
  drive_folder_id: string;
  referral_code: string;
  referred_by_code: string;
  partner_tier: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceCatalogItem {
  service_code: string;
  service_name: string;
  service_type: 'SUBSCRIPTION' | 'ADDON';
  billing_cycle: '14_DAYS' | 'MONTHLY' | 'ONE_TIME';
  price_inr: number;
  gst_rate_pct: number;
  ai_quota_monthly: number;
  seat_limit: number;
  doc_vault_limit_mb: number;
  api_access_enabled: boolean;
  summary: string;
  features_json: string;
  suitability: string;
  is_active: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface SubscriptionRecord {
  subscription_id: string;
  company_id: string;
  plan_code: string;
  status: 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  start_date: string;
  end_date: string;
  ai_quota_monthly: number;
  ai_used_this_month: number;
  ai_quota_reset_month: string;
  seat_limit: number;
  api_access_enabled: boolean;
  auto_renew_reminder_stage: string;
  updated_at: string;
}

export interface PaymentRecord {
  payment_id: string;
  company_id: string;
  subscription_id: string;
  invoice_no: string;
  item_type: string;
  plan_or_service_code: string;
  customer_state: string;
  tax_mode: 'CGST_SGST' | 'IGST';
  base_amount_inr: number;
  cgst_inr: number;
  sgst_inr: number;
  igst_inr: number;
  gst_amount_inr: number;
  total_amount_inr: number;
  payment_method: string;
  utr_reference: string;
  proof_drive_file_id: string;
  status: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  invoice_drive_url: string;
  rejection_reason: string;
  verified_by: string;
  verified_at: string;
  created_at: string;
}

export interface ExpenseRecord {
  expense_id: string;
  expense_date: string;
  category: string;
  vendor_or_payee: string;
  description: string;
  amount_inr: number;
  gst_input_inr: number;
  payment_mode: string;
  reference_no: string;
  status: string;
  recorded_by: string;
  created_at: string;
}

export interface TenderSource {
  source_id: string;
  source_name: string;
  portal_type: string;
  state_scope: string;
  connector_type: string;
  endpoint_url: string;
  parser_config_json: string;
  is_active: boolean;
  poll_interval_hrs: number;
  last_run_at: string;
  last_status: string;
  fail_count: number;
  notes: string;
}

export interface TenderRecord {
  tender_id: string;
  source_id: string;
  external_ref_no: string;
  portal_name: string;
  title: string;
  organization: string;
  department: string;
  category: string;
  state: string;
  estimated_value_inr: number;
  emd_inr: number;
  tender_fee_inr: number;
  published_at: string;
  closing_at: string;
  source_url: string;
  pdf_drive_id: string;
  raw_text: string;
  status: 'ACTIVE' | 'EXTENDED' | 'CANCELLED' | 'CLOSED';
  is_duplicate: boolean;
  master_tender_id: string;
  dedup_hash: string;
  ai_status: 'PENDING' | 'COMPLETED' | 'RETRY_QUEUED' | 'FAILED';
  created_at: string;
  updated_at: string;
}

export interface AIAnalysisRecord {
  analysis_id: string;
  tender_id: string;
  scope_summary: string;
  technical_specs_json: string;
  commercial_conditions_json: string;
  min_turnover_inr: number;
  min_experience_years: number;
  required_certs_json: string;
  eligibility_clauses_json: string;
  risk_flags_json: string;
  extracted_dates_json: string;
  confidence_score: number;
  model_used: string;
  human_disclaimer_ack: boolean;
  analyzed_at: string;
}

export interface EligibilityChecklistItem {
  key: string;
  label: string;
  status: 'PASS' | 'GAP' | 'REVIEW_REQUIRED';
  checked: boolean;
  note: string;
}

export interface CustomerMatchRecord {
  match_id: string;
  company_id: string;
  tender_id: string;
  total_score: number;
  score_breakdown_json: string;
  eligibility_status: 'LIKELY_ELIGIBLE' | 'PARTIAL_GAP' | 'REVIEW_REQUIRED';
  checklist_json: string;
  missing_docs_json: string;
  human_reviewed: boolean;
  reviewed_by: string;
  reviewed_at: string;
  notified_at: string;
  created_at: string;
}

export interface TenderListItem {
  tender: TenderRecord;
  matchScore: number;
  eligibilityStatus: string;
  humanReviewed: boolean;
  bidStage: string;
}

export interface CorrigendumRecord {
  corrigendum_id: string;
  tender_id: string;
  change_type: string;
  old_value: string;
  new_value: string;
  summary: string;
  doc_url: string;
  detected_at: string;
}

export interface CustomerBidRecord {
  bid_id: string;
  company_id: string;
  tender_id: string;
  stage: BidStage;
  assigned_to_user_id: string;
  quoted_value_inr: number;
  emd_paid: boolean;
  submission_ref: string;
  notes: string;
  outcome_reason: string;
  reminder_stage: string;
  updated_at: string;
  created_at: string;
}

export interface BidWithTender {
  bid: CustomerBidRecord;
  tender: TenderRecord | null;
}

export interface TenderDetailResponse {
  tender: TenderRecord;
  analysis: AIAnalysisRecord | null;
  match: CustomerMatchRecord | null;
  bid: CustomerBidRecord | null;
  corrigenda: CorrigendumRecord[];
  crossPostedSources: Array<{
    tender_id: string;
    portal_name: string;
    source_url: string;
  }>;
}

export interface TenderComparisonResponse {
  comparisons: Array<{
    tender: TenderRecord;
    analysis: AIAnalysisRecord | null;
    match: CustomerMatchRecord | null;
  }>;
  companyCapabilities: {
    companyName: string;
    annualTurnoverInr: number;
    yearsInBusiness: number;
    productCatalog: string;
  } | null;
}

export interface CompanyDocumentRecord {
  doc_id: string;
  company_id: string;
  doc_type: string;
  doc_title: string;
  doc_number: string;
  issue_date: string;
  expiry_date: string;
  drive_file_id: string;
  drive_view_url: string;
  file_size_bytes: number;
  status: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';
  expiry_alert_stage: string;
  uploaded_by: string;
  created_at: string;
}

export interface QuotationLineItem {
  sn?: number;
  description: string;
  hsnSac?: string;
  unit: string;
  qty: number;
  unitRateInr: number;
  lineTotalInr?: number;
}

export interface QuotationRecord {
  quote_id: string;
  company_id: string;
  tender_id: string;
  quote_number: string;
  title: string;
  customer_org_name: string;
  customer_state: string;
  tax_mode: 'CGST_SGST' | 'IGST';
  line_items_json: string;
  subtotal_inr: number;
  discount_inr: number;
  taxable_inr: number;
  gst_rate_pct: number;
  cgst_inr: number;
  sgst_inr: number;
  igst_inr: number;
  gst_amount_inr: number;
  grand_total_inr: number;
  terms_text: string;
  technical_draft_text: string;
  status: 'DRAFT' | 'HUMAN_APPROVED' | 'SENT';
  approved_by: string;
  approved_at: string;
  doc_drive_url: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequestRecord {
  request_id: string;
  company_id: string;
  user_id: string;
  request_type: 'SPECIALIZED_ANALYSIS' | 'ASSISTED_BID' | 'SUPPORT_TICKET';
  tender_id: string;
  subject: string;
  description: string;
  priority: string;
  quoted_fee_inr: number;
  status: 'OPEN' | 'IN_PROGRESS' | 'AWAITING_PAYMENT' | 'COMPLETED' | 'CLOSED';
  assigned_staff: string;
  due_date: string;
  checklist_progress_json: string;
  admin_notes: string;
  deliverable_drive_url: string;
  created_at: string;
  updated_at: string;
}

export interface LeadReferralRecord {
  record_id: string;
  record_type: 'CONTACT_LEAD' | 'REFERRAL';
  name: string;
  email: string;
  phone: string;
  company_name: string;
  message_or_source: string;
  referral_code_used: string;
  referrer_company_id: string;
  referred_company_id: string;
  reward_inr: number;
  status: string;
  follow_up_at: string;
  created_at: string;
}

export interface CampaignRecord {
  campaign_id: string;
  campaign_name: string;
  target_segment: string;
  subject: string;
  body_html: string;
  status: string;
  recipients_count: number;
  sent_count: number;
  failed_count: number;
  scheduled_at: string;
  executed_at: string;
  created_by: string;
  created_at: string;
}

export interface ApiKeySummary {
  keyId: string;
  keyName: string;
  prefix: string;
  status: string;
  rateLimitDaily: number;
  callsToday: number;
  lastUsedAt: string;
  createdAt: string;
}

export interface NotificationRecord {
  notif_id: string;
  company_id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  link_path: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLogRecord {
  audit_id: string;
  actor_user_id: string;
  actor_role: string;
  company_id: string;
  action: string;
  target_entity: string;
  target_id: string;
  details_json: string;
  created_at: string;
}

export interface AutomationLogRecord {
  run_id: string;
  job_name: string;
  status: string;
  records_processed: number;
  ai_calls_used: number;
  emails_sent: number;
  error_message: string;
  duration_ms: number;
  executed_at: string;
}

export interface CustomerAnalytics {
  totalMatchedTenders: number;
  highScoreMatches: number;
  activeBidsCount: number;
  submittedCount: number;
  wonCount: number;
  lostCount: number;
  winRatePct: number;
  totalPipelineInr: number;
  wonValueInr: number;
  stageCounts: Record<BidStage, number>;
  quotationsCount: number;
  documentsHealth: {
    total: number;
    valid: number;
    expiringSoon: number;
    expired: number;
  };
}

export interface AdminExecutiveAnalytics {
  totalCompanies: number;
  paidSubscribers: number;
  planBreakdown: Record<string, number>;
  verifiedRevenueInr: number;
  verifiedBaseRevenueInr: number;
  totalExpensesInr: number;
  netProfitInr: number;
  pendingPaymentsCount: number;
  activeTendersCount: number;
  openServiceRequestsCount: number;
  growthMetrics: {
    totalLeads: number;
    referralsCount: number;
    referralSharePct: number;
    trialToPaidConversionPct: number;
  };
}

export interface PublicBrandInfo {
  brandName: string;
  supplierState: string;
  supportEmail: string;
  socialLinkedIn: string;
  socialTwitter: string;
  socialYouTube: string;
  socialWhatsApp: string;
}

export interface SystemSettings extends PublicBrandInfo {
  gstin: string;
  upiId: string;
  bankAccountInfo: string;
  frontendUrl: string;
  emailDailyLimit: number;
  geminiModel: string;
  geminiConfigured: boolean;
  whatsappWebhookUrl: string;
}

export interface CustomerWorkspace {
  user: UserClient;
  company: CompanyProfile | null;
  subscription: SubscriptionRecord | null;
  catalog: ServiceCatalogItem[];
  apiKeys: ApiKeySummary[];
  teamMembers: UserClient[];
  paymentSettings: {
    upiId: string;
    bankAccountInfo: string;
    supplierState: string;
    gstin: string;
  };
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    statusCode: number;
    code: string;
    message: string;
  };
  meta?: {
    timestamp: string;
  };
}
