import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  Building2,
  CalendarOff,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
} from 'lucide-react';
import lenvoraLogo from '../../assets/lenvora-logo.svg';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { createSocketConnection } from '../../services/socket';

function getNavSections(role) {
  if (role === 'ADMIN' || role === 'HR') {
    const systemItems = [
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/audit-logs', label: 'Audit Logs', icon: FileText },
    ];
    return [
      {
        title: 'Overview',
        items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
      },
      {
        title: 'Workforce',
        items: [
          { to: '/employees', label: 'Employees', icon: Users },
          { to: '/departments', label: 'Departments', icon: Building2 },
          { to: '/attendance', label: 'Attendance', icon: Clock },
          { to: '/leave', label: 'Leave Management', icon: CalendarOff },
        ],
      },
      {
        title: 'System',
        items: systemItems,
      },
    ];
  }

  if (role === 'MANAGER') {
    return [
      {
        title: 'Overview',
        items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
      },
      {
        title: 'Management',
        items: [
          { to: '/leave', label: 'Leave Management', icon: CalendarOff },
          { to: '/attendance', label: 'My Attendance', icon: Clock },
          { to: '/employees', label: 'My Profile', icon: User },
        ],
      },
      {
        title: 'System',
        items: [{ to: '/notifications', label: 'Notifications', icon: Bell }],
      },
    ];
  }

  // EMPLOYEE
  return [
    {
      title: 'Personal',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/attendance', label: 'My Attendance', icon: Clock },
        { to: '/leave', label: 'Leave Management', icon: CalendarOff },
      ],
    },
    {
      title: 'Account',
      items: [
        { to: '/employees', label: 'My Profile', icon: User },
        { to: '/notifications', label: 'Notifications', icon: Bell },
      ],
    },
  ];
}

function getDisplayName(user) {
  if (user?.name && user.name.trim()) {
    return user.name.trim();
  }
  if (user?.email) {
    const localPart = user.email.split('@')[0] || '';
    const formatted = localPart
      .replace(/[._-]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
    if (formatted) return formatted;
  }
  return 'Authenticated User';
}

export default function AppLayout() {
  const { user, token, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState(null);

  const sections = getNavSections(user?.role);
  const allItems = sections.flatMap((s) => s.items);
  const currentNav = allItems.find((item) =>
    location.pathname.startsWith(item.to)
  );
  const pageTitle = currentNav ? currentNav.label : 'Lenvora';

  const fetchUnreadCount = useCallback(() => {
    api
      .get('/leave/unread-count')
      .then((res) => {
        if (typeof res?.unreadCount === 'number') {
          setUnreadCount(res.unreadCount);
        }
      })
      .catch(() => {
        // Ignore if unread count fails silently
      });
  }, []);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, location.pathname]);

  useEffect(() => {
    window.addEventListener('notifications:updated', fetchUnreadCount);
    return () => {
      window.removeEventListener('notifications:updated', fetchUnreadCount);
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (!token) return undefined;

    const socket = createSocketConnection(token);

    socket.on('notification:new', (payload) => {
      setUnreadCount((prev) => prev + 1);
      setLiveToast({
        title: payload?.title || 'New Notification',
        message: payload?.message || '',
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  useEffect(() => {
    if (!liveToast) return undefined;
    const timer = setTimeout(() => setLiveToast(null), 5000);
    return () => clearTimeout(timer);
  }, [liveToast]);

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#111c2d] flex">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#e2e6ed] flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="h-16 px-4 border-b border-[#e2e6ed] flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center">
              <img
                src={lenvoraLogo}
                alt="Lenvora Workforce Management"
                className="h-7 sm:h-8 w-auto max-w-[160px] object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded text-[#667085] hover:bg-[#f0f3ff] lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-5">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="px-2.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#75777f]">
                  {section.title}
                </p>
                <nav className="flex flex-col gap-1" aria-label={section.title}>
                  {section.items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${
                          isActive
                            ? 'bg-[#172b4d] text-white font-semibold shadow-sm'
                            : 'text-[#44474e] hover:bg-[#f0f3ff] hover:text-[#111c2d] font-medium'
                        }`
                      }
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </span>
                      {to === '/notifications' && unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0f766e] text-white text-[10px] font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar footer: current user & sign out */}
        <div className="p-4 border-t border-[#e2e6ed] bg-[#f7f8fa]">
          <div className="mb-3">
            <p className="text-xs font-semibold text-[#111c2d] truncate">
              {getDisplayName(user)}
            </p>
            <p className="text-[11px] font-medium text-[#0f766e] uppercase tracking-wide mt-0.5">
              {user?.role || 'USER'}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="h-16 bg-white border-b border-[#e2e6ed] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded text-[#44474e] hover:bg-[#f0f3ff] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-base font-semibold text-[#111c2d]">
              {pageTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="relative p-2 rounded text-[#44474e] hover:bg-[#f0f3ff] hover:text-[#111c2d]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded bg-[#0f766e] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
            <span className="hidden sm:inline-block text-xs font-medium text-[#111c2d] border-l border-[#e2e6ed] pl-3">
              {getDisplayName(user)}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {liveToast && (
            <div
              role="status"
              className="mb-4 p-3.5 rounded bg-white border border-[#0f766e] shadow-sm flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-[#0f766e] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#111c2d]">
                    {liveToast.title}
                  </p>
                  {liveToast.message && (
                    <p className="text-xs text-[#44474e] mt-0.5">
                      {liveToast.message}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLiveToast(null)}
                aria-label="Dismiss notification"
                className="p-1 text-[#667085] hover:text-[#111c2d]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <Outlet />
        </main>

        <footer className="border-t border-[#e2e6ed] bg-white px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
          <span>Lenvora Workforce Management</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#111c2d] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#111c2d] hover:underline">
              Terms and Conditions
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
