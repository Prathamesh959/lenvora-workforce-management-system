import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Building2,
  CalendarCheck,
  Check,
  Clock,
  History,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import lenvoraLogo from "../assets/lenvora-logo.svg";
import OrbitCardStack from "../components/ui/OrbitCardStack";
import TextRepel from "../components/ui/TextRepel";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

const INITIAL_EMPLOYEES = [
  {
    id: "EMP-1001",
    name: "Hannah Sato",
    role: "Workspace Administrator",
    dept: "Operations",
    mode: "On-site",
    status: "Present",
    checkIn: "08:42 AM",
    email: "hannah.sato@lenvora.example",
    manager: "Executive Board",
  },
  {
    id: "EMP-1014",
    name: "Clara Lindqvist",
    role: "Engineering Lead",
    dept: "Engineering",
    mode: "On-site",
    status: "Present",
    checkIn: "08:54 AM",
    email: "clara.lindqvist@lenvora.example",
    manager: "Hannah Sato",
  },
  {
    id: "EMP-1022",
    name: "Devon Brooks",
    role: "Operations Manager",
    dept: "Operations",
    mode: "Remote",
    status: "Remote",
    checkIn: "09:02 AM",
    email: "devon.brooks@lenvora.example",
    manager: "Hannah Sato",
  },
  {
    id: "EMP-1028",
    name: "Priya Nair",
    role: "HR Lead",
    dept: "People & HR",
    mode: "On-site",
    status: "Present",
    checkIn: "08:49 AM",
    email: "priya.nair@lenvora.example",
    manager: "Hannah Sato",
  },
  {
    id: "EMP-1035",
    name: "Mateo Alvarez",
    role: "Design Lead",
    dept: "Product Design",
    mode: "Remote",
    status: "Remote",
    checkIn: "09:10 AM",
    email: "mateo.alvarez@lenvora.example",
    manager: "Hannah Sato",
  },
  {
    id: "EMP-1042",
    name: "Marcus Thorne",
    role: "Backend Engineer",
    dept: "Engineering",
    mode: "On-site",
    status: "On Leave",
    checkIn: "Approved Leave",
    email: "marcus.thorne@lenvora.example",
    manager: "Clara Lindqvist",
  },
  {
    id: "EMP-1051",
    name: "Nadia Okafor",
    role: "Product Designer",
    dept: "Product Design",
    mode: "On-site",
    status: "Present",
    checkIn: "09:05 AM",
    email: "nadia.okafor@lenvora.example",
    manager: "Mateo Alvarez",
  },
  {
    id: "EMP-1063",
    name: "Lucas Weber",
    role: "Finance Analyst",
    dept: "Finance",
    mode: "On-site",
    status: "Absent",
    checkIn: "Not checked in",
    email: "lucas.weber@lenvora.example",
    manager: "Hannah Sato",
  },
];

const INITIAL_DEPARTMENTS = [
  {
    name: "Engineering",
    lead: "Clara Lindqvist",
    count: 18,
    ratio: 37,
    present: 16,
    leave: 2,
  },
  {
    name: "Operations",
    lead: "Devon Brooks",
    count: 12,
    ratio: 25,
    present: 11,
    leave: 1,
  },
  {
    name: "Product Design",
    lead: "Mateo Alvarez",
    count: 8,
    ratio: 17,
    present: 8,
    leave: 0,
  },
  {
    name: "People & HR",
    lead: "Priya Nair",
    count: 6,
    ratio: 12,
    present: 6,
    leave: 0,
  },
  {
    name: "Finance",
    lead: "Hannah Sato",
    count: 4,
    ratio: 9,
    present: 3,
    leave: 0,
  },
];

const INITIAL_LEAVES = [
  {
    id: "LV-401",
    employee: "Marcus Thorne",
    dept: "Engineering",
    type: "Annual Leave",
    dates: "Dec 12 to Dec 14",
    days: 3,
    status: "Approved",
    reason: "Family travel",
  },
  {
    id: "LV-402",
    employee: "Nadia Okafor",
    dept: "Product Design",
    type: "Annual Leave",
    dates: "Dec 18 to Dec 20",
    days: 3,
    status: "Pending",
    reason: "Scheduled year-end break",
  },
  {
    id: "LV-403",
    employee: "Lucas Weber",
    dept: "Finance",
    type: "Sick Leave",
    dates: "Dec 12 to Dec 12",
    days: 1,
    status: "Pending",
    reason: "Medical appointment",
  },
  {
    id: "LV-404",
    employee: "Devon Brooks",
    dept: "Operations",
    type: "Personal Leave",
    dates: "Nov 24 to Nov 25",
    days: 2,
    status: "Declined",
    reason: "Overlapping release window",
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "N-1",
    title: "Leave request submitted",
    detail: "Nadia Okafor requested Annual Leave (Dec 18 to Dec 20).",
    time: "14 mins ago",
    unread: true,
  },
  {
    id: "N-2",
    title: "Attendance check-in reminder",
    detail: "1 team member in Finance has not checked in yet.",
    time: "42 mins ago",
    unread: true,
  },
  {
    id: "N-3",
    title: "Sick leave request pending",
    detail: "Lucas Weber submitted a 1-day Sick Leave request.",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: "N-4",
    title: "Department lead updated",
    detail: "Engineering roster synced for December cycle.",
    time: "Yesterday",
    unread: false,
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: "AUD-904",
    actor: "Nadia Okafor",
    module: "Leave",
    action: "Submitted Annual Leave request LV-402",
    timestamp: "2026-12-12 09:12",
  },
  {
    id: "AUD-903",
    actor: "Clara Lindqvist",
    module: "Attendance",
    action: "Checked in (On-site)",
    timestamp: "2026-12-12 08:54",
  },
  {
    id: "AUD-902",
    actor: "Priya Nair",
    module: "Employees",
    action: "Updated department assignment for EMP-1051",
    timestamp: "2026-12-11 16:40",
  },
  {
    id: "AUD-901",
    actor: "Hannah Sato",
    module: "Leave",
    action: "Approved Annual Leave request LV-401",
    timestamp: "2026-12-11 14:15",
  },
];

const ROLE_META = {
  Admin: {
    user: "Hannah Sato (Admin)",
    dept: "Workspace Operations",
    summaryTitle: "Organization Overview",
    summaryDesc:
      "Full visibility across all departments, attendance records, leave approvals, and system audit logs.",
    capabilities: [
      "Manage all employee and department records",
      "Review organization-wide attendance and ratios",
      "Approve or decline leave requests across teams",
      "Inspect complete chronological audit logs",
    ],
  },
  HR: {
    user: "Priya Nair (HR)",
    dept: "People & HR",
    summaryTitle: "People & Leave Administration",
    summaryDesc:
      "Maintain employee directories, monitor attendance compliance, and process incoming leave requests.",
    capabilities: [
      "Maintain employee profiles and department assignments",
      "Monitor daily attendance and absence exceptions",
      "Process employee leave requests and balances",
      "Follow HR notifications and record updates",
    ],
  },
  Manager: {
    user: "Clara Lindqvist (Manager)",
    dept: "Engineering",
    summaryTitle: "Engineering Team Workspace",
    summaryDesc:
      "Track direct team attendance status and review leave requests for Engineering members.",
    capabilities: [
      "View Engineering team attendance status",
      "Approve or decline direct report leave requests",
      "Inspect departmental headcount and ratio",
      "Receive team check-in and leave notifications",
    ],
  },
  Employee: {
    user: "Marcus Thorne (Employee)",
    dept: "Engineering",
    summaryTitle: "My Workforce Workspace",
    summaryDesc:
      "Check daily attendance status, review personal leave balances, and follow workspace notifications.",
    capabilities: [
      "Check in and review personal attendance log",
      "Submit and track personal leave request status",
      "View department directory and team leads",
      "Read personal notifications and updates",
    ],
  },
};

