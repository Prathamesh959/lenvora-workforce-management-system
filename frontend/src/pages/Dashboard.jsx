import React, { useState } from "react";

export default function Dashboard() {
  // Telemetry state demonstration (Live, Skeleton, Empty, Error)
  const [telemetryState, setTelemetryState] = useState("live");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLabel, setSyncLabel] = useState("Last synced 2 mins ago");
  const [activeShiftFilter, setActiveShiftFilter] = useState("all");
  const [leaveSearch, setLeaveSearch] = useState("");

  // Backend contract aligned metrics
  const summaryMetrics = {
    totalHeadcount: 248,
    departmentsCount: 8,
    presentToday: 231,
    presentRate: "93.1%",
    remoteCount: 17,
    pendingLeaves: 6,
    urgentLeaves: 2,
    activeShifts: 14,
  };

  // Department ratios (mapped to backend departments & employees)
  const departmentsData = [
    { name: "Engineering", icon: "terminal", current: 64, total: 68, rate: 94 },
    { name: "Operations", icon: "precision_manufacturing", current: 42, total: 45, rate: 93 },
    { name: "Sales & Marketing", icon: "campaign", current: 38, total: 40, rate: 95 },
    { name: "Customer Support", icon: "headset_mic", current: 52, total: 55, rate: 94 },
    { name: "Finance & Admin", icon: "account_balance", current: 35, total: 40, rate: 87 },
  ];

  // Pending leaves (matching backend /api/dashboard/summary recentPendingLeaves)
  const [pendingLeaves, setPendingLeaves] = useState([
    {
      id: 1,
      name: "Sarah Jenkins",
      initials: "SJ",
      dept: "Engineering",
      type: "Annual",
      badgeColor: "bg-surface-container text-primary",
      dates: "Oct 27 - Oct 31",
      duration: "5d",
      submitted: "2h ago",
    },
    {
      id: 2,
      name: "Marcus Vance",
      initials: "MV",
      dept: "Operations",
      type: "Sick",
      badgeColor: "bg-error-container text-on-error-container",
      dates: "Oct 25",
      duration: "1d",
      submitted: "4h ago",
    },
    {
      id: 3,
      name: "Elena Rostova",
      initials: "ER",
      dept: "Finance",
      type: "Personal",
      badgeColor: "bg-surface-container text-primary",
      dates: "Nov 03 - Nov 05",
      duration: "3d",
      submitted: "Yesterday",
    },
    {
      id: 4,
      name: "David Kim",
      initials: "DK",
      dept: "Customer Support",
      type: "Unpaid",
      badgeColor: "bg-surface-container-high text-on-surface-variant",
      dates: "Nov 10 - Nov 12",
      duration: "3d",
      submitted: "2d ago",
    },
  ]);

  // Audit logs (matching backend /api/audit)
  const auditLogs = [
    { id: 1, action: "Shift reassignment approved", meta: "By A. Sharma • 14m ago", dot: "bg-secondary" },
    { id: 2, action: "Employee record updated: #EMP-1092", meta: "By HR Admin • 1h ago", dot: "bg-outline" },
    { id: 3, action: "Leave request submitted: Marcus Vance", meta: "Automated system • 2h ago", dot: "bg-error" },
    { id: 4, action: "Headcount threshold updated", meta: "By Alex Sharma • 4h ago", dot: "bg-outline" },
    { id: 5, action: "New employee onboarded: Tyler Hayes", meta: "By HR Ops • 6h ago", dot: "bg-secondary" },
  ];

  // Sync telemetry handler
  const handleRefresh = () => {
    setIsSyncing(true);
    setSyncLabel("Syncing with backend on Port 3000...");
    setTimeout(() => {
      setIsSyncing(false);
      setSyncLabel("Just now");
    }, 700);
  };

  // Quick approve/reject handlers
  const handleLeaveAction = (id, action) => {
    setPendingLeaves((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredLeaves = pendingLeaves.filter(
    (l) =>
      l.name.toLowerCase().includes(leaveSearch.toLowerCase()) ||
      l.dept.toLowerCase().includes(leaveSearch.toLowerCase()) ||
      l.type.toLowerCase().includes(leaveSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 text-on-surface antialiased">
      {/* Top Level Action & Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              Dashboard
            </h1>
            <span className="text-sm text-on-surface-variant font-normal">
              / Your workforce overview.
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-on-surface-variant font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-secondary"></span>
            <span>Operational Sync Active</span>
            <span className="text-outline-variant">•</span>
            <span>{syncLabel}</span>
            <button
              onClick={handleRefresh}
              aria-label="Refresh telemetry data"
              title="Sync now"
              type="button"
              className="inline-flex items-center justify-center p-0.5 hover:text-primary transition-transform"
            >
              <span
                className={`material-symbols-outlined text-[15px] ${
                  isSyncing ? "animate-spin" : ""
                }`}
              >
                refresh
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="h-10 px-4 rounded-lg bg-surface-container-lowest text-on-surface border border-surface-container-high shadow-xs hover:bg-surface-container-low transition-all text-xs font-semibold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
              download
            </span>
            <span>Export Summary</span>
          </button>

          <button
            type="button"
            className="h-10 px-4 rounded-lg bg-primary-container text-on-primary shadow-xs hover:opacity-95 transition-all text-xs font-semibold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Record Attendance</span>
          </button>
        </div>
      </header>

      {/* Metric Overview Cards: 4 Column Fixed Responsive Grid */}
      <section
        aria-label="Workforce key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {/* Card 1: Total Headcount */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs border border-surface-container-high flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Total Headcount
              </span>
              <span className="text-2xl font-bold text-primary mt-1 tracking-tight">
                {summaryMetrics.totalHeadcount}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[22px]">group</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container-high flex items-center justify-between text-xs">
            <span className="text-on-surface-variant">
              Across {summaryMetrics.departmentsCount} departments
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container text-secondary font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +4 this mo
            </span>
          </div>
        </div>

        {/* Card 2: Present Today */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs border border-surface-container-high flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Present Today
              </span>
              <span className="text-2xl font-bold text-primary mt-1 tracking-tight">
                {summaryMetrics.presentToday}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary">
              <span
                className="material-symbols-outlined text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container-high flex items-center justify-between text-xs">
            <span className="text-on-surface-variant font-medium">
              {summaryMetrics.presentRate} checked in
            </span>
            <span className="text-outline font-normal">
              {summaryMetrics.remoteCount} off-site/remote
            </span>
          </div>
        </div>

        {/* Card 3: Pending Leave */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs border border-surface-container-high flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Pending Leave
              </span>
              <span className="text-2xl font-bold text-primary mt-1 tracking-tight">
                {summaryMetrics.pendingLeaves}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[22px]">pending_actions</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container-high flex items-center justify-between text-xs">
            <span className="text-on-surface-variant">Requires review</span>
            <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-semibold">
              {summaryMetrics.urgentLeaves} urgent (&lt;48h)
            </span>
          </div>
        </div>

        {/* Card 4: Active Shifts */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs border border-surface-container-high flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Active Shifts
              </span>
              <span className="text-2xl font-bold text-primary mt-1 tracking-tight">
                {summaryMetrics.activeShifts}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[22px]">pace</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container-high flex items-center justify-between text-xs">
            <span className="text-on-surface-variant">Scheduled on site</span>
            <span className="text-secondary font-medium">Shift 1 of 3 active</span>
          </div>
        </div>
      </section>

      {/* Middle Grid: 7 cols vs 5 cols */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Today's Attendance Status (7 Columns) */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-high flex flex-col">
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container-high">
            <div>
              <h2 className="text-base font-bold text-primary">Today's Attendance Status</h2>
              <p className="text-xs text-on-surface-variant">
                Real-time floor check-in tracking across facilities
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-surface-container-low p-1 gap-1 self-start sm:self-auto">
              {["all", "morning", "evening"].map((shift) => (
                <button
                  key={shift}
                  onClick={() => setActiveShiftFilter(shift)}
                  type="button"
                  className={`px-3 py-1 text-xs rounded-md capitalize transition-colors ${
                    activeShiftFilter === shift
                      ? "bg-surface-container-lowest text-primary shadow-xs font-semibold"
                      : "text-on-surface-variant hover:text-on-surface font-medium"
                  }`}
                >
                  {shift === "all" ? "All Shifts" : shift}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* Segmented Progress Bar */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-on-surface font-medium">Headcount Fulfillment</span>
                <span className="text-secondary font-bold">93.1% Present</span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
                <div
                  className="h-full bg-secondary"
                  style={{ width: "93.1%" }}
                  title="Present: 231 (93.1%)"
                ></div>
                <div
                  className="h-full bg-tertiary-fixed-dim"
                  style={{ width: "3.6%" }}
                  title="On Leave: 9 (3.6%)"
                ></div>
                <div
                  className="h-full bg-error"
                  style={{ width: "3.3%" }}
                  title="Absent: 8 (3.2%)"
                ></div>
              </div>

              {/* Legend Items */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-secondary"></span>
                  <span className="text-on-surface font-semibold">231</span>
                  <span className="text-on-surface-variant">Present (93.1%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-tertiary-fixed-dim"></span>
                  <span className="text-on-surface font-semibold">9</span>
                  <span className="text-on-surface-variant">On Leave (3.6%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-error"></span>
                  <span className="text-on-surface font-semibold">8</span>
                  <span className="text-on-surface-variant">Absent (3.2%)</span>
                </div>
              </div>
            </div>

            {/* Department Breakdown Mini-Table */}
            <div className="flex flex-col mt-2">
              <span className="text-[11px] uppercase tracking-wider text-outline font-semibold mb-2">
                Departmental Ratio
              </span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-on-surface-variant uppercase bg-surface-container-low border-b border-surface-container-high">
                      <th className="py-2.5 px-3 font-semibold">Department</th>
                      <th className="py-2.5 px-3 font-semibold text-center">Fulfillment</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Headcount</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-high/60">
                    {departmentsData.map((d) => (
                      <tr key={d.name} className="hover:bg-surface-container-low transition-colors">
                        <td className="py-2 px-3 font-medium text-on-surface flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                            {d.icon}
                          </span>
                          {d.name}
                        </td>
                        <td className="py-2 px-3 w-40">
                          <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-secondary h-full rounded-full"
                              style={{ width: `${d.rate}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right text-on-surface-variant font-mono">
                          {d.current} / {d.total}
                        </td>
                        <td className="py-2 px-3 text-right text-secondary font-semibold font-mono">
                          {d.rate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: State Interactive Demonstration & Duty Status (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Interactive State Demonstration Unit */}
          <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-high flex flex-col">
            <div className="px-5 py-3.5 bg-surface-container-low rounded-t-xl flex items-center justify-between border-b border-surface-container-high">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Telemetry State Control
                </span>
              </div>
              <span className="text-xs text-on-surface-variant">Simulate live states</span>
            </div>

            <div className="p-4 flex flex-col gap-3">
              {/* State Switcher Tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-surface-container rounded-lg text-xs">
                {["live", "skeleton", "empty", "error"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setTelemetryState(st)}
                    type="button"
                    className={`py-1 text-center capitalize rounded transition-colors ${
                      telemetryState === st
                        ? "font-semibold bg-surface-container-lowest text-primary shadow-xs"
                        : "font-medium text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Dynamic Container Viewport */}
              <div className="min-h-[148px] rounded-lg p-3.5 bg-surface-container-low flex flex-col justify-center">
                {/* 1. LIVE STATE */}
                {telemetryState === "live" && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-on-surface">
                        Central Facility Dispatch (Shift 1)
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-secondary text-[11px] font-semibold bg-surface-container-lowest">
                        Optimal
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      Active roster confirms 98 staff on site. Biometric gates responding with &lt;180ms latency.
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex -space-x-1.5 overflow-hidden">
                        <div className="inline-block h-6 w-6 rounded-full ring-2 ring-surface-container-lowest bg-primary-container text-[10px] text-on-primary font-bold flex items-center justify-center">
                          SK
                        </div>
                        <div className="inline-block h-6 w-6 rounded-full ring-2 ring-surface-container-lowest bg-secondary text-[10px] text-on-primary font-bold flex items-center justify-center">
                          TL
                        </div>
                        <div className="inline-block h-6 w-6 rounded-full ring-2 ring-surface-container-lowest bg-surface-tint text-[10px] text-on-primary font-bold flex items-center justify-center">
                          MR
                        </div>
                        <div className="inline-block h-6 w-6 rounded-full ring-2 ring-surface-container-lowest bg-surface-container-high text-[10px] text-primary font-bold flex items-center justify-center">
                          +95
                        </div>
                      </div>
                      <span className="text-[11px] text-secondary font-medium">
                        Supervisor: A. Vance
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. SKELETON STATE */}
                {telemetryState === "skeleton" && (
                  <div className="flex flex-col gap-2.5 animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="h-4 bg-outline-variant/40 rounded w-44"></div>
                      <div className="h-4 bg-outline-variant/40 rounded w-16"></div>
                    </div>
                    <div className="h-3 bg-outline-variant/40 rounded w-full"></div>
                    <div className="h-3 bg-outline-variant/40 rounded w-5/6"></div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-outline-variant/40"></div>
                        <div className="w-6 h-6 rounded-full bg-outline-variant/40"></div>
                      </div>
                      <div className="h-3 bg-outline-variant/40 rounded w-28"></div>
                    </div>
                  </div>
                )}

                {/* 3. EMPTY STATE */}
                {telemetryState === "empty" && (
                  <div className="flex flex-col items-center justify-center text-center py-2">
                    <span className="material-symbols-outlined text-[28px] text-on-surface-variant">
                      inbox
                    </span>
                    <span className="text-sm font-semibold text-on-surface mt-1">
                      No Active Incidents
                    </span>
                    <span className="text-xs text-on-surface-variant max-w-xs mt-0.5">
                      All department rosters are staffed according to scheduled allocation.
                    </span>
                  </div>
                )}

                {/* 4. ERROR STATE */}
                {telemetryState === "error" && (
                  <div className="flex flex-col items-center justify-center text-center py-2">
                    <span className="material-symbols-outlined text-[28px] text-error">
                      error
                    </span>
                    <span className="text-sm font-semibold text-error mt-1">
                      Sync Interrupted
                    </span>
                    <span className="text-xs text-on-surface-variant max-w-xs mt-0.5">
                      Unable to communicate with East Wing gate telemetry. Retry connection.
                    </span>
                    <button
                      type="button"
                      onClick={() => setTelemetryState("live")}
                      className="mt-2 px-3 py-1 bg-surface-container-lowest text-primary text-xs font-semibold rounded shadow-xs"
                    >
                      Re-authenticate
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Shift Schedule Summary */}
          <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-high p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  calendar_view_day
                </span>
                <span className="text-sm font-bold text-primary">Active Shifts Overview</span>
              </div>
              <span className="text-xs text-on-surface-variant">Cycle: 24h Rotation</span>
            </div>

            <div className="flex flex-col gap-2">
              {/* Active Confirmed Shift Block */}
              <div className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-8 rounded-xs bg-secondary"></span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-primary">
                      Shift Alpha (07:00 - 15:30)
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      118 Employees On-Site • 100% Manning
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-secondary font-bold px-2 py-0.5 bg-surface-container-lowest rounded shadow-xs">
                  Active
                </span>
              </div>

              {/* Pending Upcoming Shift Block */}
              <div className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-8 rounded-xs bg-outline"></span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-on-surface">
                      Shift Bravo (15:30 - 23:00)
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      84 Scheduled • 2 Approvals Pending
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-outline font-medium px-2 py-0.5 bg-surface-container-lowest rounded">
                  In 3h 15m
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Grid: 8 cols Pending Requests vs 4 cols Audit Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Pending Leave Requests Table */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-high flex flex-col">
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container-high">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-primary">Pending Leave Requests</h2>
              <span className="px-2 py-0.5 rounded text-on-primary bg-primary-container text-xs font-bold">
                {pendingLeaves.length}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">
                  search
                </span>
                <input
                  type="text"
                  value={leaveSearch}
                  onChange={(e) => setLeaveSearch(e.target.value)}
                  placeholder="Filter requests..."
                  className="h-8 pl-8 pr-3 text-xs rounded-lg bg-surface-container-low text-on-surface placeholder-on-surface-variant border border-surface-container-high focus:outline-hidden focus:ring-1 focus:ring-secondary w-44"
                />
              </div>
              <button
                type="button"
                className="text-secondary text-xs font-semibold hover:underline flex items-center gap-0.5"
              >
                View all ({pendingLeaves.length})
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Table Viewport */}
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider border-b border-surface-container-high">
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Leave Type</th>
                  <th className="py-3 px-4 font-semibold">Dates &amp; Duration</th>
                  <th className="py-3 px-4 font-semibold">Submitted</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/60 text-on-surface">
                {filteredLeaves.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-surface-container-low/60 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded bg-primary-container text-on-primary flex items-center justify-center font-bold text-[11px]">
                          {row.initials}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-primary">{row.name}</span>
                          <span className="text-[11px] text-on-surface-variant">{row.dept}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${row.badgeColor}`}
                      >
                        {row.type}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-medium">{row.dates}</span>
                      <span className="text-on-surface-variant text-[11px] ml-1 font-mono">
                        ({row.duration})
                      </span>
                    </td>

                    <td className="py-3 px-4 text-on-surface-variant text-xs">
                      {row.submitted}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          className="h-7 px-2.5 rounded bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors text-xs font-medium"
                        >
                          Review
                        </button>
                        <button
                          onClick={() => handleLeaveAction(row.id, "approve")}
                          title="Quick Approve"
                          type="button"
                          className="p-1 rounded text-secondary hover:bg-secondary-fixed transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        </button>
                        <button
                          onClick={() => handleLeaveAction(row.id, "reject")}
                          title="Quick Reject"
                          type="button"
                          className="p-1 rounded text-error hover:bg-error-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredLeaves.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-on-surface-variant">
                      No matching leave requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (4 cols): Recent Audit Activity */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-high flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-surface-container-high flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  history_toggle_off
                </span>
                <h2 className="text-base font-bold text-primary">Recent Audit Activity</h2>
              </div>
              <button
                type="button"
                className="text-secondary text-xs font-semibold hover:underline"
              >
                View Log
              </button>
            </div>

            {/* Activity Timeline Stream */}
            <div className="p-5 flex flex-col gap-4 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${log.dot}`}></div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-primary truncate">{log.action}</span>
                    <span className="text-on-surface-variant text-[11px]">{log.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer info bar */}
          <div className="px-5 py-3 bg-surface-container-low rounded-b-xl border-t border-surface-container-high flex items-center justify-between text-xs text-on-surface-variant">
            <span>Immutable compliance log</span>
            <span className="font-mono text-[11px] text-secondary font-semibold">
              SHA-256 Verified
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
