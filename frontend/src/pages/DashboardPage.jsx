import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CalendarOff,
  Check,
  Clock,
  LogIn,
  LogOut,
  RefreshCw,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getGreeting(role) {
  const hour = new Date().getHours();
  const timeOfDay =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  if (role === 'ADMIN') return `${timeOfDay}, Admin`;
  if (role === 'HR') return `${timeOfDay}, HR`;
  if (role === 'MANAGER') return `${timeOfDay}, Manager`;
  return timeOfDay;
}

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '-';
  const str = String(value);
  if (str.includes('T') || str.includes(' ')) {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  return str.slice(0, 5);
}

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const role = user?.role || 'EMPLOYEE';
  const isAdminOrHr = role === 'ADMIN' || role === 'HR';
  const isManager = role === 'MANAGER';

  const [summary, setSummary] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [todayAttendanceLogs, setTodayAttendanceLogs] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [myData, setMyData] = useState(null);
  const [teamPendingLeaves, setTeamPendingLeaves] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [attendanceBusy, setAttendanceBusy] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isAdminOrHr) {
        const today = getTodayISO();
        const [sumRes, deptRes, empRes, attRes, auditRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/department'),
          api.get('/employee'),
          api.get(`/attendance?date=${today}`),
          api.get('/audit'),
        ]);
        setSummary(sumRes);
        setDepartments(Array.isArray(deptRes) ? deptRes : []);
        setEmployees(Array.isArray(empRes) ? empRes : []);
        setTodayAttendanceLogs(
          Array.isArray(attRes?.attendance) ? attRes.attendance : []
        );
        setRecentActivity(
          Array.isArray(auditRes?.logs) ? auditRes.logs.slice(0, 5) : []
        );
      } else if (isManager) {
        const [meRes, pendingRes, unreadRes] = await Promise.all([
          api.get('/dashboard/me'),
          api.get('/leave?status=PENDING'),
          api.get('/leave/unread-count'),
        ]);
        setMyData(meRes);
        setTeamPendingLeaves(
          Array.isArray(pendingRes?.leaves) ? pendingRes.leaves : []
        );
        setUnreadCount(unreadRes?.unreadCount ?? 0);
      } else {
        const [meRes, unreadRes] = await Promise.all([
          api.get('/dashboard/me'),
          api.get('/leave/unread-count'),
        ]);
        setMyData(meRes);
        setUnreadCount(unreadRes?.unreadCount ?? 0);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [isAdminOrHr, isManager]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  async function handleReviewLeave(leaveId, action) {
    setBusyId(leaveId);
    setError('');
    setActionMessage('');
    try {
      const res = await api.patch(`/leave/${leaveId}/${action}`);
      setActionMessage(
        res.message || `Leave ${action === 'approve' ? 'approved' : 'rejected'}.`
      );
      await fetchDashboard();
    } catch (err) {
      setError(err.message || `Failed to ${action} leave.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleAttendanceAction(type) {
    setAttendanceBusy(true);
    setError('');
    setActionMessage('');
    try {
      const res = await api.post(`/attendance/${type}`);
      setActionMessage(res.message || 'Attendance updated.');
      await fetchDashboard();
    } catch (err) {
      setError(err.message || 'Failed to update attendance.');
    } finally {
      setAttendanceBusy(false);
    }
  }

  // Real department headcounts & today's attendance ratio for Admin / HR
  const departmentCounts = useMemo(() => {
    const empDeptMap = {};
    const countMap = {};
    employees.forEach((emp) => {
      if (emp.department_id) {
        countMap[emp.department_id] = (countMap[emp.department_id] || 0) + 1;
        if (emp.employee_id) {
          empDeptMap[emp.employee_id] = emp.department_id;
        }
      }
    });

    const presentByDept = {};
    todayAttendanceLogs.forEach((log) => {
      if (
        log.status === 'PRESENT' ||
        log.status === 'LATE' ||
        log.status === 'HALF_DAY'
      ) {
        const deptId = empDeptMap[log.employee_id];
        if (deptId) {
          presentByDept[deptId] = (presentByDept[deptId] || 0) + 1;
        }
      }
    });

    return departments.map((dept) => {
      const total = countMap[dept.id] || 0;
      const present = presentByDept[dept.id] || 0;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;
      return {
        id: dept.id,
        name: dept.name,
        count: total,
        present,
        rate,
      };
    });
  }, [departments, employees, todayAttendanceLogs]);

  const leaveReviewColumns = [
    {
      key: 'employee_id',
      label: 'Emp ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#172b4d]">
          {row.employee_id}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Employee',
      render: (row) => (
        <span className="font-medium text-[#111c2d]">{row.name}</span>
      ),
    },
    { key: 'leave_type', label: 'Type' },
    {
      key: 'start_date',
      label: 'From',
      render: (row) => formatDate(row.start_date),
    },
    {
      key: 'end_date',
      label: 'To',
      render: (row) => formatDate(row.end_date),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => handleReviewLeave(row.id, 'approve')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#0f766e] hover:bg-teal-800 disabled:opacity-50 rounded"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Approve</span>
          </button>
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => handleReviewLeave(row.id, 'reject')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#b42318] bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 rounded"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reject</span>
          </button>
        </div>
      ),
    },
  ];

  const myLeaveColumns = [
    { key: 'leave_type', label: 'Leave Type' },
    {
      key: 'start_date',
      label: 'From',
      render: (row) => formatDate(row.start_date),
    },
    {
      key: 'end_date',
      label: 'To',
      render: (row) => formatDate(row.end_date),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'created_at',
      label: 'Requested On',
      render: (row) => formatDate(row.created_at),
    },
  ];

  const activeEmployeesCount = summary?.activeEmployees ?? 0;
  const todayAttendanceCount = summary?.todayAttendance ?? 0;
  const presentTodayCount = summary?.attendanceSummary?.PRESENT ?? 0;
  const lateCount = summary?.attendanceSummary?.LATE ?? 0;
  const halfDayCount = summary?.attendanceSummary?.HALF_DAY ?? 0;
  const lateHalfCount = lateCount + halfDayCount;
  const totalPresentCount = presentTodayCount + lateHalfCount;
  const absentCount = summary?.attendanceSummary?.ABSENT ?? 0;
  const notCheckedInCount = Math.max(
    0,
    activeEmployeesCount - todayAttendanceCount
  );

  const denominator = activeEmployeesCount > 0 ? activeEmployeesCount : 1;
  const presentPct = activeEmployeesCount > 0
    ? ((presentTodayCount / denominator) * 100).toFixed(1)
    : '0.0';
  const totalPresentPct = activeEmployeesCount > 0
    ? ((totalPresentCount / denominator) * 100).toFixed(1)
    : '0.0';
  const lateHalfPct = activeEmployeesCount > 0
    ? ((lateHalfCount / denominator) * 100).toFixed(1)
    : '0.0';
  const absentPct = activeEmployeesCount > 0
    ? ((absentCount / denominator) * 100).toFixed(1)
    : '0.0';
  const notLoggedPct = activeEmployeesCount > 0
    ? ((notCheckedInCount / denominator) * 100).toFixed(1)
    : '0.0';

  const totalRemainingLeaveDays = (myData?.leaveBalance || []).reduce(
    (sum, item) => sum + Number(item.remaining_days || 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={getGreeting(role)}
        subtitle={
          isAdminOrHr
            ? 'Workforce overview, attendance status, and pending approvals across your organization.'
            : isManager
              ? 'Team leave approvals and your personal attendance overview.'
              : 'Your daily attendance status, leave balances, and recent requests.'
        }
        actions={
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        }
      />

      {actionMessage && (
        <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {actionMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded bg-red-50 border border-red-200 text-[#b42318] text-sm flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {loading && !summary && !myData ? (
        <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
          Loading dashboard...
        </div>
      ) : null}

      {/* ================= ADMIN & HR DASHBOARD ================= */}
      {summary && isAdminOrHr && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Employees"
              value={summary.totalEmployees ?? 0}
              subtext={`${summary.activeEmployees ?? 0} active`}
              icon={Users}
            />
            <StatCard
              label="Present Today"
              value={totalPresentCount}
              subtext={
                lateHalfCount > 0
                  ? `${presentTodayCount} on-time · ${lateHalfCount} late/half day`
                  : `${todayAttendanceCount} total logs today`
              }
              icon={UserCheck}
            />
            <StatCard
              label="Pending Leave"
              value={summary.pendingLeaves ?? 0}
              subtext="Awaiting review"
              icon={CalendarOff}
            />
            <StatCard
              label="Departments"
              value={summary.totalDepartments ?? 0}
              subtext="Registered units"
              icon={Building2}
            />
          </div>

          {/* Quick Actions */}
          <section className="bg-white border border-[#e2e6ed] rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
              Quick Actions
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/employees"
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] rounded"
              >
                Manage Employees
              </Link>
              <Link
                to="/departments"
                className="px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
              >
                Manage Departments
              </Link>
              <Link
                to="/attendance"
                className="px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
              >
                View Attendance
              </Link>
              <Link
                to="/leave"
                className="px-3.5 py-2 text-xs font-semibold text-[#0f766e] bg-white border border-teal-200 hover:bg-teal-50 rounded"
              >
                Review Leave Requests
              </Link>
            </div>
          </section>

          {/* Attendance Status Card (matching Stitch layout) + Department Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#111c2d]">
                    Today&apos;s Attendance Status
                  </h2>
                  <p className="text-xs text-[#667085] mt-0.5">
                    Daily check-in fulfillment across departments
                  </p>
                </div>
                <Link
                  to="/attendance"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline self-start sm:self-auto"
                >
                  <span>View Attendance</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Headcount Fulfillment Bar */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111c2d]">
                    Headcount Fulfillment
                  </span>
                  <span className="font-semibold text-[#0f766e]">
                    {totalPresentPct}% Present
                  </span>
                </div>

                <div className="w-full h-2.5 rounded bg-[#e8eeff] overflow-hidden flex">
                  {activeEmployeesCount > 0 && (
                    <>
                      <div
                        style={{ width: `${presentPct}%` }}
                        className="h-full bg-[#0f766e]"
                        title={`On-Time: ${presentTodayCount}`}
                      />
                      <div
                        style={{ width: `${lateHalfPct}%` }}
                        className="h-full bg-[#b4c7f1]"
                        title={`Late / Half Day: ${lateHalfCount}`}
                      />
                      <div
                        style={{ width: `${absentPct}%` }}
                        className="h-full bg-[#ba1a1a]"
                        title={`Absent: ${absentCount}`}
                      />
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#44474e]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0f766e]" />
                    <span>
                      <strong className="text-[#111c2d]">{presentTodayCount}</strong>{' '}
                      On-Time ({presentPct}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#b4c7f1]" />
                    <span>
                      <strong className="text-[#111c2d]">{lateHalfCount}</strong>{' '}
                      Late / Half Day ({lateHalfPct}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#ba1a1a]" />
                    <span>
                      <strong className="text-[#111c2d]">{absentCount}</strong>{' '}
                      Absent ({absentPct}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#e8eeff] border border-[#c5c6cf]" />
                    <span>
                      <strong className="text-[#111c2d]">{notCheckedInCount}</strong>{' '}
                      Not Logged ({notLoggedPct}%)
                    </span>
                  </span>
                </div>
              </div>

              {/* Departmental Ratio Table */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                  Departmental Ratio
                </p>
                {departmentCounts.length === 0 ? (
                  <p className="text-xs text-[#667085] py-2">
                    No departments found.
                  </p>
                ) : (
                  <div className="border border-[#e2e6ed] rounded overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#f0f3ff] border-b border-[#e2e6ed]">
                          <th className="px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                            Department
                          </th>
                          <th className="px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                            Fulfillment
                          </th>
                          <th className="px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085] text-right">
                            Headcount
                          </th>
                          <th className="px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085] text-right">
                            Rate
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e2e6ed] text-sm">
                        {departmentCounts.map((dept) => (
                          <tr key={dept.id} className="hover:bg-[#f9f9ff]">
                            <td className="px-3.5 py-2.5 font-medium text-[#111c2d]">
                              <span className="inline-flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-[#667085]" />
                                <span>{dept.name}</span>
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 w-40 sm:w-48">
                              <div className="w-full h-2 rounded bg-[#e8eeff] overflow-hidden">
                                <div
                                  style={{ width: `${dept.rate}%` }}
                                  className={`h-full rounded ${
                                    dept.rate >= 90
                                      ? 'bg-[#0f766e]'
                                      : 'bg-[#b4c7f1]'
                                  }`}
                                />
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono text-xs text-[#44474e]">
                              {dept.present} / {dept.count}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-xs font-semibold text-[#0f766e]">
                              {dept.rate}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

            {/* Department Headcount Overview */}
            <section className="bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[#111c2d]">
                  Departments
                </h2>
                <Link
                  to="/departments"
                  className="text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  View All
                </Link>
              </div>
              {departmentCounts.length === 0 ? (
                <p className="text-xs text-[#667085]">No departments found.</p>
              ) : (
                <ul className="divide-y divide-[#e2e6ed]">
                  {departmentCounts.map((dept) => (
                    <li key={dept.id}>
                      <Link
                        to="/departments"
                        className="py-2.5 flex items-center justify-between text-sm hover:bg-[#f9f9ff] px-1 rounded"
                      >
                        <span className="font-medium text-[#111c2d]">
                          {dept.name}
                        </span>
                        <span className="text-xs font-semibold text-[#172b4d] bg-[#f0f3ff] px-2 py-0.5 rounded">
                          {dept.count} employees
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Pending Leaves + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#111c2d]">
                  Pending Leave Requests
                </h2>
                <Link
                  to="/leave"
                  className="text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  Manage All
                </Link>
              </div>
              <DataTable
                columns={leaveReviewColumns}
                data={summary.recentPendingLeaves || []}
                emptyMessage="No pending leave requests."
              />
            </section>

            <section className="bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[#111c2d]">
                  Recent Activity
                </h2>
                <Link
                  to="/audit-logs"
                  className="text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  Audit Logs
                </Link>
              </div>
              {recentActivity.length === 0 ? (
                <p className="text-xs text-[#667085]">No recent activity.</p>
              ) : (
                <ul className="divide-y divide-[#e2e6ed]">
                  {recentActivity.map((log) => (
                    <li key={log.id} className="py-2.5 space-y-0.5">
                      <p className="text-xs font-semibold text-[#111c2d]">
                        {log.description || log.action}
                      </p>
                      <p className="text-[11px] text-[#667085]">
                        {log.user_name} | {formatDateTime(log.created_at)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {/* ================= MANAGER & EMPLOYEE DASHBOARD ================= */}
      {myData && !isAdminOrHr && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="My Attendance Today"
              value={myData.attendance ? myData.attendance.status : 'Not Marked'}
              subtext={
                myData.attendance
                  ? `In: ${formatTime(myData.attendance.check_in)} | Out: ${formatTime(myData.attendance.check_out)}`
                  : 'No check-in recorded'
              }
              icon={Clock}
            />
            {isManager ? (
              <StatCard
                label="Pending Team Leaves"
                value={teamPendingLeaves.length}
                subtext="Requests awaiting review"
                icon={CalendarOff}
              />
            ) : (
              <StatCard
                label="Available Leave Days"
                value={totalRemainingLeaveDays}
                subtext="Across active leave types"
                icon={CalendarClock}
              />
            )}
            <StatCard
              label="My Pending Leaves"
              value={myData.pendingLeaves ?? 0}
              subtext="Your open requests"
              icon={CalendarOff}
            />
            <StatCard
              label="Unread Notifications"
              value={unreadCount}
              subtext="System alerts"
              icon={Bell}
            />
          </div>

          {/* Personal Quick Actions */}
          <section className="bg-white border border-[#e2e6ed] rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
              Quick Actions
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={attendanceBusy || Boolean(myData.attendance)}
                onClick={() => handleAttendanceAction('check-in')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0f766e] hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{myData.attendance ? 'Checked In' : 'Check In'}</span>
              </button>
              <button
                type="button"
                disabled={
                  attendanceBusy ||
                  !myData.attendance ||
                  Boolean(myData.attendance?.check_out)
                }
                onClick={() => handleAttendanceAction('check-out')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>
                  {myData.attendance?.check_out ? 'Checked Out' : 'Check Out'}
                </span>
              </button>
              <Link
                to="/leave"
                className="px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
              >
                {isManager ? 'Leave Requests' : 'Apply for Leave'}
              </Link>
              <Link
                to="/employees"
                className="px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
              >
                My Profile
              </Link>
            </div>
          </section>

          {/* Manager Team Leave Queue */}
          {isManager && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#111c2d]">
                  Leave Requests Requiring Review
                </h2>
                <Link
                  to="/leave"
                  className="text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  View All Requests
                </Link>
              </div>
              <DataTable
                columns={leaveReviewColumns}
                data={teamPendingLeaves}
                emptyMessage="No pending leave requests to review."
              />
            </section>
          )}

          {/* Leave Balances */}
          <section className="bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#111c2d] mb-4">
              Your Leave Balances
            </h2>
            {!myData.leaveBalance || myData.leaveBalance.length === 0 ? (
              <p className="text-xs text-[#667085]">
                No leave balances configured yet for your account.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {myData.leaveBalance.map((item) => (
                  <div
                    key={`${item.leave_type}-${item.year}`}
                    className="p-4 rounded border border-[#e2e6ed] bg-[#f7f8fa]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase text-[#172b4d]">
                        {item.leave_type}
                      </span>
                      <span className="text-xs text-[#667085]">{item.year}</span>
                    </div>
                    <p className="text-xl font-bold text-[#111c2d] mt-2">
                      {item.remaining_days} days left
                    </p>
                    <p className="text-xs text-[#667085] mt-1">
                      Used {item.used_days} of {item.total_days} days
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Personal Leave Requests */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111c2d]">
                My Recent Leave Requests
              </h2>
              <Link
                to="/leave"
                className="text-xs font-semibold text-[#0f766e] hover:underline"
              >
                View All Leaves
              </Link>
            </div>
            <DataTable
              columns={myLeaveColumns}
              data={myData.recentLeaves || []}
              emptyMessage="You have not submitted any leave requests yet."
            />
          </section>
        </>
      )}
    </div>
  );
}
