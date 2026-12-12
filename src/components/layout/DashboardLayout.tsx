import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CheckCheck,
  CreditCard,
  FileSpreadsheet,
  FileText,
  FolderLock,
  Gift,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  ReceiptIndianRupee,
  Search,
  Settings,
  ShieldAlert,
  Sliders,
  Sun,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { callGasApi } from '@/services/apiClient';
import { NotificationRecord } from '@/types';
import { Badge, Button } from '@/components/ui/Primitives';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const CUSTOMER_NAV: NavItem[] = [
  { to: '/app/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/app/tenders', label: 'Tender Discovery', icon: <Search className="h-4 w-4" /> },
  { to: '/app/quotations', label: 'Quotation Builder', icon: <FileText className="h-4 w-4" /> },
  { to: '/app/bids', label: 'Bid Pipeline', icon: <FileSpreadsheet className="h-4 w-4" /> },
  { to: '/app/deadlines', label: 'Deadlines & Calendar', icon: <CalendarClock className="h-4 w-4" /> },
  { to: '/app/documents', label: 'Document Vault', icon: <FolderLock className="h-4 w-4" /> },
  { to: '/app/profile', label: 'Business Profile', icon: <Building2 className="h-4 w-4" /> },
  { to: '/app/analytics', label: 'Performance Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/app/subscription', label: 'Subscription & Invoices', icon: <CreditCard className="h-4 w-4" /> },
  { to: '/app/referrals', label: 'Referrals & Growth', icon: <Gift className="h-4 w-4" /> },
  { to: '/app/support', label: 'Support & Add-Ons', icon: <HelpCircle className="h-4 w-4" /> },
  { to: '/app/notifications', label: 'Notification Centre', icon: <Bell className="h-4 w-4" /> },
  { to: '/app/settings', label: 'Account Settings', icon: <Settings className="h-4 w-4" /> }
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/dashboard', label: 'Executive Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/admin/sources', label: 'Tenders & Sources', icon: <Search className="h-4 w-4" /> },
  { to: '/admin/customers', label: 'Customers & Access', icon: <Users className="h-4 w-4" /> },
  { to: '/admin/subscriptions', label: 'Payments & Plans', icon: <CreditCard className="h-4 w-4" /> },
  { to: '/admin/expenses', label: 'Expenses & Catalog', icon: <ReceiptIndianRupee className="h-4 w-4" /> },
  { to: '/admin/requests', label: 'Tasks & Support', icon: <HelpCircle className="h-4 w-4" /> },
  { to: '/admin/campaigns', label: 'Campaigns & Leads', icon: <Megaphone className="h-4 w-4" /> },
  { to: '/admin/automation', label: 'Automation & Audits', icon: <Activity className="h-4 w-4" /> },
  { to: '/admin/settings', label: 'System Settings', icon: <Sliders className="h-4 w-4" /> }
];

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, children }) => {
  const { user, workspace, isAdmin, brandInfo, theme, toggleTheme, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const navigate = useNavigate();

  const navItems = isAdmin ? ADMIN_NAV : CUSTOMER_NAV;
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const loadNotifications = useCallback(async () => {
    try {
      const list = await callGasApi<NotificationRecord[]>('notifications.list', { unreadOnly: false });
      setNotifications(list || []);
    } catch {
      // Ignore transient load error in header bell
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await callGasApi('notifications.markAllRead', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // Ignore
    }
  };

  const handleNotifClick = async (n: NotificationRecord) => {
    if (!n.is_read) {
      try {
        await callGasApi('notifications.markRead', { notifId: n.notif_id });
        setNotifications((prev) =>
          prev.map((item) => (item.notif_id === n.notif_id ? { ...item, is_read: true } : item))
        );
      } catch {
        // Ignore
      }
    }
    setNotifOpen(false);
    if (n.link_path) navigate(n.link_path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sub = workspace?.subscription;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-mono text-xs font-extrabold text-white">
            TS
          </div>
          <div>
            <span className="block text-sm font-bold text-white">{brandInfo.brandName || 'TenderSetu'}</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              {isAdmin ? 'Admin Console' : workspace?.company?.company_name || 'Workspace'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Workspace Navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Bottom Identity Card */}
      <div className="border-t border-slate-800 p-3">
        {!isAdmin && sub && (
          <div className="mb-3 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">{sub.plan_code} Plan</span>
              <span className={sub.status === 'ACTIVE' || sub.status === 'TRIAL' ? 'text-emerald-400' : 'text-rose-400'}>
                {sub.status}
              </span>
            </div>
            <p className="mt-1 text-slate-400">
              AI Quota: <span className="font-mono text-slate-200">{sub.ai_used_this_month}/{sub.ai_quota_monthly}</span>
            </p>
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {actions && <div className="hidden sm:flex sm:items-center sm:gap-2">{actions}</div>}

            {isAdmin && (
              <Badge tone="indigo">
                <ShieldAlert className="h-3 w-3" />
                ADMIN
              </Badge>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.notif_id}
                          type="button"
                          onClick={() => handleNotifClick(n)}
                          className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            !n.is_read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="border-t border-slate-200 p-2 text-center dark:border-slate-800">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(isAdmin ? '/admin/automation' : '/app/notifications');
                      }}
                    >
                      View All
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Action Slot */}
        {actions && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900 sm:hidden">
            {actions}
          </div>
        )}

        {/* Workspace Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
};
