import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Calendar,
  CalendarCheck,
  ChevronDown,
  History,
  LayoutDashboard,
  Menu,
  Network,
  Share2,
  ShieldCheck,
  User,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import lenvoraLogo from '../assets/lenvora-logo.svg';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const PREVIEW_TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'departments', label: 'Departments', icon: Network },
  { key: 'employees', label: 'Employees', icon: BadgeCheck },
  { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { key: 'leave', label: 'Leave', icon: Calendar },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'audit', label: 'Audit Logs', icon: History },
];

const HERO_ROLES = ['Admin', 'HR', 'Manager', 'Employee'];

const MODULE_PREVIEW_DATA = {
  departments: {
    title: 'Departments',
    subtitle: 'People organized by department in one place',
    rows: [
      { primary: 'Operations', secondary: 'Department lead: Elena Vance', meta: 'Active' },
      { primary: 'Engineering', secondary: 'Department lead: Marcus Chen', meta: 'Active' },
      { primary: 'Finance', secondary: 'Department lead: Priya Nair', meta: 'Active' },
      { primary: 'People', secondary: 'Department lead: David Okafor', meta: 'Active' },
    ],
  },
  employees: {
    title: 'Employees',
    subtitle: 'Employee records accessible to appropriate roles',
    rows: [
      { primary: 'Elena Vance', secondary: 'Operations', meta: 'Record active' },
      { primary: 'Marcus Chen', secondary: 'Engineering', meta: 'Record active' },
      { primary: 'Priya Nair', secondary: 'Finance', meta: 'Record active' },
      { primary: 'David Okafor', secondary: 'People', meta: 'Record active' },
    ],
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Attendance records and status visibility',
    rows: [
      { primary: 'Elena Vance', secondary: 'Operations', meta: 'Present · 08:54' },
      { primary: 'Marcus Chen', secondary: 'Engineering', meta: 'Present · 09:05' },
      { primary: 'Priya Nair', secondary: 'Finance', meta: 'On leave' },
      { primary: 'David Okafor', secondary: 'People', meta: 'Present · 09:12' },
    ],
  },
  leave: {
    title: 'Leave',
    subtitle: 'Leave requests and approval status',
    rows: [
      { primary: 'Hannah Brooks', secondary: 'Annual leave · Dec 18 to Dec 20', meta: 'Pending' },
      { primary: 'Priya Nair', secondary: 'Annual leave · Dec 11 to Dec 12', meta: 'Approved' },
      { primary: 'Liam Patel', secondary: 'Sick leave · Dec 09', meta: 'Approved' },
    ],
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Important workspace updates',
    rows: [
      { primary: 'Leave request submitted', secondary: 'Hannah Brooks · Operations', meta: '09:18' },
      { primary: 'Attendance status updated', secondary: 'Marcus Chen · Engineering', meta: '09:05' },
      { primary: 'Department record updated', secondary: 'People · HR view', meta: '08:40' },
    ],
  },
  audit: {
    title: 'Audit Logs',
    subtitle: 'Retained record of recorded activity',
    rows: [
      { primary: 'Leave status updated', secondary: 'Actor: HR · Target: Priya Nair', meta: '08:45' },
      { primary: 'Department record updated', secondary: 'Actor: Admin · Target: People', meta: '08:40' },
      { primary: 'Employee record viewed', secondary: 'Actor: Manager · Target: Engineering', meta: '08:22' },
    ],
  },
};

const FEATURE_EMPLOYEES = [
  { initials: 'EV', name: 'Elena Vance', dept: 'Operations', highlight: true },
  { initials: 'MC', name: 'Marcus Chen', dept: 'Engineering', highlight: false },
  { initials: 'PN', name: 'Priya Nair', dept: 'Finance', highlight: false },
];

const DEPT_FILTERS = ['All', 'Operations', 'Engineering', 'Finance'];

const STACK_ITEMS = [
  {
    icon: Bell,
    title: 'Leave request submitted by Hannah Brooks',
    meta: 'Operations · Pending review',
    time: '09:18',
  },
  {
    icon: History,
    title: 'Department record updated by HR',
    meta: 'Audit Logs · People department',
    time: '08:40',
  },
  {
    icon: CalendarCheck,
    title: 'Attendance status recorded for Marcus Chen',
    meta: 'Engineering · Present',
    time: '09:05',
  },
];

const CIRCUIT_INFO = {
  people: {
    text: 'People & Departments: Employee records and department organization anchor attendance and leave workflows.',
    tag: 'Connected to Attendance & Leave',
  },
  attendance: {
    text: 'Attendance: Daily attendance status updates from employee records and feeds notifications and audit logs.',
    tag: 'Connected to People & Activity',
  },
  leave: {
    text: 'Leave: Employee leave requests follow department review chains and record every decision in the activity trail.',
    tag: 'Connected to People & Activity',
  },
  activity: {
    text: 'Notifications & Logs: Attendance changes and leave decisions trigger team notifications and append to audit logs.',
    tag: 'Connected to Attendance & Leave',
  },
};

const ROLE_DETAILS = {
  Admin: {
    icon: ShieldCheck,
    desc: 'Provides a role-aware dashboard and workspace view across departments, employee records, attendance, leave, notifications, and audit logs.',
  },
  HR: {
    icon: Users,
    desc: 'Provides a role-aware workspace view for managing employee records, department organization, attendance status, and leave workflows.',
  },
  Manager: {
    icon: UserCog,
    desc: 'Provides a role-aware workspace view focused on team attendance visibility, leave request review, and notifications.',
  },
  Employee: {
    icon: User,
    desc: 'Provides a role-aware workspace view for individual attendance records, leave requests, and personal notifications.',
  },
};

const CALENDAR_MONTHS = ['Oct', 'Oct', 'Oct', 'Oct', 'Nov', 'Nov', 'Nov', 'Nov', 'Dec', 'Dec', 'Dec', 'Dec'];
const CALENDAR_LEAVE_SLOTS = new Set([7, 19, 32, 44, 51]);

