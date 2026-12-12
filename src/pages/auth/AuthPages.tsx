import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound, Lock, Server, ShieldCheck, UserPlus } from 'lucide-react';
import {
  INDIAN_STATES,
  PROCUREMENT_CATEGORIES,
  getGasApiUrl,
  setRuntimeGasApiUrl
} from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { callGasApi, checkBackendHealth } from '@/services/apiClient';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card, Input, Select } from '@/components/ui/Primitives';

/* ------------------ Backend URL Connector Helper ------------------ */
const BackendConnectionNotice: React.FC = () => {
  const { refreshPublicCatalog } = useAuth();
  const { showToast } = useToast();
  const [urlInput, setUrlInput] = useState(getGasApiUrl());
  const [testing, setTesting] = useState(false);

  if (getGasApiUrl()) return null;

  const handleConnect = async () => {
    if (!urlInput.trim().startsWith('https://script.google.com/')) {
      showToast('Invalid URL', 'error', 'Enter your deployed Google Apps Script Web App /exec URL.');
      return;
    }
    setTesting(true);
    setRuntimeGasApiUrl(urlInput);
    try {
      const health = await checkBackendHealth();
      await refreshPublicCatalog();
      showToast('Backend Connected', 'success', health.service);
    } catch (err) {
      setRuntimeGasApiUrl('');
      showToast('Connection failed', 'error', err instanceof Error ? err.message : 'Check deployment.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="mb-6 border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30">
      <div className="flex items-start gap-3">
        <Server className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="flex-1">
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
            Connect Google Apps Script Backend
          </h3>
          <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
            <code>VITE_GAS_API_URL</code> is not set in this build. Paste your deployed GAS Web App URL below to connect.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="h-9 flex-1 rounded-lg border border-amber-300 bg-white px-3 text-xs dark:border-amber-700 dark:bg-slate-900"
            />
            <Button size="sm" onClick={handleConnect} loading={testing}>
              Connect &amp; Test
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

/* --------------------------- LoginPage ---------------------------- */
export const LoginPage: React.FC<{ adminMode?: boolean }> = ({ adminMode = false }) => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password, adminMode);
      showToast('Welcome back', 'success', `Signed in as ${user.fullName}`);
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/app/dashboard');
    } catch (err) {
      showToast('Sign-in failed', 'error', err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <BackendConnectionNotice />
        <Card>
          <div className="text-center">
            <Badge tone={adminMode ? 'indigo' : 'blue'}>
              {adminMode ? 'Platform Administrator' : 'Customer Workspace'}
            </Badge>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {adminMode ? 'Admin Console Sign In' : 'Sign In to TenderSetu'}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {adminMode
                ? 'Restricted command center access with audit logging.'
                : 'Access matched tenders, eligibility checklists, and draft quotations.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.in"
            />
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
                Forgot password?
              </Link>
              {!adminMode ? (
                <Link to="/admin/login" className="text-slate-500 hover:underline">
                  Admin Login
                </Link>
              ) : (
                <Link to="/login" className="text-slate-500 hover:underline">
                  Customer Login
                </Link>
              )}
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              icon={<Lock className="h-4 w-4" />}
              className="w-full"
            >
              {adminMode ? 'Sign In to Admin Console' : 'Sign In'}
            </Button>
          </form>

          {!adminMode && (
            <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
              New business?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
                Start 14-day guided trial
              </Link>
            </p>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
};

/* -------------------------- RegisterPage -------------------------- */
export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [primaryState, setPrimaryState] = useState('West Bengal');
  const [entityType, setEntityType] = useState('SME / Supplier');
  const [gstin, setGstin] = useState('');
  const [annualTurnoverInr, setAnnualTurnoverInr] = useState('');
  const [yearsInBusiness, setYearsInBusiness] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [keywordsRaw, setKeywordsRaw] = useState('');
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') || '');
  const [loading, setLoading] = useState(false);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({
        fullName,
        companyName,
        email,
        phone,
        password,
        primaryState,
        entityType,
        gstin,
        annualTurnoverInr: Number(annualTurnoverInr || 0),
        yearsInBusiness: Number(yearsInBusiness || 0),
        categories: selectedCategories,
        keywords: keywordsRaw
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        referralCode
      });
      showToast('Workspace created!', 'success', 'Your 14-day guided trial is active.');
      navigate('/app/dashboard');
    } catch (err) {
      showToast('Registration failed', 'error', err instanceof Error ? err.message : 'Check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <BackendConnectionNotice />
        <Card>
          <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
            <Badge tone="emerald">14-Day Guided Trial</Badge>
            <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              Create Your Organization Procurement Workspace
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Your business profile powers automated tender matching, opportunity scoring, and
              eligibility readiness checks.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Authorized Contact Name *"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Anirban Chatterjee"
              />
              <Input
                label="Company / Firm Name *"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Bengal Fluid Systems Pvt Ltd"
              />
              <Input
                label="Work Email *"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bids@company.in"
              />
              <Input
                label="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
              />
              <Input
                label="Password * (min 8 chars, letters + numbers)"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Select
                label="Primary State *"
                value={primaryState}
                onChange={(e) => setPrimaryState(e.target.value)}
                options={INDIAN_STATES.filter((s) => s !== 'All India').map((s) => ({
                  value: s,
                  label: s
                }))}
              />
              <Select
                label="Business Type"
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
                options={[
                  { value: 'SME / Supplier', label: 'SME / Supplier' },
                  { value: 'Manufacturer / OEM', label: 'Manufacturer / OEM' },
                  { value: 'Contractor', label: 'Civil / Electrical / MEP Contractor' },
                  { value: 'EPC Company', label: 'EPC Company' },
                  { value: 'Engineering Services', label: 'Engineering / Consulting Firm' }
                ]}
              />
              <Input
                label="GSTIN (Optional)"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="19ABCDE1234F1Z5"
              />
              <Input
                label="Annual Turnover (INR, Optional)"
                type="number"
                min={0}
                value={annualTurnoverInr}
                onChange={(e) => setAnnualTurnoverInr(e.target.value)}
                placeholder="5000000"
              />
              <Input
                label="Years in Business"
                type="number"
                min={0}
                value={yearsInBusiness}
                onChange={(e) => setYearsInBusiness(e.target.value)}
                placeholder="5"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Target Procurement Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {PROCUREMENT_CATEGORIES.map((cat) => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Matching Keywords (comma separated)"
                value={keywordsRaw}
                onChange={(e) => setKeywordsRaw(e.target.value)}
                placeholder="pump, valve, solar, cable, piping"
              />
              <Input
                label="Referral / Partner Code (Optional)"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="TS-XXXXXX"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              icon={<UserPlus className="h-4 w-4" />}
              className="w-full"
            >
              Create Account &amp; Start 14-Day Trial
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Sign in here
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ---------------------- Forgot / Reset Password ------------------- */
export const ForgotPasswordPage: React.FC<{ resetMode?: boolean }> = ({ resetMode = false }) => {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [requested, setRequested] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await callGasApi('auth.requestReset', { email }, '');
      setRequested(true);
      showToast('Reset instructions sent', 'success', 'Check your email for the reset token.');
    } catch (err) {
      showToast('Request failed', 'error', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await callGasApi('auth.resetPassword', { token, newPassword }, '');
      showToast('Password updated', 'success', 'You can now log in with your new password.');
      navigate('/login');
    } catch (err) {
      showToast('Reset failed', 'error', err instanceof Error ? err.message : 'Invalid token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14">
        <Card>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {resetMode || requested ? 'Enter Reset Token & New Password' : 'Reset Your Password'}
          </h1>
          {!resetMode && !requested ? (
            <form onSubmit={handleRequest} className="mt-5 space-y-4">
              <Input
                label="Account Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
              />
              <Button type="submit" loading={loading} icon={<KeyRound className="h-4 w-4" />} className="w-full">
                Send Reset Token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-5 space-y-4">
              <Input
                label="Reset Token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <Input
                label="New Password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" loading={loading} className="w-full">
                Update Password
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ------------------------- VerifyEmailPage ------------------------ */
export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading');
  const [msg, setMsg] = useState('Verifying email token...');
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token') || '';
    if (!token) {
      setStatus('err');
      setMsg('Verification token is missing from the link.');
      return;
    }
    callGasApi<{ verified: boolean; email: string }>('auth.verifyEmail', { token }, '')
      .then((res) => {
        setStatus('ok');
        setMsg(`Verified ${res.email} successfully.`);
      })
      .catch((err) => {
        setStatus('err');
        setMsg(err instanceof Error ? err.message : 'Verification failed.');
      });
  }, [searchParams]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          {status === 'ok' ? (
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          ) : (
            <ShieldCheck className="mx-auto h-10 w-10 text-blue-600" />
          )}
          <h1 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            Email Verification
          </h1>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{msg}</p>
          <Button className="mt-5" onClick={() => navigate('/login')}>
            Continue to Login
          </Button>
        </Card>
      </div>
    </PublicLayout>
  );
};