const ROLES = ["Admin", "HR", "Manager", "Employee"];

const MODULE_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "departments", label: "Departments", icon: Building2 },
  { id: "employees", label: "Employees", icon: Users },
  { id: "attendance", label: "Attendance", icon: Clock },
  { id: "leave", label: "Leave", icon: CalendarCheck, badgeType: "leave" },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    badgeType: "notif",
  },
  { id: "audit-logs", label: "Audit Logs", icon: History },
];

const MODULE_TITLES = {
  dashboard: "Dashboard",
  departments: "Departments",
  employees: "Employees",
  attendance: "Attendance",
  leave: "Leave",
  notifications: "Notifications",
  "audit-logs": "Audit Logs",
};

const HOW_IT_WORKS_STAGES = [
  {
    stage: "Stage 1",
    stat: "Directory",
    surface: "#FFFFFF",
    title: "Organize employee records.",
    desc: "Establish departments, roles, and employee profiles as the foundation of your workspace.",
  },
  {
    stage: "Stage 2",
    stat: "Daily Log",
    surface: "#F6F3ED",
    title: "Keep attendance information accessible.",
    desc: "Track daily attendance status across on-site and remote team members without manual spreadsheets.",
  },
  {
    stage: "Stage 3",
    stat: "Workflow",
    surface: "#EDF3EE",
    title: "Manage leave requests.",
    desc: "Submit, review, and update leave requests with clear status visibility for employees and managers.",
  },
  {
    stage: "Stage 4",
    stat: "Activity",
    surface: "#FFFFFF",
    title: "Stay informed through notifications and audit logs.",
    desc: "Receive timely updates on workspace changes and review a complete chronological log of actions.",
  },
];