function TextRepel({ text }) {
  const containerRef = useRef(null);
  const letterRefs = useRef([]);
  const [reducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  if (reducedMotion) {
    return <span>{text}</span>;
  }

  const chars = Array.from(text);

  function handleMouseMove(e) {
    const radius = 100;
    const strength = 18;
    letterRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius && dist > 0) {
        const force = (1 - dist / radius) * strength;
        const tx = (dx / dist) * force;
        const ty = (dy / dist) * force;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      } else {
        el.style.transform = 'translate3d(0px, 0px, 0)';
      }
    });
  }

  function handleMouseLeave() {
    letterRefs.current.forEach((el) => {
      if (el) el.style.transform = 'translate3d(0px, 0px, 0)';
    });
  }

  return (
    <span
      ref={containerRef}
      aria-label={text}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {chars.map((ch, idx) =>
        ch === ' ' ? (
          <span key={idx} aria-hidden="true" className="inline-block">
            {'\u00A0'}
          </span>
        ) : (
          <span
            key={idx}
            ref={(el) => {
              letterRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className="inline-block transition-transform duration-150 ease-out will-change-transform"
          >
            {ch}
          </span>
        )
      )}
    </span>
  );
}

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const authPath = isAuthenticated ? '/dashboard' : '/login';
  const authLabel = isAuthenticated ? 'Open workspace' : 'Sign in';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroRole, setHeroRole] = useState('HR');
  const [previewTab, setPreviewTab] = useState('dashboard');
  const [deptFilter, setDeptFilter] = useState('All');
  const [calendarReadout, setCalendarReadout] = useState('Dec 12 · Present');
  const [stackIdx, setStackIdx] = useState(0);
  const [isSplit, setIsSplit] = useState(true);
  const [circuitNode, setCircuitNode] = useState('people');
  const [activeRoleTab, setActiveRoleTab] = useState('Admin');
  const [detailTab, setDetailTab] = useState('leave');

  const mobileToggleRef = useRef(null);
  const splitCardRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window) || !splitCardRef.current) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsSplit(true);
          }
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(splitCardRef.current);
    return () => observer.disconnect();
  }, []);

  const filteredEmployees = useMemo(() => {
    if (deptFilter === 'All') return FEATURE_EMPLOYEES;
    return FEATURE_EMPLOYEES.filter((emp) => emp.dept === deptFilter);
  }, [deptFilter]);

  const calendarColumns = useMemo(() => {
    return Array.from({ length: 12 }, (_, col) =>
      Array.from({ length: 5 }, (_, row) => {
        const idx = col * 5 + row;
        const isLeave = CALENDAR_LEAVE_SLOTS.has(idx);
        const dayNum = ((col * 5 + row) % 28) + 1;
        const paddedDay = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
        const label = `${CALENDAR_MONTHS[col]} ${paddedDay} · ${isLeave ? 'On leave' : 'Present'}`;
        return { idx, isLeave, label };
      })
    );
  }, []);

  const currentStack = STACK_ITEMS[stackIdx];
  const StackIcon = currentStack.icon;
  const activeRoleData = ROLE_DETAILS[activeRoleTab];
  const RoleDetailIcon = activeRoleData.icon;
  const activeCircuitInfo = CIRCUIT_INFO[circuitNode];
  const activeModuleData = MODULE_PREVIEW_DATA[previewTab];

  return (
    <div className="lenvora-editorial min-h-screen flex flex-col bg-[#F7F8F5] text-[#202622] antialiased selection:bg-[#EDF3EE] selection:text-[#202622]">
      {/* 1. Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E1E6E1]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-6">
          <a
            href="#"
            className="inline-flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            aria-label="Lenvora home"
          >
            <img
              src={lenvoraLogo}
              alt="Lenvora Workforce Management"
              className="h-9 w-auto object-contain"
            />
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
            <a
              href="#product-preview"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150"
            >
              Product
            </a>
            <a
              href="#features"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150"
            >
              How it works
            </a>
            <a
              href="#roles"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150"
            >
              Roles
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to={authPath}
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[8px] bg-[#4F7560] text-white border border-[#4F7560] hover:opacity-90 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-[opacity,transform] duration-150 ease-out"
            >
              <span className="text-[15px] leading-[20px] font-medium">{authLabel}</span>
            </Link>

            <button
              ref={mobileToggleRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-white text-[#202622] border border-[#E1E6E1] hover:bg-[#F1F3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150"
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden border-t border-[#E1E6E1] bg-white">
            <nav
              aria-label="Mobile navigation"
              className="max-w-[1240px] mx-auto px-4 py-4 flex flex-col gap-1"
            >
              <a
                href="#product-preview"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] leading-[20px] font-medium text-[#202622] hover:bg-[#F1F3EE] px-2 min-h-[44px] flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              >
                Product
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] leading-[20px] font-medium text-[#202622] hover:bg-[#F1F3EE] px-2 min-h-[44px] flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] leading-[20px] font-medium text-[#202622] hover:bg-[#F1F3EE] px-2 min-h-[44px] flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              >
                How it works
              </a>
              <a
                href="#roles"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] leading-[20px] font-medium text-[#202622] hover:bg-[#F1F3EE] px-2 min-h-[44px] flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              >
                Roles
              </a>
              <div className="pt-2 mt-1 border-t border-[#E1E6E1]">
                <Link
                  to={authPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[8px] bg-[#4F7560] text-white border border-[#4F7560] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
                >
                  <span className="text-[15px] leading-[20px] font-medium">{authLabel}</span>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 2. Hero */}
        <section className="py-12 md:py-16 lg:py-[80px]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left column: copy and CTAs */}
              <div className="lg:col-span-5 flex flex-col gap-6 items-start">
                <div className="flex flex-col gap-4">
                  <h1 className="text-[32px] leading-[38px] tracking-[-0.02em] md:text-[48px] md:leading-[54px] md:tracking-[-0.025em] font-semibold text-[#202622] text-balance">
                    People, attendance and leave.{' '}
                    <span className="relative inline-block">
                      <TextRepel text="One workspace." />
                      <svg
                        className="absolute left-0 -bottom-1.5 w-full h-2 text-[#4F7560] pointer-events-none"
                        viewBox="0 0 220 8"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2 5.5C58 2 142 2 218 5.5"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>
                  <p className="text-[18px] leading-[28px] font-normal text-[#56615A] max-w-prose text-pretty">
                    Lenvora helps teams manage employee records, departments, attendance, leave requests and day-to-day workforce activity from one organized place.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to={authPath}
                    className="inline-flex items-center justify-center min-h-12 px-6 py-2.5 rounded-[8px] bg-[#4F7560] text-white border border-[#4F7560] hover:opacity-90 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F5] transition-[opacity,transform] duration-150 ease-out"
                  >
                    <span className="text-[15px] leading-[20px] font-medium">{authLabel}</span>
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex items-center justify-center min-h-12 px-6 py-2.5 rounded-[8px] bg-white text-[#202622] border border-[#E1E6E1] hover:bg-[#F1F3EE] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F5] transition-[background-color,transform] duration-150 ease-out"
                  >
                    <span className="text-[15px] leading-[20px] font-medium">Explore features</span>
                  </a>
                </div>
              </div>

              {/* Right column: layered desktop Lenvora product interface preview */}
              <div id="product-preview" className="lg:col-span-7 scroll-mt-24">
                <div className="p-2 bg-[#F1F3EE] border border-[#E1E6E1] rounded-[14px]">
                  <div className="bg-white border border-[#E1E6E1] rounded-[12px] overflow-hidden shadow-[0_12px_32px_-8px_rgba(32,38,34,0.08)]">
                    {/* App window top bar */}
                    <div className="bg-[#F1F3EE] border-b border-[#E1E6E1] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <img
                          src={lenvoraLogo}
                          alt="Lenvora"
                          className="h-5 w-auto object-contain"
                        />
                        <span aria-hidden="true" className="text-[#78827B]">
                          /
                        </span>
                        <span className="text-[13px] leading-[18px] font-medium text-[#56615A]">
                          {heroRole} view
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-ed-mono text-[12px] leading-[16px] tracking-[0.01em] text-[#56615A] bg-white border border-[#E1E6E1] rounded-[6px] px-2 py-0.5">
                          Illustrative workspace
                        </span>
                      </div>
                    </div>

                    {/* App shell: narrow sidebar + central workspace */}
                    <div className="grid grid-cols-1 sm:grid-cols-12">
                      {/* Narrow Sidebar */}
                      <aside
                        aria-label="Workspace navigation preview"
                        className="sm:col-span-4 md:col-span-3 bg-[#F7F8F5] border-b sm:border-b-0 sm:border-r border-[#E1E6E1] p-2 flex flex-col justify-between gap-4"
                      >
                        <ul
                          className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible"
                          role="tablist"
                          aria-label="Workspace modules"
                        >
                          {PREVIEW_TABS.map(({ key, label, icon: Icon }) => {
                            const isActive = previewTab === key;
                            return (
                              <li key={key}>
                                <button
                                  type="button"
                                  role="tab"
                                  aria-selected={isActive}
                                  onClick={() => setPreviewTab(key)}
                                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-[6px] text-[13px] leading-[18px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                                    isActive
                                      ? 'bg-[#EDF3EE] text-[#4F7560]'
                                      : 'text-[#56615A] hover:bg-[#F1F3EE]'
                                  }`}
                                >
                                  <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                                  <span>{label}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="hidden sm:flex flex-col gap-1 pt-2 border-t border-[#E1E6E1] px-1.5">
                          <span className="font-ed-mono text-[12px] leading-[16px] tracking-[0.01em] text-[#56615A]">
                            Role
                          </span>
                          <span className="text-[13px] leading-[18px] font-medium text-[#202622]">
                            {heroRole}
                          </span>
                        </div>
                      </aside>

                      {/* Central Workspace */}
                      <div className="sm:col-span-8 md:col-span-9 p-4 flex flex-col gap-4 bg-white">
                        {previewTab === 'dashboard' ? (
                          <div className="flex flex-col gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E1E6E1]">
                              <div>
                                <p className="text-[16px] leading-[24px] tracking-[-0.005em] font-semibold text-[#202622]">
                                  Operations overview
                                </p>
                                <p className="text-[14px] leading-[22px] text-[#56615A]">
                                  Attendance status and open leave requests
                                </p>
                              </div>
                              <div
                                className="flex items-center gap-1 bg-[#F7F8F5] border border-[#E1E6E1] rounded-[6px] p-0.5"
                                role="group"
                                aria-label="Preview role switcher"
                              >
                                {HERO_ROLES.map((role) => {
                                  const active = heroRole === role;
                                  return (
                                    <button
                                      key={role}
                                      type="button"
                                      onClick={() => setHeroRole(role)}
                                      className={`px-2 py-1 rounded-[6px] text-[13px] leading-[18px] font-medium transition-colors duration-150 ${
                                        active
                                          ? 'bg-[#EDF3EE] text-[#4F7560]'
                                          : 'text-[#56615A] hover:text-[#202622]'
                                      }`}
                                    >
                                      {role}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Table: Attendance status */}
                            <div className="border border-[#E1E6E1] rounded-[8px] overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead className="bg-[#F1F3EE] border-b border-[#E1E6E1]">
                                  <tr>
                                    <th
                                      scope="col"
                                      className="px-3 py-2 text-[13px] leading-[18px] font-medium text-[#56615A]"
                                    >
                                      Employee
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-3 py-2 text-[13px] leading-[18px] font-medium text-[#56615A]"
                                    >
                                      Department
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-3 py-2 text-[13px] leading-[18px] font-medium text-[#56615A]"
                                    >
                                      Attendance
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-3 py-2 text-[13px] leading-[18px] font-medium text-[#56615A] text-right"
                                    >
                                      Recorded
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E1E6E1]">
                                  <tr>
                                    <td className="px-3 py-2.5">
                                      <div className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                                          EV
                                        </span>
                                        <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                          Elena Vance
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 text-[14px] leading-[22px] text-[#56615A]">
                                      Operations
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                                        Present
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                                      08:54
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className="px-3 py-2.5">
                                      <div className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                                          MC
                                        </span>
                                        <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                          Marcus Chen
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 text-[14px] leading-[22px] text-[#56615A]">
                                      Engineering
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                                        Present
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                                      09:05
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className="px-3 py-2.5">
                                      <div className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                                          PN
                                        </span>
                                        <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                          Priya Nair
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 text-[14px] leading-[22px] text-[#56615A]">
                                      Finance
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A] text-[13px] leading-[18px] font-medium">
                                        On leave
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                                      Approved
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className="px-3 py-2.5">
                                      <div className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                                          DO
                                        </span>
                                        <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                          David Okafor
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 text-[14px] leading-[22px] text-[#56615A]">
                                      People
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                                        Present
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                                      09:12
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>

                            {/* Recent activity & leave strip */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[8px] p-3 flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[13px] leading-[18px] font-medium text-[#56615A]">
                                    Leave request
                                  </span>
                                  <span className="font-ed-mono text-[12px] text-[#56615A]">
                                    Dec 18 to 20
                                  </span>
                                </div>
                                <p className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                  Hannah Brooks
                                </p>
                                <div className="flex items-center justify-between pt-1 border-t border-[#E1E6E1]">
                                  <span className="font-ed-mono text-[12px] text-[#56615A]">
                                    Pending review
                                  </span>
                                  <span className="text-[13px] leading-[18px] font-medium text-[#4F7560]">
                                    Open
                                  </span>
                                </div>
                              </div>
                              <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[8px] p-3 flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[13px] leading-[18px] font-medium text-[#56615A]">
                                    Audit log
                                  </span>
                                  <span className="font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                                    08:40
                                  </span>
                                </div>
                                <p className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                  Department record updated
                                </p>
                                <div className="flex items-center justify-between pt-1 border-t border-[#E1E6E1]">
                                  <span className="font-ed-mono text-[12px] text-[#56615A]">
                                    HR role
                                  </span>
                                  <span className="text-[13px] leading-[18px] font-medium text-[#56615A]">
                                    Recorded
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E1E6E1]">
                              <div>
                                <p className="text-[16px] leading-[24px] tracking-[-0.005em] font-semibold text-[#202622]">
                                  {activeModuleData?.title}
                                </p>
                                <p className="text-[14px] leading-[22px] text-[#56615A]">
                                  {activeModuleData?.subtitle}
                                </p>
                              </div>
                              <span className="font-ed-mono text-[12px] text-[#56615A]">
                                Illustrative view
                              </span>
                            </div>
                            <div className="border border-[#E1E6E1] rounded-[8px] divide-y divide-[#E1E6E1]">
                              {activeModuleData?.rows.map((row) => (
                                <div
                                  key={row.primary + row.secondary}
                                  className="px-3 py-2.5 flex items-center justify-between gap-3"
                                >
                                  <div className="flex flex-col">
                                    <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                                      {row.primary}
                                    </span>
                                    <span className="text-[14px] leading-[22px] text-[#56615A]">
                                      {row.secondary}
                                    </span>
                                  </div>
                                  <span className="font-ed-mono text-[12px] text-[#56615A] whitespace-nowrap">
                                    {row.meta}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Product scope */}
        <section aria-label="Product scope" className="border-y border-[#E1E6E1] bg-[#F1F3EE]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-[13px] leading-[18px] font-medium text-[#56615A]">
                Workspace modules
              </span>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] leading-[20px] font-medium text-[#202622]">
                <li>Employee records</li>
                <li aria-hidden="true" className="text-[#78827B]">
                  ·
                </li>
                <li>Departments</li>
                <li aria-hidden="true" className="text-[#78827B]">
                  ·
                </li>
                <li>Attendance</li>
                <li aria-hidden="true" className="text-[#78827B]">
                  ·
                </li>
                <li>Leave</li>
                <li aria-hidden="true" className="text-[#78827B]">
                  ·
                </li>
                <li>Notifications</li>
                <li aria-hidden="true" className="text-[#78827B]">
                  ·
                </li>
                <li>Audit logs</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Features: Interactive Editorial Modules */}
        <section id="features" className="py-16 lg:py-[80px] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-[28px] leading-[34px] tracking-[-0.015em] md:text-[36px] md:leading-[42px] md:tracking-[-0.02em] font-semibold text-[#202622] text-balance">
                The everyday work of managing a team,{' '}
                <span className="relative inline-block px-1">
                  <span>brought together.</span>
                  <svg
                    className="absolute -inset-x-1 -inset-y-0.5 w-[calc(100%+8px)] h-[calc(100%+4px)] text-[#4F7560] pointer-events-none"
                    viewBox="0 0 240 44"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 24C8 10 64 4 126 5C190 6 232 13 232 24C232 35 184 40 120 39C54 38 10 33 10 22"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Panel 1 (7 cols): Employee records + Department management interactive filter */}
              <article className="md:col-span-7 bg-white border border-[#E1E6E1] rounded-[10px] p-6 lg:p-8 flex flex-col justify-between gap-6 hover:border-[#4F7560]/40 transition-colors duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <BadgeCheck size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                        Employee records
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[22px] text-[#56615A]">
                      Keep employee information organized and accessible to the appropriate roles.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Network size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                        Department management
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[22px] text-[#56615A]">
                      Organize people by department in one place.
                    </p>
                  </div>
                </div>

                {/* Interactive department filter + employee list */}
                <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[8px] overflow-hidden">
                  <div className="px-3 py-2 bg-[#F1F3EE] border-b border-[#E1E6E1] flex flex-wrap items-center justify-between gap-2">
                    <div
                      className="flex flex-wrap items-center gap-1"
                      role="group"
                      aria-label="Filter employees by department"
                    >
                      {DEPT_FILTERS.map((dept) => {
                        const active = deptFilter === dept;
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => setDeptFilter(dept)}
                            className={`px-2.5 py-1 rounded-[6px] text-[13px] leading-[18px] font-medium transition-colors duration-150 ${
                              active
                                ? 'bg-[#EDF3EE] text-[#4F7560]'
                                : 'text-[#56615A] hover:text-[#202622]'
                            }`}
                          >
                            {dept}
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-ed-mono text-[12px] text-[#56615A]">Illustrative</span>
                  </div>
                  <div className="divide-y divide-[#E1E6E1] bg-white">
                    {filteredEmployees.map((emp) => (
                      <div
                        key={emp.name}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-[6px] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0 ${
                              emp.highlight
                                ? 'bg-[#EDF3EE] text-[#4F7560]'
                                : 'bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A]'
                            }`}
                          >
                            {emp.initials}
                          </span>
                          <div>
                            <p className="text-[14px] leading-[20px] font-medium text-[#202622]">
                              {emp.name}
                            </p>
                            <p className="text-[14px] leading-[22px] text-[#56615A]">{emp.dept}</p>
                          </div>
                        </div>
                        <span className="font-ed-mono text-[12px] text-[#4F7560] bg-[#EDF3EE] px-2 py-0.5 rounded-[6px]">
                          Active
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* Panel 2 (5 cols): Attendance visibility (GitHub Calendar pattern) */}
              <article className="md:col-span-5 bg-white border border-[#E1E6E1] rounded-[10px] p-6 lg:p-8 flex flex-col justify-between gap-6 hover:border-[#4F7560]/40 transition-colors duration-150">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <CalendarCheck size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                    <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                      Attendance visibility
                    </h3>
                  </div>
                  <p className="text-[14px] leading-[22px] text-[#56615A]">
                    Review attendance records and status information.
                  </p>
                </div>

                <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[8px] p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ed-mono text-[12px] text-[#56615A]">Oct · Nov · Dec</span>
                    <span className="font-ed-mono text-[12px] text-[#4F7560]">{calendarReadout}</span>
                  </div>
                  <div
                    className="grid grid-cols-12 gap-1"
                    role="grid"
                    aria-label="Illustrative attendance calendar"
                  >
                    {calendarColumns.map((col, colIdx) => (
                      <div key={colIdx} className="flex flex-col gap-1">
                        {col.map((cell) => (
                          <button
                            key={cell.idx}
                            type="button"
                            aria-label={cell.label}
                            onMouseEnter={() => setCalendarReadout(cell.label)}
                            onFocus={() => setCalendarReadout(cell.label)}
                            className={`w-full h-3.5 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] ${
                              cell.isLeave
                                ? 'bg-[#EDF3EE] border border-[#E1E6E1]'
                                : 'bg-[#4F7560] hover:opacity-85'
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#E1E6E1]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 font-ed-mono text-[12px] text-[#56615A]">
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-[#4F7560] inline-block" />
                        Present
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-ed-mono text-[12px] text-[#56615A]">
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-[#EDF3EE] border border-[#E1E6E1] inline-block" />
                        Leave
                      </span>
                    </div>
                    <span className="font-ed-mono text-[12px] text-[#56615A]">Illustrative</span>
                  </div>
                </div>
              </article>

              {/* Panel 3 (5 cols): Leave management (Status Card pattern) */}
              <article className="md:col-span-5 bg-white border border-[#E1E6E1] rounded-[10px] p-6 lg:p-8 flex flex-col justify-between gap-6 hover:border-[#4F7560]/40 transition-colors duration-150">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Calendar size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                    <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                      Leave management
                    </h3>
                  </div>
                  <p className="text-[14px] leading-[22px] text-[#56615A]">
                    Keep leave requests and their status in a shared workflow.
                  </p>
                </div>

                {/* Status Card */}
                <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[8px] p-3.5 flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E1E6E1]">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-[6px] bg-white border border-[#E1E6E1] text-[#56615A] font-ed-mono text-[12px] inline-flex items-center justify-center">
                        HB
                      </span>
                      <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                        Hannah Brooks
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-[6px] bg-white border border-[#E1E6E1] text-[13px] leading-[18px] font-medium text-[#202622]">
                      Pending
                    </span>
                  </div>
                  <div className="grid grid-cols-3 items-center gap-2">
                    <div>
                      <span className="font-ed-mono text-[12px] text-[#56615A] block">From</span>
                      <span className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622] tabular-nums">
                        Dec 18
                      </span>
                    </div>
                    <div className="flex items-center justify-center text-[#56615A]" aria-hidden="true">
                      <ArrowRight size={18} strokeWidth={1.75} />
                    </div>
                    <div className="text-right">
                      <span className="font-ed-mono text-[12px] text-[#56615A] block">To</span>
                      <span className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622] tabular-nums">
                        Dec 20
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E1E6E1]">
                    <span className="text-[14px] leading-[22px] text-[#56615A]">Annual leave</span>
                    <span className="font-ed-mono text-[12px] text-[#56615A]">Operations</span>
                  </div>
                </div>
              </article>

              {/* Panel 4 (7 cols): Role-aware dashboards & Notifications / Audit logs (Layered Stack) */}
              <article className="md:col-span-7 bg-[#EDF3EE] border border-[#E1E6E1] rounded-[10px] p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                        Role-aware dashboards
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[22px] text-[#56615A]">
                      Present relevant areas for Admin, HR, Manager, and Employee users.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Bell size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                        Notifications &amp; audit logs
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[22px] text-[#56615A]">
                      Follow important updates and retain a record of recorded activity.
                    </p>
                  </div>
                </div>

                {/* Interactive Layered Activity Stack */}
                <div className="flex flex-col gap-2">
                  <div className="bg-white border border-[#E1E6E1] rounded-[8px] p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StackIcon size={18} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <div>
                        <p className="text-[14px] leading-[20px] font-medium text-[#202622]">
                          {currentStack.title}
                        </p>
                        <p className="font-ed-mono text-[12px] text-[#56615A]">
                          {currentStack.meta}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                        {currentStack.time}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStackIdx((prev) => (prev + 1) % STACK_ITEMS.length)}
                        className="px-2.5 py-1 rounded-[6px] bg-[#F7F8F5] border border-[#E1E6E1] hover:bg-[#F1F3EE] text-[13px] leading-[18px] font-medium text-[#202622] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                  <div
                    className="mx-2 h-2 bg-white/80 border-x border-b border-[#E1E6E1] rounded-b-[6px]"
                    aria-hidden="true"
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 5. How it works (with Scroll Split Card & Circuit Board) */}
        <section
          id="how-it-works"
          className="py-16 lg:py-[80px] border-t border-[#E1E6E1] bg-white scroll-mt-20"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <h2 className="text-[28px] leading-[34px] tracking-[-0.015em] md:text-[36px] md:leading-[42px] md:tracking-[-0.02em] font-semibold text-[#202622] text-balance">
                  A clear flow for everyday workforce operations.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSplit((prev) => !prev)}
                className="self-start md:self-auto px-3 py-1.5 rounded-[6px] bg-[#F7F8F5] border border-[#E1E6E1] hover:bg-[#F1F3EE] font-ed-mono text-[12px] text-[#56615A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              >
                {isSplit ? 'Split view' : 'Merged view'}
              </button>
            </div>

            {/* Scroll Split Card (3 panels) */}
            <div
              ref={splitCardRef}
              className={`grid grid-cols-1 md:grid-cols-3 mb-12 transition-[gap] duration-200 ${
                isSplit ? 'gap-4' : 'gap-0'
              }`}
            >
              <div
                className={`bg-[#F7F8F5] border border-[#E1E6E1] p-6 flex flex-col justify-between gap-6 transition-transform duration-200 ${
                  isSplit ? 'rounded-[10px]' : 'rounded-none md:first:rounded-l-[10px]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <BadgeCheck size={22} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                  <span className="font-ed-mono text-[12px] text-[#56615A]">01</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                    Employee &amp; department records
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#56615A]">
                    Keep employee profiles and department structure organized for the right roles.
                  </p>
                </div>
              </div>

              <div
                className={`bg-[#EDF3EE] border border-[#E1E6E1] p-6 flex flex-col justify-between gap-6 transition-transform duration-200 ${
                  isSplit ? 'rounded-[10px]' : 'rounded-none'
                }`}
              >
                <div className="flex items-center justify-between">
                  <CalendarCheck size={22} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                  <span className="font-ed-mono text-[12px] text-[#4F7560]">02</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                    Attendance &amp; leave status
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#56615A]">
                    Review daily attendance status and leave requests in one shared workflow.
                  </p>
                </div>
              </div>

              <div
                className={`bg-[#4F7560] border border-[#4F7560] p-6 flex flex-col justify-between gap-6 transition-transform duration-200 ${
                  isSplit ? 'rounded-[10px]' : 'rounded-none md:last:rounded-r-[10px]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <History size={22} strokeWidth={1.75} className="text-white" aria-hidden="true" />
                  <span className="font-ed-mono text-[12px] text-white">03</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-white">
                    Notifications &amp; audit logs
                  </h3>
                  <p className="text-[14px] leading-[22px] text-white opacity-90">
                    Follow important workspace updates and retain a clear record of activity.
                  </p>
                </div>
              </div>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-4 border-t border-[#E1E6E1] divide-y md:divide-y-0 md:divide-x divide-[#E1E6E1]">
              <li className="py-6 md:pr-6 flex flex-col gap-2">
                <span className="font-ed-mono text-[12px] text-[#4F7560]">Step 1</span>
                <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                  Organize people
                </h3>
                <p className="text-[16px] leading-[26px] text-[#56615A]">
                  Maintain employee and department records.
                </p>
              </li>
              <li className="py-6 md:px-6 flex flex-col gap-2">
                <span className="font-ed-mono text-[12px] text-[#4F7560]">Step 2</span>
                <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                  Record attendance
                </h3>
                <p className="text-[16px] leading-[26px] text-[#56615A]">
                  Keep attendance information in one place.
                </p>
              </li>
              <li className="py-6 md:px-6 flex flex-col gap-2">
                <span className="font-ed-mono text-[12px] text-[#4F7560]">Step 3</span>
                <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                  Manage leave
                </h3>
                <p className="text-[16px] leading-[26px] text-[#56615A]">
                  Review leave requests and their status.
                </p>
              </li>
              <li className="py-6 md:pl-6 flex flex-col gap-2">
                <span className="font-ed-mono text-[12px] text-[#4F7560]">Step 4</span>
                <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                  Stay informed
                </h3>
                <p className="text-[16px] leading-[26px] text-[#56615A]">
                  Follow notifications and audit activity.
                </p>
              </li>
            </ol>

            {/* Circuit Board: how Lenvora modules connect */}
            <div className="mt-10 bg-[#F7F8F5] circuit-dot-grid border border-[#E1E6E1] rounded-[12px] p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Share2 size={18} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                  <span className="text-[15px] leading-[20px] font-medium text-[#202622]">
                    Connected workspace flow
                  </span>
                </div>
                <span className="font-ed-mono text-[12px] text-[#56615A]">Select a module node</span>
              </div>

              {/* Desktop / Tablet Circuit SVG + Nodes */}
              <div className="relative w-full overflow-x-auto">
                <div className="min-w-[640px] relative h-[220px] mx-auto max-w-[920px]">
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    viewBox="0 0 920 220"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 210 108 H 285 V 56 H 360"
                      stroke="#E1E6E1"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 210 108 H 285 V 164 H 360"
                      stroke="#E1E6E1"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 560 56 H 635 V 108 H 710"
                      stroke="#E1E6E1"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 560 164 H 635 V 108 H 710"
                      stroke="#E1E6E1"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <path
                      className="circuit-trace-pulse"
                      style={{
                        opacity: circuitNode === 'people' || circuitNode === 'attendance' ? 1 : 0.2,
                      }}
                      d="M 210 108 H 285 V 56 H 360"
                      stroke="#4F7560"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      className="circuit-trace-pulse"
                      style={{
                        opacity: circuitNode === 'people' || circuitNode === 'leave' ? 1 : 0.2,
                      }}
                      d="M 210 108 H 285 V 164 H 360"
                      stroke="#4F7560"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      className="circuit-trace-pulse"
                      style={{
                        opacity: circuitNode === 'attendance' || circuitNode === 'activity' ? 1 : 0.2,
                      }}
                      d="M 560 56 H 635 V 108 H 710"
                      stroke="#4F7560"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      className="circuit-trace-pulse"
                      style={{
                        opacity: circuitNode === 'leave' || circuitNode === 'activity' ? 1 : 0.2,
                      }}
                      d="M 560 164 H 635 V 108 H 710"
                      stroke="#4F7560"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Node 1: People & Depts */}
                  <button
                    type="button"
                    aria-pressed={circuitNode === 'people'}
                    onClick={() => setCircuitNode('people')}
                    className={`absolute left-0 top-20 w-[210px] min-h-[56px] px-3.5 py-2.5 rounded-[8px] bg-white border text-left flex items-center gap-2.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                      circuitNode === 'people'
                        ? 'border-[#4F7560]'
                        : 'border-[#E1E6E1] hover:border-[#4F7560]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-[6px] text-[#4F7560] inline-flex items-center justify-center shrink-0 ${
                        circuitNode === 'people' ? 'bg-[#EDF3EE]' : 'bg-[#F1F3EE]'
                      }`}
                    >
                      <BadgeCheck size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                        People &amp; Depts
                      </span>
                      <span className="font-ed-mono text-[12px] text-[#56615A]">Records</span>
                    </span>
                  </button>

                  {/* Node 2: Attendance */}
                  <button
                    type="button"
                    aria-pressed={circuitNode === 'attendance'}
                    onClick={() => setCircuitNode('attendance')}
                    className={`absolute left-[360px] top-7 w-[200px] min-h-[56px] px-3.5 py-2.5 rounded-[8px] bg-white border text-left flex items-center gap-2.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                      circuitNode === 'attendance'
                        ? 'border-[#4F7560]'
                        : 'border-[#E1E6E1] hover:border-[#4F7560]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-[6px] text-[#4F7560] inline-flex items-center justify-center shrink-0 ${
                        circuitNode === 'attendance' ? 'bg-[#EDF3EE]' : 'bg-[#F1F3EE]'
                      }`}
                    >
                      <CalendarCheck size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                        Attendance
                      </span>
                      <span className="font-ed-mono text-[12px] text-[#56615A]">Daily status</span>
                    </span>
                  </button>

                  {/* Node 3: Leave */}
                  <button
                    type="button"
                    aria-pressed={circuitNode === 'leave'}
                    onClick={() => setCircuitNode('leave')}
                    className={`absolute left-[360px] top-[136px] w-[200px] min-h-[56px] px-3.5 py-2.5 rounded-[8px] bg-white border text-left flex items-center gap-2.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                      circuitNode === 'leave'
                        ? 'border-[#4F7560]'
                        : 'border-[#E1E6E1] hover:border-[#4F7560]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-[6px] text-[#4F7560] inline-flex items-center justify-center shrink-0 ${
                        circuitNode === 'leave' ? 'bg-[#EDF3EE]' : 'bg-[#F1F3EE]'
                      }`}
                    >
                      <Calendar size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                        Leave
                      </span>
                      <span className="font-ed-mono text-[12px] text-[#56615A]">Requests</span>
                    </span>
                  </button>

                  {/* Node 4: Notifications & Logs */}
                  <button
                    type="button"
                    aria-pressed={circuitNode === 'activity'}
                    onClick={() => setCircuitNode('activity')}
                    className={`absolute right-0 top-20 w-[210px] min-h-[56px] px-3.5 py-2.5 rounded-[8px] bg-white border text-left flex items-center gap-2.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                      circuitNode === 'activity'
                        ? 'border-[#4F7560]'
                        : 'border-[#E1E6E1] hover:border-[#4F7560]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-[6px] text-[#4F7560] inline-flex items-center justify-center shrink-0 ${
                        circuitNode === 'activity' ? 'bg-[#EDF3EE]' : 'bg-[#F1F3EE]'
                      }`}
                    >
                      <History size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                        Notifications &amp; Logs
                      </span>
                      <span className="font-ed-mono text-[12px] text-[#56615A]">
                        Activity trail
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* Accessible text explanation of selected node */}
              <div className="bg-white border border-[#E1E6E1] rounded-[8px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14px] leading-[22px] text-[#202622]">{activeCircuitInfo.text}</p>
                <span className="font-ed-mono text-[12px] text-[#4F7560]">{activeCircuitInfo.tag}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Role-based access (Interactive Role Inspector) */}
        <section id="roles" className="py-16 lg:py-[80px] border-t border-[#E1E6E1] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <h2 className="text-[28px] leading-[34px] tracking-[-0.015em] md:text-[36px] md:leading-[42px] md:tracking-[-0.02em] font-semibold text-[#202622] text-balance">
                  One workspace, with views for different responsibilities.
                </h2>
                <p className="text-[16px] leading-[26px] text-[#56615A] max-w-prose">
                  Lenvora provides role-aware experiences for Admin, HR, Manager, and Employee users so each person works within the areas relevant to their role.
                </p>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E1E6E1] rounded-[10px] overflow-hidden">
                <div
                  className="grid grid-cols-4 border-b border-[#E1E6E1] bg-[#F1F3EE]"
                  role="tablist"
                  aria-label="Select a role"
                >
                  {HERO_ROLES.map((role) => {
                    const active = activeRoleTab === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveRoleTab(role)}
                        className={`py-3 px-2 text-[14px] leading-[20px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] transition-colors duration-150 ${
                          active
                            ? 'text-[#4F7560] bg-white border-b-2 border-[#4F7560]'
                            : 'text-[#56615A] hover:text-[#202622]'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <RoleDetailIcon size={20} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                      <h3 className="text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-[#202622]">
                        {activeRoleTab}
                      </h3>
                    </div>
                    <span className="font-ed-mono text-[12px] text-[#56615A]">Role-aware view</span>
                  </div>
                  <p className="text-[16px] leading-[26px] text-[#56615A]">{activeRoleData.desc}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Product detail (Interactive Leave / Attendance Switcher) */}
        <section
          aria-label="Product detail"
          className="py-16 lg:py-[80px] border-t border-[#E1E6E1] bg-white"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-xl flex flex-col gap-2">
                <h2 className="text-[24px] leading-[30px] tracking-[-0.015em] font-semibold text-[#202622]">
                  Leave and attendance in one shared workflow
                </h2>
                <p className="text-[16px] leading-[26px] text-[#56615A]">
                  Switch between Leave and Attendance views to inspect how requests, dates, and status records stay organized.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="inline-flex bg-[#F7F8F5] border border-[#E1E6E1] rounded-[6px] p-0.5"
                  role="tablist"
                  aria-label="Product detail module"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detailTab === 'leave'}
                    onClick={() => setDetailTab('leave')}
                    className={`px-3 py-1.5 rounded-[6px] text-[13px] leading-[18px] font-medium transition-colors duration-150 ${
                      detailTab === 'leave'
                        ? 'bg-[#EDF3EE] text-[#4F7560]'
                        : 'text-[#56615A] hover:text-[#202622]'
                    }`}
                  >
                    Leave
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detailTab === 'attendance'}
                    onClick={() => setDetailTab('attendance')}
                    className={`px-3 py-1.5 rounded-[6px] text-[13px] leading-[18px] font-medium transition-colors duration-150 ${
                      detailTab === 'attendance'
                        ? 'bg-[#EDF3EE] text-[#4F7560]'
                        : 'text-[#56615A] hover:text-[#202622]'
                    }`}
                  >
                    Attendance
                  </button>
                </div>
                <span className="font-ed-mono text-[12px] text-[#56615A] bg-[#F7F8F5] border border-[#E1E6E1] rounded-[6px] px-2.5 py-1.5">
                  Illustrative workspace
                </span>
              </div>
            </div>

            {detailTab === 'leave' ? (
              <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[12px] overflow-hidden shadow-[0_8px_24px_-8px_rgba(32,38,34,0.06)]">
                <div className="bg-[#F1F3EE] border-b border-[#E1E6E1] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar size={18} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                    <span className="text-[15px] leading-[20px] font-medium text-[#202622]">
                      Leave requests
                    </span>
                  </div>
                  <span className="font-ed-mono text-[12px] text-[#56615A]">Shared workflow</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-white border-b border-[#E1E6E1]">
                      <tr>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Employee
                        </th>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Department
                        </th>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Leave type
                        </th>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Dates
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A] text-right"
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-[#E1E6E1]">
                      <tr>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                              HB
                            </span>
                            <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                              Hannah Brooks
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Operations
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#202622]">
                          Annual leave
                        </td>
                        <td className="px-4 py-3.5 font-ed-mono text-[12px] text-[#56615A] whitespace-nowrap tabular-nums">
                          Dec 18 to Dec 20
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#202622] text-[13px] leading-[18px] font-medium">
                            Pending
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                              PN
                            </span>
                            <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                              Priya Nair
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Finance
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#202622]">
                          Annual leave
                        </td>
                        <td className="px-4 py-3.5 font-ed-mono text-[12px] text-[#56615A] whitespace-nowrap tabular-nums">
                          Dec 11 to Dec 12
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                            Approved
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] font-ed-mono text-[12px] inline-flex items-center justify-center shrink-0">
                              LP
                            </span>
                            <span className="text-[14px] leading-[20px] font-medium text-[#202622]">
                              Liam Patel
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Engineering
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#202622]">
                          Sick leave
                        </td>
                        <td className="px-4 py-3.5 font-ed-mono text-[12px] text-[#56615A] whitespace-nowrap tabular-nums">
                          Dec 09
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                            Approved
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#F1F3EE] border-t border-[#E1E6E1] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <History size={15} strokeWidth={1.75} className="text-[#56615A]" aria-hidden="true" />
                    <span className="text-[14px] leading-[22px] text-[#56615A]">
                      Latest recorded activity: Priya Nair leave status updated
                    </span>
                  </div>
                  <span className="font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                    08:45 · Audit Logs
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-[#F7F8F5] border border-[#E1E6E1] rounded-[12px] overflow-hidden shadow-[0_8px_24px_-8px_rgba(32,38,34,0.06)]">
                <div className="bg-[#F1F3EE] border-b border-[#E1E6E1] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarCheck size={18} strokeWidth={1.75} className="text-[#4F7560]" aria-hidden="true" />
                    <span className="text-[15px] leading-[20px] font-medium text-[#202622]">
                      Attendance records
                    </span>
                  </div>
                  <span className="font-ed-mono text-[12px] text-[#56615A]">Dec 12</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-white border-b border-[#E1E6E1]">
                      <tr>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Employee
                        </th>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Department
                        </th>
                        <th scope="col" className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A]">
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-3 text-[13px] leading-[18px] font-medium text-[#56615A] text-right"
                        >
                          Recorded
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-[#E1E6E1]">
                      <tr>
                        <td className="px-4 py-3.5 text-[14px] leading-[20px] font-medium text-[#202622]">
                          Elena Vance
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Operations
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                            Present
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                          08:54
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 text-[14px] leading-[20px] font-medium text-[#202622]">
                          Marcus Chen
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Engineering
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#EDF3EE] text-[#4F7560] text-[13px] leading-[18px] font-medium">
                            Present
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                          09:05
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 text-[14px] leading-[20px] font-medium text-[#202622]">
                          Priya Nair
                        </td>
                        <td className="px-4 py-3.5 text-[14px] leading-[22px] text-[#56615A]">
                          Finance
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#F1F3EE] border border-[#E1E6E1] text-[#56615A] text-[13px] leading-[18px] font-medium">
                            On leave
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-ed-mono text-[12px] text-[#56615A] tabular-nums">
                          Approved
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 8. FAQ */}
        <section id="faq" className="py-16 lg:py-[80px] border-t border-[#E1E6E1] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <h2 className="text-[28px] leading-[34px] tracking-[-0.015em] md:text-[36px] md:leading-[42px] md:tracking-[-0.02em] font-semibold text-[#202622]">
                  Questions
                </h2>
              </div>

              <div className="lg:col-span-8">
                <div className="border-t border-[#E1E6E1] divide-y divide-[#E1E6E1]">
                  <details className="group py-4" open>
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none min-h-[44px] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]">
                      <span className="text-[16px] leading-[24px] tracking-[-0.005em] font-semibold text-[#202622]">
                        What does Lenvora help manage?
                      </span>
                      <ChevronDown
                        size={20}
                        strokeWidth={1.75}
                        className="text-[#56615A] transition-transform duration-150 group-open:rotate-180 shrink-0"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pt-2 pb-1 pr-8">
                      <p className="text-[16px] leading-[26px] text-[#56615A] max-w-prose">
                        Lenvora helps teams manage employee records, department organization, attendance tracking, leave requests, notifications, and audit logs from one workspace.
                      </p>
                    </div>
                  </details>

                  <details className="group py-4">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none min-h-[44px] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]">
                      <span className="text-[16px] leading-[24px] tracking-[-0.005em] font-semibold text-[#202622]">
                        Which roles can use Lenvora?
                      </span>
                      <ChevronDown
                        size={20}
                        strokeWidth={1.75}
                        className="text-[#56615A] transition-transform duration-150 group-open:rotate-180 shrink-0"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pt-2 pb-1 pr-8">
                      <p className="text-[16px] leading-[26px] text-[#56615A] max-w-prose">
                        Lenvora provides role-aware experiences for Admin, HR, Manager, and Employee users.
                      </p>
                    </div>
                  </details>

                  <details className="group py-4">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none min-h-[44px] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]">
                      <span className="text-[16px] leading-[24px] tracking-[-0.005em] font-semibold text-[#202622]">
                        Which workforce modules are included?
                      </span>
                      <ChevronDown
                        size={20}
                        strokeWidth={1.75}
                        className="text-[#56615A] transition-transform duration-150 group-open:rotate-180 shrink-0"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pt-2 pb-1 pr-8">
                      <p className="text-[16px] leading-[26px] text-[#56615A] max-w-prose">
                        The workspace includes Dashboard, Departments, Employees, Attendance, Leave, Notifications, and Audit Logs.
                      </p>
                    </div>
                  </details>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Closing CTA */}
        <section className="py-16 lg:py-[80px] border-t border-[#E1E6E1] bg-[#F1F3EE]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-2xl">
                <h2 className="text-[28px] leading-[34px] tracking-[-0.015em] md:text-[36px] md:leading-[42px] md:tracking-[-0.02em] font-semibold text-[#202622] text-balance">
                  Bring your workforce operations into one place.
                </h2>
                <p className="text-[18px] leading-[28px] text-[#56615A]">
                  Explore the Lenvora workspace for employee records, attendance, leave and team activity.
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  to={authPath}
                  className="inline-flex items-center justify-center min-h-12 px-6 py-2.5 rounded-[8px] bg-[#4F7560] text-white border border-[#4F7560] hover:opacity-90 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1F3EE] transition-[opacity,transform] duration-150 ease-out"
                >
                  <span className="text-[15px] leading-[20px] font-medium">{authLabel}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <footer className="bg-white border-t border-[#E1E6E1]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="inline-flex items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
              aria-label="Lenvora home"
            >
              <img
                src={lenvoraLogo}
                alt="Lenvora"
                className="h-7 w-auto object-contain"
              />
            </a>
            <span className="text-[14px] leading-[22px] text-[#56615A]">© 2026 Lenvora</span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="#product-preview"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
            >
              Product
            </a>
            <a
              href="#features"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
            >
              Features
            </a>
            <Link
              to={authPath}
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
            >
              {authLabel}
            </Link>
            <Link
              to="/privacy"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-[14px] leading-[20px] font-medium text-[#56615A] hover:text-[#202622] py-1 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789B84]"
            >
              Terms and Conditions
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
