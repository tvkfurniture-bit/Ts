import { BRAND_CONFIG, getGasApiUrl } from '@/config/constants';
import { ApiEnvelope } from '@/types';

const TOKEN_STORAGE_KEY = 'tendersetu_session_token';

export class ApiError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(fn: (() => void) | null): void {
  unauthorizedHandler = fn;
}

export function getStoredSessionToken(): string {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionToken(token: string): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}

export function clearStoredSessionToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}

/**
 * Invokes a Google Apps Script Web App action via CORS-safe text/plain POST.
 */
export async function callGasApi<T>(
  action: string,
  payload: Record<string, unknown> = {},
  tokenOverride?: string
): Promise<T> {
  const apiUrl = getGasApiUrl();
  if (!apiUrl) {
    throw new ApiError(
      503,
      'BACKEND_NOT_CONFIGURED',
      'Google Apps Script backend URL is not configured. Set VITE_GAS_API_URL or configure the Web App URL in Connection Settings.'
    );
  }

  const token = tokenOverride !== undefined ? tokenOverride : getStoredSessionToken();

  let response: Response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        token,
        payload
      })
    });
  } catch (networkErr) {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the Google Apps Script backend. Verify your internet connection and Web App deployment permissions.'
    );
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError(
      response.status || 502,
      'INVALID_BACKEND_RESPONSE',
      'The backend returned a non-JSON response. Confirm the Apps Script Web App is deployed with access set to Anyone.'
    );
  }

  if (!envelope.ok) {
    const statusCode = envelope.error?.statusCode || 500;
    const code = envelope.error?.code || 'API_ERROR';
    const message = envelope.error?.message || 'Request failed.';

    if (statusCode === 401 && unauthorizedHandler && action !== 'auth.login') {
      unauthorizedHandler();
    }
    throw new ApiError(statusCode, code, message);
  }

  return envelope.data as T;
}

/**
 * Lightweight GET health check against the configured GAS Web App.
 */
export async function checkBackendHealth(): Promise<{
  service: string;
  status: string;
  geminiConfigured: boolean;
  timestamp: string;
}> {
  const apiUrl = getGasApiUrl();
  if (!apiUrl) {
    throw new ApiError(503, 'BACKEND_NOT_CONFIGURED', 'Backend Web App URL is not set.');
  }
  const sep = apiUrl.includes('?') ? '&' : '?';
  const resp = await fetch(`${apiUrl}${sep}action=health`);
  const json = (await resp.json()) as ApiEnvelope<{
    service: string;
    status: string;
    geminiConfigured: boolean;
    timestamp: string;
  }>;
  if (!json.ok || !json.data) {
    throw new ApiError(500, 'HEALTH_CHECK_FAILED', json.error?.message || 'Health check failed.');
  }
  return json.data;
}

/**
 * Reads a browser File object as Base64 with 5 MB size check.
 */
export function readFileAsBase64(file: File): Promise<{
  fileName: string;
  mimeType: string;
  base64Data: string;
  sizeBytes: number;
}> {
  const MAX_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
    return Promise.reject(new Error('File size exceeds the 5 MB limit. Please compress or split the document.'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64Data = result.includes('base64,') ? result.split('base64,')[1] : result;
      resolve({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64Data,
        sizeBytes: file.size
      });
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Downloads any text/ICS content as a browser file.
 */
export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Exports structured rows to CSV with spreadsheet formula-injection protection.
 */
export function downloadCsvReport(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    let s = val === null || val === undefined ? '' : String(val);
    if (/^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`;
    }
    if (/[",\n\r]/.test(s)) {
      s = `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(','))
  ];
  downloadTextFile(filename, '\uFEFF' + csvLines.join('\r\n'), 'text/csv;charset=utf-8');
}

/**
 * Generates a zero-auth Google Calendar "Add Event" deep link for tender deadlines.
 */
export function buildGoogleCalendarUrl(opts: {
  title: string;
  details: string;
  location?: string;
  startIso: string;
}): string {
  const start = new Date(opts.startIso || Date.now());
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(validStart.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: opts.title,
    dates: `${fmt(validStart)}/${fmt(end)}`,
    details: opts.details,
    location: opts.location || 'India'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildLinkedInShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

export function buildEmailShareUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Deterministic client-side GST breakdown preview mirroring backend calculateTaxBreakdown_.
 */
export function calculateClientTaxPreview(
  baseAmountInr: number,
  gstRatePct = BRAND_CONFIG.gstRatePct,
  supplierState = BRAND_CONFIG.defaultSupplierState,
  customerState = BRAND_CONFIG.defaultSupplierState
) {
  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  const taxable = Math.max(0, round2(baseAmountInr));
  const rate = Math.max(0, gstRatePct);
  const isIntra =
    supplierState.trim().toLowerCase() === customerState.trim().toLowerCase();

  if (isIntra) {
    const cgst = round2((taxable * (rate / 2)) / 100);
    const sgst = round2((taxable * (rate / 2)) / 100);
    const gstTotal = round2(cgst + sgst);
    return {
      taxMode: 'CGST_SGST' as const,
      taxableInr: taxable,
      cgstInr: cgst,
      sgstInr: sgst,
      igstInr: 0,
      gstAmountInr: gstTotal,
      grandTotalInr: round2(taxable + gstTotal)
    };
  }
  const igst = round2((taxable * rate) / 100);
  return {
    taxMode: 'IGST' as const,
    taxableInr: taxable,
    cgstInr: 0,
    sgstInr: 0,
    igstInr: igst,
    gstAmountInr: igst,
    grandTotalInr: round2(taxable + igst)
  };
}