function StatusBadge({ status }) {
  let classes = "bg-[#FFDAD6] text-[#93000A]";
  if (status === "Present" || status === "Approved") {
    classes = "bg-[#DCF5E6] text-[#002111]";
  } else if (status === "Remote") {
    classes = "bg-[#E4F3FF] text-[#001E2D]";
  } else if (status === "Pending" || status === "On Leave") {
    classes = "bg-[#FFDCC0] text-[#2D1600]";
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[4px] text-[12px] leading-[16px] font-medium ${classes}`}
    >
      {status}
    </span>
  );
}

function ProductVideo() {
  const videoRef = useRef(null);
  const dialogRef = useRef(null);
  const playerRef = useRef(null);
  const resumePreview = useRef(false);
  const [playing, setPlaying] = useState(false);
  const Icon = playing ? Pause : Play;

  function openPlayer() {
    const preview = videoRef.current;
    resumePreview.current = !preview.paused;
    preview.pause();
    dialogRef.current.showModal();
    const player = playerRef.current;
    player.currentTime = 0;
    player.muted = false;
    // Native controls remain available if the browser blocks playback.
    player.play().catch(() => {});
  }

  function handleClose() {
    playerRef.current.pause();
    if (resumePreview.current) {
      videoRef.current.play().catch(() => setPlaying(false));
    }
  }

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/10">
      <video
        ref={videoRef}
        className="size-full"
        aria-label="Lenvora product overview"
        src="/Lenvora-Product-Explainer.mp4"
        poster="/Lenvora-Thumbnail.png"
        autoPlay
        muted
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <track kind="captions" src="/Lenvora-Subtitles.vtt" srcLang="en" label="English" />
      </video>
      <button
        type="button"
        aria-label="Watch full Lenvora video with sound"
        aria-haspopup="dialog"
        onClick={openPlayer}
        className="absolute inset-0 cursor-pointer rounded-2xl focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#013626]"
      />
      <button
        type="button"
        aria-label={playing ? "Pause Lenvora product overview" : "Play Lenvora product overview"}
        onClick={togglePlayback}
        className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-[#013626]/85 text-white shadow-md transition-colors hover:bg-[#013626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Icon aria-hidden="true" size={18} fill="currentColor" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Lenvora product overview"
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-0 m-auto w-[min(94vw,1120px,calc((100dvh-112px)*16/9))] max-w-none overflow-visible rounded-xl bg-black p-0 shadow-2xl backdrop:bg-black/80"
      >
        <button
          type="button"
          aria-label="Close video"
          onClick={() => dialogRef.current.close()}
          className="absolute right-0 bottom-full mb-2 grid size-11 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
        >
          <X aria-hidden="true" size={22} />
        </button>
        <video
          ref={playerRef}
          className="aspect-video w-full rounded-xl"
          src="/Lenvora-Product-Explainer.mp4"
          preload="none"
          controls
          playsInline
        >
          <track kind="captions" src="/Lenvora-Subtitles.vtt" srcLang="en" label="English" />
        </video>
      </dialog>
    </div>
  );
}

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const authPath = isAuthenticated ? "/dashboard" : "/login";
  const authLabel = isAuthenticated ? "Open workspace" : "Sign in";

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive workspace state
  const [activeModule, setActiveModule] = useState("dashboard");
  const [activeRole, setActiveRole] = useState("Admin");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [attFilter, setAttFilter] = useState("All");
  const [empSearch, setEmpSearch] = useState("");
  const [empDeptFilter, setEmpDeptFilter] = useState("All");
  const [selectedEmpId, setSelectedEmpId] = useState(null);
  const [leaveFilter, setLeaveFilter] = useState("All");
  const [notifFilter, setNotifFilter] = useState("All");
  const [auditFilter, setAuditFilter] = useState("All");

  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // Storytelling state
  const [storyEmpIdx, setStoryEmpIdx] = useState(0);
  const [storyAttFilter, setStoryAttFilter] = useState("All");
  const [storyLeaveStatus, setStoryLeaveStatus] = useState("Pending");
  const [storyLogMode, setStoryLogMode] = useState("notifications");
  const [sectionRole, setSectionRole] = useState("Admin");

  const pendingLeavesCount = useMemo(
    () => leaves.filter((l) => l.status === "Pending").length,
    [leaves],
  );
  const unreadNotifsCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const visibleDashboardEmployees = useMemo(() => {
    if (activeRole === "Manager") {
      return employees.filter((e) => e.dept === "Engineering");
    }
    if (activeRole === "Employee") {
      return employees.filter((e) => e.name === "Marcus Thorne");
    }
    return employees;
  }, [activeRole, employees]);

  const filteredEmployees = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    return employees.filter((e) => {
      const matchesDept = empDeptFilter === "All" || e.dept === empDeptFilter;
      const matchesQ =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q);
      return matchesDept && matchesQ;
    });
  }, [employees, empDeptFilter, empSearch]);

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmpId) || null,
    [employees, selectedEmpId],
  );

  const filteredAttendance = useMemo(() => {
    if (attFilter === "All") return employees;
    return employees.filter((e) => e.status === attFilter);
  }, [employees, attFilter]);

  const filteredLeaves = useMemo(() => {
    if (leaveFilter === "All") return leaves;
    return leaves.filter((l) => l.status === leaveFilter);
  }, [leaves, leaveFilter]);

  const filteredNotifications = useMemo(() => {
    if (notifFilter === "Unread") return notifications.filter((n) => n.unread);
    return notifications;
  }, [notifications, notifFilter]);

  const filteredAuditLogs = useMemo(() => {
    if (auditFilter === "All") return auditLogs;
    return auditLogs.filter((a) => a.module === auditFilter);
  }, [auditLogs, auditFilter]);

  const storyAttendanceList = useMemo(() => {
    if (storyAttFilter === "All") return INITIAL_EMPLOYEES.slice(1, 6);
    return INITIAL_EMPLOYEES.filter((e) => e.status === storyAttFilter);
  }, [storyAttFilter]);

  function handleLeaveAction(id, action) {
    const req = leaves.find((l) => l.id === id);
    if (!req) return;

    setLeaves((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: action } : l)),
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${905 + prev.length}`,
        actor: ROLE_META[activeRole].user.split(" (")[0],
        module: "Leave",
        action: `${action} ${req.type} request ${req.id} for ${req.employee}`,
        timestamp: "2026-12-12 09:20",
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `N-${prev.length + 1}`,
        title: `Leave request ${action.toLowerCase()}`,
        detail: `${req.employee}'s ${req.type} (${req.dates}) was marked ${action}.`,
        time: "Just now",
        unread: true,
      },
      ...prev,
    ]);
  }

  function handleResetWorkspace() {
    setActiveModule("dashboard");
    setActiveRole("Admin");
    setSidebarOpen(true);
    setAttFilter("All");
    setEmpSearch("");
    setEmpDeptFilter("All");
    setSelectedEmpId(null);
    setLeaveFilter("All");
    setNotifFilter("All");
    setAuditFilter("All");
    setEmployees(INITIAL_EMPLOYEES);
    setLeaves(INITIAL_LEAVES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
  }

  function handleSyncRoleToWorkspace(role) {
    setActiveRole(role);
    setActiveModule("dashboard");
    const el = document.getElementById("workspace-preview");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  const roleMeta = ROLE_META[activeRole];
  const pendingLeaves = leaves.filter((l) => l.status === "Pending");
  const storyEmp = INITIAL_EMPLOYEES[storyEmpIdx + 1];
  const sectionRoleMeta = ROLE_META[sectionRole];

  return (
    <div className="lenvora-landing min-h-screen flex flex-col bg-[#FCF9F3] text-[#1C1C18] antialiased overflow-x-clip selection:bg-[#D0E4D8] selection:text-[#1C1C18]">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#FCF9F3] border-b border-[#D8D5CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] rounded-[4px]"
            aria-label="Lenvora home"
          >
            <img
              src={lenvoraLogo}
              alt="Lenvora Workforce Management"
              className="h-7 sm:h-8 md:h-9 w-auto max-w-full object-contain"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            <a
              href="#workspace-preview"
              className="text-[14px] leading-[20px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] rounded-[4px]"
            >
              Product
            </a>
            <a
              href="#features"
              className="text-[14px] leading-[20px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] rounded-[4px]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[14px] leading-[20px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] rounded-[4px]"
            >
              How it works
            </a>
            <a
              href="#about"
              className="text-[14px] leading-[20px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] rounded-[4px]"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to={authPath}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] text-[13px] leading-[18px] font-medium transition-colors duration-150 hover:bg-[#F6F3ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626]"
            >
              {authLabel}
            </Link>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] hover:bg-[#F6F3ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626]"
            >
              {mobileMenuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-nav-panel"
            className="md:hidden border-t border-[#D8D5CE] bg-[#F6F3ED] px-6 py-4"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[14px] leading-[20px] font-medium text-[#1C1C18] hover:text-[#013626]"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[14px] leading-[20px] font-medium text-[#1C1C18] hover:text-[#013626]"
              >
                How it works
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[14px] leading-[20px] font-medium text-[#1C1C18] hover:text-[#013626]"
              >
                About
              </a>
              <div className="pt-2 border-t border-[#D8D5CE]">
                <Link
                  to={authPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-[6px] bg-[#013626] text-white text-[14px] leading-[20px] font-medium"
                >
                  {authLabel}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Opening Experience: Hero */}
        <section className="pt-12 pb-10 sm:pt-16 sm:pb-12 md:pt-24 md:pb-16">
          <div className="max-w-7xl mx-auto grid items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 xl:gap-12">
            <div className="max-w-3xl flex flex-col gap-6">
              <h1 className="text-[32px] leading-[38px] tracking-[-0.8px] md:text-[56px] md:leading-[62px] md:tracking-[-1.4px] font-semibold text-[#1C1C18] text-balance">
                Your workforce.{" "}
                <TextRepel
                  text="Clearly in sync."
                  className="text-[#013626]"
                  radius={110}
                  strength={28}
                />
              </h1>
              <p className="text-[18px] leading-[28px] tracking-[-0.1px] text-[#414944] text-pretty max-w-2xl">
                Manage employees, departments, attendance and leave through one
                organized workforce management workspace.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#workspace-preview"
                  className="hidden md:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#013626] text-white text-[14px] leading-[20px] font-medium transition-colors duration-150 hover:bg-[#1E4D3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F3]"
                >
                  Explore Lenvora
                </a>
                <a
                  href="#features"
                  className="md:hidden inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#013626] text-white text-[14px] leading-[20px] font-medium transition-colors duration-150 hover:bg-[#1E4D3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F3]"
                >
                  Explore Lenvora
                </a>
                <Link
                  to={authPath}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] text-[14px] leading-[20px] font-medium transition-colors duration-150 hover:bg-[#F6F3ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F3]"
                >
                  {authLabel}
                </Link>
              </div>
            </div>
            <ProductVideo />
          </div>
        </section>

        {/* Centrepiece: Interactive Lenvora Application Workspace (desktop/tablet only) */}
        <section id="workspace-preview" className="hidden md:block pb-[96px] scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
            {/* Subtle Label & Workspace Controls Header */}
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 rounded-[4px] bg-[#013626]"
                aria-hidden="true"
              />
              <span className="text-[13px] leading-[18px] font-medium text-[#414944]">
                Explore the Lenvora workspace
              </span>
            </div>

            {/* Interactive Application Shell */}
            <div className="rounded-[16px] border border-[#D8D5CE] bg-white shadow-sm overflow-hidden">
              {/* Workspace Top Bar */}
              <div className="bg-[#F6F3ED] border-b border-[#D8D5CE] px-4 py-3 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={sidebarOpen}
                    aria-controls="workspace-sidebar"
                    aria-label="Toggle workspace sidebar"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] hover:bg-[#F0EEE7] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626]"
                  >
                    {sidebarOpen ? (
                      <PanelLeftClose size={18} aria-hidden="true" />
                    ) : (
                      <PanelLeftOpen size={18} aria-hidden="true" />
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium">
                    <span className="text-[#414944]">Lenvora</span>
                    <span className="text-[#414944]" aria-hidden="true">
                      /
                    </span>
                    <span className="text-[#1C1C18]">
                      {MODULE_TITLES[activeModule]}
                    </span>
                  </div>
                </div>

                {/* Role Preview Switcher & Reset */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Workspace role preview"
                    className="inline-flex items-center gap-1 p-1 rounded-[8px] bg-[#F0EEE7] border border-[#D8D5CE]"
                  >
                    {ROLES.map((role) => {
                      const isActive = activeRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveRole(role)}
                          className={`px-2.5 py-1 rounded-[4px] text-[12px] leading-[16px] tracking-[0.1px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] ${
                            isActive
                              ? "bg-white text-[#1C1C18] border border-[#D8D5CE]"
                              : "text-[#414944] border border-transparent hover:text-[#1C1C18]"
                          }`}
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleResetWorkspace}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] text-[12px] leading-[16px] font-medium hover:bg-[#F0EEE7] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626]"
                  >
                    <RotateCcw
                      size={14}
                      className="text-[#414944]"
                      aria-hidden="true"
                    />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Workspace Body: Sidebar + Main Content */}
              <div className="flex flex-col lg:flex-row lg:min-h-[620px]">
                {sidebarOpen && (
                  <aside
                    id="workspace-sidebar"
                    aria-label="Lenvora workspace navigation"
                    className="w-full lg:w-60 shrink-0 bg-[#F6F3ED] border-b lg:border-b-0 lg:border-r border-[#D8D5CE] p-4 flex flex-col justify-between gap-6"
                  >
                    <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
                      {MODULE_ITEMS.map(
                        ({ id, label, icon: Icon, badgeType }) => {
                          const isActive = activeModule === id;
                          const badgeCount =
                            badgeType === "leave"
                              ? pendingLeavesCount
                              : badgeType === "notif"
                                ? unreadNotifsCount
                                : 0;

                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setActiveModule(id)}
                              className={`shrink-0 flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] text-[13px] leading-[18px] font-medium text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] ${
                                isActive
                                  ? "bg-white text-[#1C1C18] border border-[#D8D5CE]"
                                  : "text-[#414944] border border-transparent hover:bg-[#F0EEE7] hover:text-[#1C1C18]"
                              }`}
                            >
                              <span className="inline-flex items-center gap-2.5">
                                <Icon
                                  size={17}
                                  strokeWidth={1.75}
                                  className={
                                    isActive ? "text-[#013626]" : "text-current"
                                  }
                                  aria-hidden="true"
                                />
                                <span>{label}</span>
                              </span>
                              {badgeCount > 0 && (
                                <span
                                  className={`px-1.5 py-0.5 rounded-[4px] text-[12px] leading-[16px] font-medium tabular-nums ${
                                    badgeType === "leave"
                                      ? "bg-[#FFDCC0] text-[#2D1600]"
                                      : "bg-[#013626] text-white"
                                  }`}
                                >
                                  {badgeCount}
                                </span>
                              )}
                            </button>
                          );
                        },
                      )}
                    </nav>

                    <div className="hidden lg:flex flex-col gap-1 pt-4 border-t border-[#D8D5CE]">
                      <span className="text-[12px] leading-[16px] font-medium text-[#414944]">
                        Previewing as
                      </span>
                      <span className="text-[14px] leading-[20px] font-medium text-[#1C1C18]">
                        {roleMeta.user}
                      </span>
                      <span className="text-[13px] leading-[18px] text-[#414944]">
                        {roleMeta.dept}
                      </span>
                    </div>
                  </aside>
                )}

                {/* Main Application Viewport */}
                <div
                  key={`${activeModule}-${activeRole}`}
                  className="flex-1 p-4 sm:p-6 bg-white panel-enter min-w-0"
                >
                  {activeModule === "dashboard" && (
                    <div className="flex flex-col gap-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            {roleMeta.summaryTitle}
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            {roleMeta.summaryDesc}
                          </p>
                        </div>
                        <span className="font-ll-mono text-[12px] leading-[16px] text-[#414944] bg-[#F6F3ED] border border-[#D8D5CE] px-2.5 py-1 rounded-[4px] self-start sm:self-auto tabular-nums">
                          Dec 12, 2026
                        </span>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                        {/* Today's Attendance Status */}
                        <div className="xl:col-span-7 rounded-[8px] border border-[#D8D5CE] bg-[#F6F3ED] p-4 flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-[16px] leading-[22px] tracking-[-0.1px] font-medium text-[#1C1C18]">
                              Today&apos;s Attendance Status
                            </h4>
                            <button
                              type="button"
                              onClick={() => setActiveModule("attendance")}
                              className="text-[12px] leading-[16px] font-medium text-[#013626] hover:underline"
                            >
                              View full log
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3 flex flex-col gap-0.5">
                              <span className="text-[12px] leading-[16px] font-medium text-[#414944]">
                                Present
                              </span>
                              <span className="text-[22px] leading-[28px] font-semibold text-[#1C1C18] tabular-nums">
                                {
                                  visibleDashboardEmployees.filter(
                                    (e) => e.status === "Present",
                                  ).length
                                }
                              </span>
                            </div>
                            <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3 flex flex-col gap-0.5">
                              <span className="text-[12px] leading-[16px] font-medium text-[#414944]">
                                Remote
                              </span>
                              <span className="text-[22px] leading-[28px] font-semibold text-[#1C1C18] tabular-nums">
                                {
                                  visibleDashboardEmployees.filter(
                                    (e) => e.status === "Remote",
                                  ).length
                                }
                              </span>
                            </div>
                            <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3 flex flex-col gap-0.5">
                              <span className="text-[12px] leading-[16px] font-medium text-[#414944]">
                                On Leave
                              </span>
                              <span className="text-[22px] leading-[28px] font-semibold text-[#1C1C18] tabular-nums">
                                {
                                  visibleDashboardEmployees.filter(
                                    (e) => e.status === "On Leave",
                                  ).length
                                }
                              </span>
                            </div>
                            <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3 flex flex-col gap-0.5">
                              <span className="text-[12px] leading-[16px] font-medium text-[#414944]">
                                Absent
                              </span>
                              <span className="text-[22px] leading-[28px] font-semibold text-[#1C1C18] tabular-nums">
                                {
                                  visibleDashboardEmployees.filter(
                                    (e) => e.status === "Absent",
                                  ).length
                                }
                              </span>
                            </div>
                          </div>

                          <div className="rounded-[6px] border border-[#D8D5CE] bg-white divide-y divide-[#D8D5CE]">
                            {visibleDashboardEmployees
                              .slice(0, 4)
                              .map((emp) => (
                                <div
                                  key={emp.id}
                                  className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                                >
                                  <div className="flex flex-col">
                                    <span className="text-[14px] leading-[20px] font-medium text-[#1C1C18]">
                                      {emp.name}
                                    </span>
                                    <span className="text-[13px] leading-[18px] text-[#414944]">
                                      {emp.dept}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="hidden sm:inline font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                      {emp.checkIn}
                                    </span>
                                    <StatusBadge status={emp.status} />
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>

                        {/* Departmental Ratio */}
                        <div className="xl:col-span-5 rounded-[8px] border border-[#D8D5CE] bg-[#F6F3ED] p-4 flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-[16px] leading-[22px] tracking-[-0.1px] font-medium text-[#1C1C18]">
                              Departmental Ratio
                            </h4>
                            <button
                              type="button"
                              onClick={() => setActiveModule("departments")}
                              className="text-[12px] leading-[16px] font-medium text-[#013626] hover:underline"
                            >
                              All departments
                            </button>
                          </div>

                          <div className="flex flex-col gap-3 flex-1 justify-center">
                            {INITIAL_DEPARTMENTS.map((dept) => (
                              <div
                                key={dept.name}
                                className="flex flex-col gap-1"
                              >
                                <div className="flex items-center justify-between text-[12px] leading-[16px]">
                                  <span className="font-medium text-[#1C1C18]">
                                    {dept.name}
                                  </span>
                                  <span className="font-ll-mono text-[#414944] tabular-nums">
                                    {dept.count} ({dept.ratio}%)
                                  </span>
                                </div>
                                <div className="w-full h-2 rounded-[4px] bg-[#E5E2DC] overflow-hidden">
                                  <div
                                    className="h-full bg-[#1E4D3B] rounded-[4px]"
                                    style={{ width: `${dept.ratio}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Role-Specific Action Panel */}
                      <div className="rounded-[8px] border border-[#D8D5CE] bg-[#F6F3ED] p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-[16px] leading-[22px] tracking-[-0.1px] font-medium text-[#1C1C18]">
                            {activeRole === "Employee"
                              ? "My Leave Status"
                              : "Pending Leave Approvals"}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setActiveModule("leave")}
                            className="text-[12px] leading-[16px] font-medium text-[#013626] hover:underline"
                          >
                            Open Leave module
                          </button>
                        </div>

                        {activeRole === "Employee" ? (
                          <div className="rounded-[6px] border border-[#D8D5CE] bg-white p-3.5 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-[14px] leading-[20px] font-medium text-[#1C1C18]">
                                LV-401: Annual Leave
                              </span>
                              <p className="text-[13px] leading-[18px] text-[#414944]">
                                Dec 12 to Dec 14 (3 days) · Family travel
                              </p>
                            </div>
                            <StatusBadge status="Approved" />
                          </div>
                        ) : pendingLeaves.length === 0 ? (
                          <p className="text-[13px] leading-[18px] text-[#414944] py-2">
                            All pending leave requests have been reviewed.
                          </p>
                        ) : (
                          <div className="rounded-[6px] border border-[#D8D5CE] bg-white divide-y divide-[#D8D5CE]">
                            {pendingLeaves.map((req) => (
                              <div
                                key={req.id}
                                className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                              >
                                <div>
                                  <span className="text-[14px] leading-[20px] font-medium text-[#1C1C18]">
                                    {req.employee} · {req.type}
                                  </span>
                                  <p className="text-[13px] leading-[18px] text-[#414944]">
                                    {req.dept} · {req.dates} ({req.days}d)
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleLeaveAction(req.id, "Approved")
                                    }
                                    className="px-2.5 py-1 rounded-[6px] bg-[#013626] text-white text-[12px] leading-[16px] font-medium hover:bg-[#1E4D3B]"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleLeaveAction(req.id, "Declined")
                                    }
                                    className="px-2.5 py-1 rounded-[6px] bg-white text-[#1C1C18] border border-[#D8D5CE] text-[12px] leading-[16px] font-medium hover:bg-[#F0EEE7]"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeModule === "departments" && (
                    <div className="flex flex-col gap-4">
                      <div className="border-b border-[#D8D5CE] pb-4">
                        <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                          Departments
                        </h3>
                        <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                          Structured departmental teams, leads, and daily
                          attendance availability.
                        </p>
                      </div>
                      <div className="overflow-x-auto rounded-[8px] border border-[#D8D5CE]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                              <th
                                scope="col"
                                className="px-4 py-3 text-[12px] font-medium text-[#414944]"
                              >
                                Department
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-[12px] font-medium text-[#414944]"
                              >
                                Lead
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-[12px] font-medium text-[#414944]"
                              >
                                Headcount
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-[12px] font-medium text-[#414944]"
                              >
                                Present Today
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-[12px] font-medium text-[#414944]"
                              >
                                Ratio
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D8D5CE]">
                            {INITIAL_DEPARTMENTS.map((d) => (
                              <tr
                                key={d.name}
                                className="hover:bg-[#F6F3ED] transition-colors duration-150"
                              >
                                <td className="px-4 py-3 text-[14px] font-medium text-[#1C1C18]">
                                  {d.name}
                                </td>
                                <td className="px-4 py-3 text-[13px] text-[#414944]">
                                  {d.lead}
                                </td>
                                <td className="px-4 py-3 font-ll-mono text-[12px] text-[#1C1C18] tabular-nums">
                                  {d.count}
                                </td>
                                <td className="px-4 py-3 font-ll-mono text-[12px] text-[#1C1C18] tabular-nums">
                                  {d.present}
                                </td>
                                <td className="px-4 py-3 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                  {d.ratio}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeModule === "employees" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            Employees
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            Select any employee row to inspect their record
                            details.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                          <input
                            type="search"
                            value={empSearch}
                            onChange={(e) => setEmpSearch(e.target.value)}
                            placeholder="Search name or ID..."
                            aria-label="Search employees"
                            className="w-full sm:w-auto rounded-[6px] border border-[#D8D5CE] bg-white px-3 py-1.5 text-[13px] text-[#1C1C18] focus:border-[#013626] focus:outline-none focus:ring-1 focus:ring-[#013626]"
                          />
                          <select
                            aria-label="Filter by department"
                            value={empDeptFilter}
                            onChange={(e) => setEmpDeptFilter(e.target.value)}
                            className="w-full sm:w-auto rounded-[6px] border border-[#D8D5CE] bg-white px-3 py-1.5 text-[13px] text-[#1C1C18] focus:border-[#013626] focus:outline-none focus:ring-1 focus:ring-[#013626]"
                          >
                            <option value="All">All departments</option>
                            {INITIAL_DEPARTMENTS.map((d) => (
                              <option key={d.name} value={d.name}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-[8px] border border-[#D8D5CE]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                ID
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Employee
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Department
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Mode
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D8D5CE]">
                            {filteredEmployees.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={5}
                                  className="px-4 py-6 text-center text-[13px] text-[#414944]"
                                >
                                  No employee records match the current filter.
                                </td>
                              </tr>
                            ) : (
                              filteredEmployees.map((e) => (
                                <tr
                                  key={e.id}
                                  onClick={() => setSelectedEmpId(e.id)}
                                  className={`cursor-pointer hover:bg-[#F6F3ED] transition-colors duration-150 ${
                                    selectedEmpId === e.id ? "bg-[#F6F3ED]" : ""
                                  }`}
                                >
                                  <td className="px-4 py-2.5 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                    {e.id}
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <div className="text-[14px] font-medium text-[#1C1C18]">
                                      {e.name}
                                    </div>
                                    <div className="text-[13px] text-[#414944]">
                                      {e.role}
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 text-[13px] text-[#414944]">
                                    {e.dept}
                                  </td>
                                  <td className="px-4 py-2.5 text-[13px] text-[#414944]">
                                    {e.mode}
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <StatusBadge status={e.status} />
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {selectedEmployee && (
                        <div className="rounded-[8px] border border-[#D8D5CE] bg-[#F6F3ED] p-4 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-ll-mono text-[12px] text-[#013626]">
                              {selectedEmployee.id}
                            </span>
                            <span className="text-[16px] font-medium text-[#1C1C18]">
                              {selectedEmployee.name} · {selectedEmployee.role}
                            </span>
                            <span className="text-[13px] text-[#414944]">
                              Department: {selectedEmployee.dept} · Reports to:{" "}
                              {selectedEmployee.manager} · Email:{" "}
                              {selectedEmployee.email}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedEmpId(null)}
                            className="px-3 py-1.5 rounded-[6px] bg-white border border-[#D8D5CE] text-[12px] font-medium text-[#1C1C18] hover:bg-[#F0EEE7]"
                          >
                            Close record
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {activeModule === "attendance" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            Attendance
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            Daily check-in times and attendance status for
                            December 12, 2026.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            "All",
                            "Present",
                            "Remote",
                            "On Leave",
                            "Absent",
                          ].map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setAttFilter(f)}
                              className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ${
                                attFilter === f
                                  ? "bg-[#013626] text-white"
                                  : "bg-[#F6F3ED] text-[#414944] border border-[#D8D5CE] hover:text-[#1C1C18]"
                              }`}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-[8px] border border-[#D8D5CE]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Employee
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Department
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Check-in
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D8D5CE]">
                            {filteredAttendance.map((e) => (
                              <tr key={e.id} className="hover:bg-[#F6F3ED]">
                                <td className="px-4 py-2.5 text-[14px] font-medium text-[#1C1C18]">
                                  {e.name}
                                </td>
                                <td className="px-4 py-2.5 text-[13px] text-[#414944]">
                                  {e.dept}
                                </td>
                                <td className="px-4 py-2.5 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                  {e.checkIn}
                                </td>
                                <td className="px-4 py-2.5">
                                  <StatusBadge status={e.status} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeModule === "leave" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            Leave Management
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            Approve or decline pending requests to see live
                            updates in Notifications and Audit Logs.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {["All", "Pending", "Approved", "Declined"].map(
                            (f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => setLeaveFilter(f)}
                                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ${
                                  leaveFilter === f
                                    ? "bg-[#013626] text-white"
                                    : "bg-[#F6F3ED] text-[#414944] border border-[#D8D5CE] hover:text-[#1C1C18]"
                                }`}
                              >
                                {f}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-[8px] border border-[#D8D5CE]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Request
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Dates
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Status
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D8D5CE]">
                            {filteredLeaves.map((req) => (
                              <tr key={req.id} className="hover:bg-[#F6F3ED]">
                                <td className="px-4 py-3">
                                  <div className="text-[14px] font-medium text-[#1C1C18]">
                                    {req.employee} · {req.type}
                                  </div>
                                  <div className="text-[13px] text-[#414944]">
                                    {req.dept} · {req.reason}
                                  </div>
                                </td>
                                <td className="px-4 py-3 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                  {req.dates} ({req.days}d)
                                </td>
                                <td className="px-4 py-3">
                                  <StatusBadge status={req.status} />
                                </td>
                                <td className="px-4 py-3">
                                  {req.status === "Pending" &&
                                  activeRole !== "Employee" ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleLeaveAction(req.id, "Approved")
                                        }
                                        className="px-2.5 py-1 rounded-[6px] bg-[#013626] text-white text-[12px] font-medium hover:bg-[#1E4D3B]"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleLeaveAction(req.id, "Declined")
                                        }
                                        className="px-2.5 py-1 rounded-[6px] bg-white border border-[#D8D5CE] text-[#1C1C18] text-[12px] font-medium hover:bg-[#F0EEE7]"
                                      >
                                        Decline
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[12px] font-medium text-[#414944]">
                                      {req.status === "Pending"
                                        ? "Awaiting review"
                                        : "Completed"}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeModule === "notifications" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            Notifications
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            Recent workforce updates and pending action alerts.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setNotifFilter("All")}
                            className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium ${
                              notifFilter === "All"
                                ? "bg-[#013626] text-white"
                                : "bg-[#F6F3ED] border border-[#D8D5CE] text-[#414944]"
                            }`}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotifFilter("Unread")}
                            className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium ${
                              notifFilter === "Unread"
                                ? "bg-[#013626] text-white"
                                : "bg-[#F6F3ED] border border-[#D8D5CE] text-[#414944]"
                            }`}
                          >
                            Unread
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifications((prev) =>
                                prev.map((n) => ({ ...n, unread: false })),
                              )
                            }
                            className="px-2.5 py-1 rounded-[6px] bg-white border border-[#D8D5CE] text-[#1C1C18] text-[12px] font-medium hover:bg-[#F0EEE7]"
                          >
                            Mark all read
                          </button>
                        </div>
                      </div>

                      <div className="rounded-[8px] border border-[#D8D5CE] divide-y divide-[#D8D5CE]">
                        {filteredNotifications.length === 0 ? (
                          <div className="p-6 text-center text-[13px] text-[#414944]">
                            No unread notifications.
                          </div>
                        ) : (
                          filteredNotifications.map((n) => (
                            <div
                              key={n.id}
                              className={`p-4 flex items-start justify-between gap-4 ${
                                n.unread ? "bg-[#F6F3ED]" : "bg-white"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span
                                  className={`mt-1.5 inline-block w-2 h-2 rounded-[4px] shrink-0 ${
                                    n.unread ? "bg-[#013626]" : "bg-[#D8D5CE]"
                                  }`}
                                  aria-hidden="true"
                                />
                                <div>
                                  <div className="text-[14px] font-medium text-[#1C1C18]">
                                    {n.title}
                                  </div>
                                  <p className="text-[13px] text-[#414944] mt-0.5">
                                    {n.detail}
                                  </p>
                                </div>
                              </div>
                              <span className="font-ll-mono text-[12px] text-[#414944] shrink-0 tabular-nums">
                                {n.time}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {activeModule === "audit-logs" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D8D5CE] pb-4">
                        <div>
                          <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                            Audit Logs
                          </h3>
                          <p className="text-[13px] leading-[18px] text-[#414944] mt-0.5">
                            Chronological record of workspace actions and status
                            updates.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {["All", "Leave", "Attendance", "Employees"].map(
                            (f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => setAuditFilter(f)}
                                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium ${
                                  auditFilter === f
                                    ? "bg-[#013626] text-white"
                                    : "bg-[#F6F3ED] border border-[#D8D5CE] text-[#414944]"
                                }`}
                              >
                                {f}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-[8px] border border-[#D8D5CE]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Event ID
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Actor
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Module
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Action
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-2.5 text-[12px] font-medium text-[#414944]"
                              >
                                Timestamp
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D8D5CE]">
                            {filteredAuditLogs.map((a) => (
                              <tr key={a.id} className="hover:bg-[#F6F3ED]">
                                <td className="px-4 py-2.5 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                  {a.id}
                                </td>
                                <td className="px-4 py-2.5 text-[14px] font-medium text-[#1C1C18]">
                                  {a.actor}
                                </td>
                                <td className="px-4 py-2.5 text-[12px] font-medium text-[#414944]">
                                  {a.module}
                                </td>
                                <td className="px-4 py-2.5 text-[13px] text-[#1C1C18]">
                                  {a.action}
                                </td>
                                <td className="px-4 py-2.5 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                                  {a.timestamp}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Modern Interactive Storytelling Sections */}
        <section
          id="features"
          className="py-12 sm:py-16 border-t border-[#D8D5CE] bg-[#F6F3ED] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-12 sm:gap-16">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] md:text-[36px] md:leading-[42px] md:tracking-[-0.8px] font-semibold text-[#1C1C18] text-balance">
                Built around{" "}
                <TextRepel
                  text="daily workforce operations."
                  radius={100}
                  strength={20}
                />
              </h2>
              <p className="text-[18px] leading-[28px] tracking-[-0.1px] text-[#414944] text-pretty">
                Each module focuses on one operational responsibility without
                clutter or unnecessary layers.
              </p>
            </div>

            {/* 1. Employee management */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Employee management
                </span>
                <h3 className="text-[28px] leading-[34px] tracking-[-0.5px] font-semibold text-[#1C1C18] text-balance">
                  Organize employee information and records.
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Keep job titles, department assignments, reporting lines, and
                  employment status in one structured directory. Select a sample
                  record to inspect its fields.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {["Clara Lindqvist", "Devon Brooks", "Priya Nair"].map(
                    (name, idx) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setStoryEmpIdx(idx)}
                        className={`px-3 py-1.5 rounded-[6px] text-[13px] leading-[18px] font-medium transition-colors duration-150 ${
                          storyEmpIdx === idx
                            ? "bg-[#013626] text-white"
                            : "bg-white text-[#1C1C18] border border-[#D8D5CE] hover:bg-[#F0EEE7]"
                        }`}
                      >
                        {name}
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-[12px] border border-[#D8D5CE] bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D8D5CE] pb-4">
                    <div>
                      <span className="font-ll-mono text-[12px] text-[#013626]">
                        {storyEmp.id}
                      </span>
                      <h4 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18] mt-0.5">
                        {storyEmp.name}
                      </h4>
                      <p className="text-[13px] leading-[18px] text-[#414944]">
                        {storyEmp.role}
                      </p>
                    </div>
                    <StatusBadge status={storyEmp.status} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div>
                      <span className="text-[12px] font-medium text-[#414944]">
                        Department
                      </span>
                      <p className="text-[14px] font-medium text-[#1C1C18] mt-0.5">
                        {storyEmp.dept}
                      </p>
                    </div>
                    <div>
                      <span className="text-[12px] font-medium text-[#414944]">
                        Reports to
                      </span>
                      <p className="text-[14px] font-medium text-[#1C1C18] mt-0.5">
                        {storyEmp.manager}
                      </p>
                    </div>
                    <div>
                      <span className="text-[12px] font-medium text-[#414944]">
                        Work mode
                      </span>
                      <p className="text-[14px] font-medium text-[#1C1C18] mt-0.5">
                        {storyEmp.mode}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Departments */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-[12px] border border-[#D8D5CE] bg-white p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-[#D8D5CE] pb-3">
                    <span className="text-[16px] leading-[22px] font-medium text-[#1C1C18]">
                      Department Structure
                    </span>
                    <span className="text-[12px] font-medium text-[#414944]">
                      Sample data
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {INITIAL_DEPARTMENTS.slice(0, 4).map((d) => (
                      <div
                        key={d.name}
                        className="p-4 rounded-[8px] bg-[#F6F3ED] border border-[#D8D5CE] flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-medium text-[#1C1C18]">
                            {d.name}
                          </span>
                          <span className="font-ll-mono text-[12px] text-[#414944] tabular-nums">
                            {d.count} members
                          </span>
                        </div>
                        <span className="text-[13px] text-[#414944]">
                          Lead: {d.lead}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col gap-4">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Departments
                </span>
                <h3 className="text-[28px] leading-[34px] tracking-[-0.5px] font-semibold text-[#1C1C18] text-balance">
                  Keep departmental information structured.
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Group teams clearly with assigned department leads, headcount
                  visibility, and direct filtering across attendance and leave
                  views.
                </p>
              </div>
            </div>

            {/* 3. Attendance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Attendance
                </span>
                <h3 className="text-[28px] leading-[34px] tracking-[-0.5px] font-semibold text-[#1C1C18] text-balance">
                  Review employee attendance and status.
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Monitor daily check-ins, remote work statuses, and scheduled
                  absences in real time. Filter by status below to inspect how
                  records update.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["All", "Present", "Remote", "On Leave"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStoryAttFilter(status)}
                      className={`px-3 py-1.5 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ${
                        storyAttFilter === status
                          ? "bg-[#013626] text-white"
                          : "bg-white text-[#1C1C18] border border-[#D8D5CE] hover:bg-[#F0EEE7]"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-[12px] border border-[#D8D5CE] bg-white overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F6F3ED] border-b border-[#D8D5CE]">
                        <th className="px-4 py-2.5 text-[12px] font-medium text-[#414944]">
                          Employee
                        </th>
                        <th className="px-4 py-2.5 text-[12px] font-medium text-[#414944]">
                          Check-in
                        </th>
                        <th className="px-4 py-2.5 text-[12px] font-medium text-[#414944]">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8D5CE]">
                      {storyAttendanceList.map((e) => (
                        <tr key={e.id}>
                          <td className="px-4 py-2.5 text-[14px] font-medium text-[#1C1C18]">
                            {e.name}
                          </td>
                          <td className="px-4 py-2.5 font-ll-mono text-[12px] text-[#414944] tabular-nums">
                            {e.checkIn}
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge status={e.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 4. Leave management */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-[12px] border border-[#D8D5CE] bg-white p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D5CE] pb-3">
                    <div>
                      <span className="font-ll-mono text-[12px] text-[#414944]">
                        LV-402 · Annual Leave
                      </span>
                      <h4 className="text-[16px] leading-[22px] font-medium text-[#1C1C18] mt-0.5">
                        Nadia Okafor
                      </h4>
                    </div>
                    <StatusBadge status={storyLeaveStatus} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[12px] font-medium text-[#414944]">
                        Dates
                      </span>
                      <p className="font-ll-mono text-[12px] text-[#1C1C18] mt-0.5 tabular-nums">
                        Dec 18 to Dec 20 (3 days)
                      </p>
                    </div>
                    <div>
                      <span className="text-[12px] font-medium text-[#414944]">
                        Department
                      </span>
                      <p className="text-[13px] text-[#1C1C18] mt-0.5">
                        Product Design
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#D8D5CE]">
                    <button
                      type="button"
                      onClick={() => setStoryLeaveStatus("Approved")}
                      className="px-3 py-1.5 rounded-[6px] bg-[#013626] text-white text-[12px] font-medium hover:bg-[#1E4D3B]"
                    >
                      Approve request
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoryLeaveStatus("Declined")}
                      className="px-3 py-1.5 rounded-[6px] bg-white border border-[#D8D5CE] text-[#1C1C18] text-[12px] font-medium hover:bg-[#F0EEE7]"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoryLeaveStatus("Pending")}
                      className="ml-auto text-[12px] font-medium text-[#414944] hover:text-[#1C1C18]"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col gap-4">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Leave management
                </span>
                <h3 className="text-[28px] leading-[34px] tracking-[-0.5px] font-semibold text-[#1C1C18] text-balance">
                  Manage leave requests and their status.
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Review incoming time-off requests with dates, leave type, and
                  current approval status in one place. Try approving or
                  resetting the sample request beside this note.
                </p>
              </div>
            </div>

            {/* 5. Notifications and audit logs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Notifications and audit logs
                </span>
                <h3 className="text-[28px] leading-[34px] tracking-[-0.5px] font-semibold text-[#1C1C18] text-balance">
                  Follow updates and maintain a record of activity.
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Keep managers and HR aligned with timely notifications while
                  preserving a chronological audit log of leave decisions and
                  record updates.
                </p>
                <div className="inline-flex items-center gap-1 p-1 rounded-[8px] bg-[#F0EEE7] border border-[#D8D5CE] self-start">
                  <button
                    type="button"
                    onClick={() => setStoryLogMode("notifications")}
                    className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium ${
                      storyLogMode === "notifications"
                        ? "bg-white text-[#1C1C18] border border-[#D8D5CE]"
                        : "text-[#414944] border border-transparent hover:text-[#1C1C18]"
                    }`}
                  >
                    Notifications
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryLogMode("audit")}
                    className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium ${
                      storyLogMode === "audit"
                        ? "bg-white text-[#1C1C18] border border-[#D8D5CE]"
                        : "text-[#414944] border border-transparent hover:text-[#1C1C18]"
                    }`}
                  >
                    Audit Logs
                  </button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-[12px] border border-[#D8D5CE] bg-white p-6">
                  {storyLogMode === "notifications" ? (
                    <div className="divide-y divide-[#D8D5CE]">
                      {INITIAL_NOTIFICATIONS.slice(0, 3).map((n) => (
                        <div
                          key={n.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div>
                            <div className="text-[14px] font-medium text-[#1C1C18]">
                              {n.title}
                            </div>
                            <p className="text-[13px] text-[#414944]">
                              {n.detail}
                            </p>
                          </div>
                          <span className="font-ll-mono text-[12px] text-[#414944] shrink-0 tabular-nums">
                            {n.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="divide-y divide-[#D8D5CE]">
                      {INITIAL_AUDIT_LOGS.slice(0, 3).map((a) => (
                        <div
                          key={a.id}
                          className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <span className="font-ll-mono text-[12px] text-[#013626]">
                              {a.id}
                            </span>
                            <span className="text-[13px] text-[#1C1C18] ml-2">
                              {a.action}
                            </span>
                          </div>
                          <span className="font-ll-mono text-[12px] text-[#414944] tabular-nums">
                            {a.timestamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works: Four-Stage Orbit Card Stack */}
        <section
          id="how-it-works"
          className="py-12 sm:py-16 border-t border-[#D8D5CE] bg-[#FCF9F3] scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
            <div className="max-w-2xl flex flex-col gap-2">
              <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                How it works
              </span>
              <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] md:text-[36px] md:leading-[42px] md:tracking-[-0.8px] font-semibold text-[#1C1C18] text-balance">
                One connected workflow from record to review.
              </h2>
            </div>

            <OrbitCardStack
              items={HOW_IT_WORKS_STAGES}
              defaultActiveIndex={0}
              spread={175}
              lift={30}
            />
          </div>
        </section>

        {/* Dedicated Role-Based Experience Section */}
        <section
          id="roles"
          className="py-12 sm:py-16 border-t border-[#D8D5CE] bg-[#F6F3ED] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl flex flex-col gap-2">
                <span className="text-[12px] leading-[16px] font-medium text-[#013626] uppercase tracking-wider">
                  Role-based experience
                </span>
                <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] md:text-[36px] md:leading-[42px] md:tracking-[-0.8px] font-semibold text-[#1C1C18] text-balance">
                  Focused views for every role in your organization.
                </h2>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  Switch between Admin, HR, Manager, and Employee to preview the
                  modules and dashboard summaries relevant to each role.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Role-based dashboard experiences"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] bg-[#F0EEE7] border border-[#D8D5CE] self-start"
              >
                {ROLES.map((role) => {
                  const isActive = sectionRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSectionRole(role)}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-[4px] text-[13px] leading-[18px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] ${
                        isActive
                          ? "bg-white text-[#1C1C18] border border-[#D8D5CE]"
                          : "text-[#414944] border border-transparent hover:text-[#1C1C18]"
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[12px] border border-[#D8D5CE] bg-white p-6 md:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <span className="text-[12px] font-medium text-[#013626]">
                    {sectionRole} view
                  </span>
                  <h3 className="text-[22px] leading-[28px] tracking-[-0.3px] font-semibold text-[#1C1C18]">
                    {sectionRoleMeta.summaryTitle}
                  </h3>
                  <p className="text-[15px] leading-[22px] text-[#414944]">
                    {sectionRoleMeta.summaryDesc}
                  </p>
                  <ul className="flex flex-col gap-2 pt-1">
                    {sectionRoleMeta.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2 text-[13px] leading-[18px] text-[#1C1C18]"
                      >
                        <Check
                          size={16}
                          strokeWidth={2}
                          className="text-[#013626] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="hidden md:block pt-2">
                    <button
                      type="button"
                      onClick={() => handleSyncRoleToWorkspace(sectionRole)}
                      className="px-4 py-2 rounded-[6px] bg-[#013626] text-white text-[13px] font-medium hover:bg-[#1E4D3B] transition-colors duration-150"
                    >
                      Preview {sectionRole} in workspace
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-[8px] border border-[#D8D5CE] bg-[#F6F3ED] p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between border-b border-[#D8D5CE] pb-2">
                    <span className="text-[14px] font-medium text-[#1C1C18]">
                      {sectionRoleMeta.user}
                    </span>
                    <span className="text-[12px] font-medium text-[#414944]">
                      {sectionRoleMeta.dept}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3">
                      <span className="text-[12px] font-medium text-[#414944]">
                        Primary focus
                      </span>
                      <p className="text-[14px] font-medium text-[#1C1C18] mt-1">
                        {sectionRole === "Employee"
                          ? "Personal attendance & leave"
                          : sectionRole === "Manager"
                            ? "Engineering team status"
                            : sectionRole === "HR"
                              ? "Directory & leave queue"
                              : "Organization-wide workspace"}
                      </p>
                    </div>
                    <div className="rounded-[6px] bg-white border border-[#D8D5CE] p-3">
                      <span className="text-[12px] font-medium text-[#414944]">
                        Active modules
                      </span>
                      <p className="text-[14px] font-medium text-[#1C1C18] mt-1">
                        {sectionRole === "Employee"
                          ? "Dashboard, Attendance, Leave, Notifications"
                          : "Dashboard, Departments, Employees, Attendance, Leave, Audit Logs"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About & Final CTA */}
        <section
          id="about"
          className="py-14 sm:py-[96px] border-t border-[#D8D5CE] bg-[#FCF9F3] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl flex flex-col gap-6">
              <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] md:text-[36px] md:leading-[42px] md:tracking-[-0.8px] font-semibold text-[#1C1C18] text-balance">
                A clearer way to manage{" "}
                <TextRepel
                  text="everyday workforce operations."
                  className="text-[#013626]"
                  radius={100}
                  strength={20}
                />
              </h2>
              <p className="text-[18px] leading-[28px] tracking-[-0.1px] text-[#414944] text-pretty">
                Explore Lenvora and bring your workforce activities into one
                organized workspace.
              </p>
              <div>
                <Link
                  to={authPath}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-[6px] bg-[#013626] text-white text-[14px] leading-[20px] font-medium transition-colors duration-150 hover:bg-[#1E4D3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F3]"
                >
                  {authLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D8D5CE] bg-[#F6F3ED] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <a
            href="#top"
            className="inline-flex items-center"
            aria-label="Lenvora home"
          >
            <img
              src={lenvoraLogo}
              alt="Lenvora"
              className="h-6 sm:h-7 w-auto max-w-full object-contain"
            />
          </a>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6"
          >
            <a
              href="#workspace-preview"
              className="text-[13px] leading-[18px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150"
            >
              Product
            </a>
            <a
              href="#features"
              className="text-[13px] leading-[18px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150"
            >
              Features
            </a>
            <Link
              to={authPath}
              className="text-[13px] leading-[18px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150"
            >
              {authLabel}
            </Link>
            <Link
              to="/privacy"
              className="text-[13px] leading-[18px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-[13px] leading-[18px] font-medium text-[#414944] hover:text-[#1C1C18] transition-colors duration-150"
            >
              Terms and Conditions
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
