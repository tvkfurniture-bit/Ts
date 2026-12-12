import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Globe2,
  LayoutDashboard,
  Linkedin,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
  Twitter,
  X,
  Youtube
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Primitives';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/features', label: '12 Modules' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' }
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin, brandInfo, theme, toggleTheme, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/app/dashboard';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const socialItems = [
    { label: 'LinkedIn', href: brandInfo.socialLinkedIn, icon: <Linkedin className="h-4 w-4" /> },
    { label: 'X / Twitter', href: brandInfo.socialTwitter, icon: <Twitter className="h-4 w-4" /> },
    { label: 'YouTube', href: brandInfo.socialYouTube, icon: <Youtube className="h-4 w-4" /> },
    { label: 'WhatsApp Community', href: brandInfo.socialWhatsApp, icon: <MessageCircle className="h-4 w-4" /> }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#0b0f19] dark:text-slate-100">
      {/* Top Floating Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Identity with Glowing Monogram */}
          <Link to="/" className="group flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-600/20 transition-transform group-hover:scale-105">
              <span className="font-mono text-sm font-extrabold tracking-tight">TS</span>
              <span className="pulse-indicator pulse-emerald absolute -top-1 -right-1" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {brandInfo.brandName || 'TenderSetu'}
                </span>
                <span className="rounded bg-blue-100 px-1.5 py-0.2 text-[9px] font-extrabold uppercase tracking-wide text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  SaaS
                </span>
              </div>
              <span className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
                Procurement &amp; Quotation Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 shadow-xs dark:bg-blue-950/80 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Right Actions & Theme Switcher */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  icon={<LayoutDashboard className="h-4 w-4" />}
                  onClick={() => navigate(dashboardPath)}
                  className="shadow-sm shadow-blue-600/30"
                >
                  {isAdmin ? 'Admin Console' : 'Dashboard'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<LogOut className="h-4 w-4" />}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Sign In
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/register')}
                  className="shadow-md shadow-blue-600/20"
                >
                  Start 14-Day Trial
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Viewport Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(dashboardPath);
                    }}
                  >
                    {isAdmin ? 'Admin Console' : 'Open Dashboard'}
                  </Button>
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/register');
                    }}
                  >
                    Start 14-Day Free Trial
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Flagship Tier-1 Footer */}
      <footer className="border-t border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-mono text-xs font-extrabold text-white">
                  TS
                </div>
                <span className="text-base font-extrabold text-slate-900 dark:text-white">
                  {brandInfo.brandName || 'TenderSetu'}
                </span>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                AI-powered procurement intelligence and bid-management platform built for Indian contractors,
                manufacturers, suppliers, and EPC companies. Centralizes CPPP, GeM, State, and PSU tenders
                into an automated, verified bidding desk.
              </p>

              {/* Portal Ingestion Live Status */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                <span className="pulse-indicator pulse-emerald" />
                <span>CPPP &bull; GeM &bull; GePNIC &bull; PSU Portals Connected</span>
              </div>

              {/* Social Media Links */}
              <div className="flex items-center gap-2 pt-1">
                {socialItems.map((s) =>
                  s.href ? (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      {s.icon}
                    </a>
                  ) : (
                    <span
                      key={s.label}
                      title={`${s.label} link configurable in Admin Settings`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/60 text-slate-400 dark:border-slate-800/60 dark:text-slate-600"
                    >
                      {s.icon}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Platform & Modules Column */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Platform
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <li><Link to="/features" className="hover:text-blue-600 dark:hover:text-blue-400">12 Core Modules</Link></li>
                <li><Link to="/how-it-works" className="hover:text-blue-600 dark:hover:text-blue-400">How It Works</Link></li>
                <li><Link to="/pricing" className="hover:text-blue-600 dark:hover:text-blue-400">Subscription Plans</Link></li>
                <li><Link to="/services/ADDON_ANALYSIS" className="hover:text-blue-600 dark:hover:text-blue-400">Specialized Tender Analysis</Link></li>
                <li><Link to="/services/ADDON_BID_ASSIST" className="hover:text-blue-600 dark:hover:text-blue-400">Assisted Bid Documentation</Link></li>
              </ul>
            </div>

            {/* Company & Support Column */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Company &amp; Portals
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <li><Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400">About TenderSetu</Link></li>
                <li><Link to="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">Enterprise &amp; Demo</Link></li>
                <li><Link to="/faq" className="hover:text-blue-600 dark:hover:text-blue-400">Frequently Asked Questions</Link></li>
                <li><Link to="/login" className="hover:text-blue-600 dark:hover:text-blue-400">Customer Workspace Login</Link></li>
                <li><Link to="/admin/login" className="hover:text-blue-600 dark:hover:text-blue-400">Admin Console Login</Link></li>
              </ul>
            </div>

            {/* Legal & Compliance Column */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Legal &amp; Trust
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <li><Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-400">Terms &amp; Conditions</Link></li>
                <li><Link to="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</Link></li>
                <li><Link to="/cookies" className="hover:text-blue-600 dark:hover:text-blue-400">Cookie &amp; Storage Policy</Link></li>
                {brandInfo.supportEmail && (
                  <li className="pt-2 font-mono text-[11px] text-slate-500">
                    {brandInfo.supportEmail}
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Human Review Disclaimer */}
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-slate-200/80 pt-6 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
            <p>
              &copy; {new Date().getFullYear()} {brandInfo.brandName || 'TenderSetu'}. All rights reserved.
            </p>
            <p className="max-w-xl text-right sm:text-left">
              AI eligibility checklists and quotation drafts are decision-support outputs that require authorized human verification against official portal documents before bid commitment.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
