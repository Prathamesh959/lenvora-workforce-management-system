import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  Search,
  Timer,
  UserCheck,
  UserX,
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

function toLocalDateKey(value) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    return String(value);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayISO() {
  return toLocalDateKey(new Date());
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

function formatDateTimeOrTime(value) {
  if (!value) return '-';
  const str = String(value);
  // Handle ISO timestamps or MySQL datetime/time strings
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

export default function AttendancePage() {
  const { user } = useAuth();
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';

  const [viewMode, setViewMode] = useState(isAdminOrHr ? 'team' : 'me');
  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [myRecords, setMyRecords] = useState([]);
  const [teamRecords, setTeamRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const myRes = await api.get('/attendance/me');
      setMyRecords(Array.isArray(myRes?.attendance) ? myRes.attendance : []);

      if (isAdminOrHr) {
        const teamRes = await api.get(`/attendance?date=${selectedDate}`);
        setTeamRecords(
          Array.isArray(teamRes?.attendance) ? teamRes.attendance : []
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [isAdminOrHr, selectedDate]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const todayRecord = useMemo(() => {
    const today = getTodayISO();
    return myRecords.find((r) => {
      if (!r.attendance_date) return false;
      return toLocalDateKey(r.attendance_date) === today;
    });
  }, [myRecords]);

  async function handleCheckIn() {
    setActionLoading(true);
    setError('');
    setActionMessage('');
    try {
      const res = await api.post('/attendance/check-in');
      setActionMessage(res.message || 'Check-in successful');
      await fetchAttendance();
    } catch (err) {
      setError(err.message || 'Failed to check in.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCheckOut() {
    setActionLoading(true);
    setError('');
    setActionMessage('');
    try {
      const res = await api.post('/attendance/check-out');
      setActionMessage(res.message || 'Check-out successful');
      await fetchAttendance();
    } catch (err) {
      setError(err.message || 'Failed to check out.');
    } finally {
      setActionLoading(false);
    }
  }

  const activeRecords = viewMode === 'team' && isAdminOrHr ? teamRecords : myRecords;

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activeRecords.filter((row) => {
      const matchesStatus =
        statusFilter === 'ALL' || row.status === statusFilter;
      const matchesSearch =
        !query ||
        row.employee_id?.toLowerCase().includes(query) ||
        row.name?.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [activeRecords, search, statusFilter]);

  const onTimeCount = activeRecords.filter((r) => r.status === 'PRESENT').length;
  const lateOrHalfCount = activeRecords.filter(
    (r) => r.status === 'LATE' || r.status === 'HALF_DAY'
  ).length;
  const presentCount = onTimeCount + lateOrHalfCount;
  const absentCount = activeRecords.filter((r) => r.status === 'ABSENT').length;

  const teamColumns = [
    {
      key: 'employee_id',
      label: 'Employee ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#172b4d]">
          {row.employee_id}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Employee Name',
      render: (row) => (
        <span className="font-medium text-[#111c2d]">{row.name}</span>
      ),
    },
    {
      key: 'attendance_date',
      label: 'Date',
      render: (row) => formatDate(row.attendance_date),
    },
    {
      key: 'check_in',
      label: 'Check In',
      render: (row) => formatDateTimeOrTime(row.check_in),
    },
    {
      key: 'check_out',
      label: 'Check Out',
      render: (row) => formatDateTimeOrTime(row.check_out),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const myColumns = [
    {
      key: 'attendance_date',
      label: 'Date',
      render: (row) => formatDate(row.attendance_date),
    },
    {
      key: 'check_in',
      label: 'Check In',
      render: (row) => formatDateTimeOrTime(row.check_in),
    },
    {
      key: 'check_out',
      label: 'Check Out',
      render: (row) => formatDateTimeOrTime(row.check_out),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const hasCheckedInToday = Boolean(todayRecord);
  const hasCheckedOutToday = Boolean(todayRecord?.check_out);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="Daily check-ins, check-outs, and attendance records."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={actionLoading || hasCheckedInToday}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0f766e] hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed rounded shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>{hasCheckedInToday ? 'Checked In' : 'Check In'}</span>
            </button>
            <button
              type="button"
              onClick={handleCheckOut}
              disabled={actionLoading || !hasCheckedInToday || hasCheckedOutToday}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-50 disabled:cursor-not-allowed rounded shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>{hasCheckedOutToday ? 'Checked Out' : 'Check Out'}</span>
            </button>
          </div>
        }
      />

      {/* Today's Personal Check-In Status Banner */}
      <div className="bg-white border border-[#e2e6ed] rounded-md p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded bg-[#f0f3ff] text-[#172b4d]">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
              Your Attendance Today ({formatDate(getTodayISO())})
            </p>
            <p className="text-sm font-medium text-[#111c2d] mt-0.5">
              {todayRecord
                ? `Check-in: ${formatDateTimeOrTime(todayRecord.check_in)} | Check-out: ${formatDateTimeOrTime(todayRecord.check_out)}`
                : 'You have not checked in today.'}
            </p>
          </div>
        </div>
        {todayRecord && <StatusBadge status={todayRecord.status} />}
      </div>

      {/* 4 Operational Metric Cards matching Stitch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Records"
          value={activeRecords.length}
          subtext={viewMode === 'team' ? `Date: ${formatDate(selectedDate)}` : 'Your history'}
          icon={UserCheck}
        />
        <StatCard
          label="Present"
          value={presentCount}
          subtext={
            lateOrHalfCount > 0
              ? `${onTimeCount} on-time · ${lateOrHalfCount} late/half day`
              : 'Marked present'
          }
          icon={CheckCircle2}
        />
        <StatCard
          label="Late / Half Day"
          value={lateOrHalfCount}
          subtext="Partial or late logs"
          icon={Timer}
        />
        <StatCard
          label="Absent"
          value={absentCount}
          subtext="Marked absent"
          icon={UserX}
        />
      </div>

      {/* Filter Control Toolbar matching Stitch */}
      <div className="bg-white border border-[#e2e6ed] p-3 rounded-md shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {isAdminOrHr && (
            <div className="inline-flex rounded bg-[#f0f3ff] p-1">
              <button
                type="button"
                onClick={() => setViewMode('team')}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${
                  viewMode === 'team'
                    ? 'bg-white text-[#111c2d] shadow-sm'
                    : 'text-[#667085] hover:text-[#111c2d]'
                }`}
              >
                Team Attendance
              </button>
              <button
                type="button"
                onClick={() => setViewMode('me')}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${
                  viewMode === 'me'
                    ? 'bg-white text-[#111c2d] shadow-sm'
                    : 'text-[#667085] hover:text-[#111c2d]'
                }`}
              >
                My Attendance
              </button>
            </div>
          )}

          {viewMode === 'team' && isAdminOrHr && (
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-[#75777f] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by employee name or ID..."
                className="w-full h-9 pl-9 pr-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] placeholder:text-[#75777f] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#0f766e]"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode === 'team' && isAdminOrHr && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select attendance date"
              className="h-9 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
            />
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="LATE">Late</option>
            <option value="HALF_DAY">Half Day</option>
            <option value="ABSENT">Absent</option>
          </select>
        </div>
      </div>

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
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchAttendance}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={viewMode === 'team' && isAdminOrHr ? teamColumns : myColumns}
        data={filteredRecords}
        loading={loading}
        keyField={viewMode === 'team' && isAdminOrHr ? 'employee_id' : 'attendance_date'}
        emptyMessage="No attendance records found."
      />
    </div>
  );
}
