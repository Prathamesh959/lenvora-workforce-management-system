import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarOff,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

function getTodayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

const INITIAL_LEAVE_FORM = {
  leave_type: 'CASUAL',
  start_date: '',
  end_date: '',
  reason: '',
};

export default function LeavePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canApply = !isAdmin;
  const canReview =
    isAdmin ||
    user?.role === 'HR' ||
    user?.role === 'MANAGER';

  const [viewMode, setViewMode] = useState(canReview ? 'team' : 'me');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [myLeaves, setMyLeaves] = useState([]);
  const [teamLeaves, setTeamLeaves] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [reviewingId, setReviewingId] = useState(null);

  // Submit Leave Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_LEAVE_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isAdmin) {
        const teamRes = await api.get('/leave');
        setTeamLeaves(Array.isArray(teamRes?.leaves) ? teamRes.leaves : []);
      } else {
        const requests = [api.get('/leave/me'), api.get('/leave/balance')];
        if (canReview) {
          requests.push(api.get('/leave'));
        }

        const [myRes, balanceRes, teamRes] = await Promise.all(requests);
        setMyLeaves(Array.isArray(myRes?.leaves) ? myRes.leaves : []);
        setBalances(
          Array.isArray(balanceRes?.balances) ? balanceRes.balances : []
        );
        if (canReview) {
          setTeamLeaves(Array.isArray(teamRes?.leaves) ? teamRes.leaves : []);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load leave records.');
    } finally {
      setLoading(false);
    }
  }, [canReview, isAdmin]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const activeLeaves = viewMode === 'team' && canReview ? teamLeaves : myLeaves;

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activeLeaves.filter((row) => {
      const matchesStatus =
        statusFilter === 'ALL' || row.status === statusFilter;
      const matchesSearch =
        !query ||
        row.employee_id?.toLowerCase().includes(query) ||
        row.name?.toLowerCase().includes(query) ||
        row.leave_type?.toLowerCase().includes(query) ||
        row.reason?.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [activeLeaves, statusFilter, search]);

  async function handleSubmitLeave(event) {
    event.preventDefault();
    setFormError('');

    const today = getTodayLocal();
    if (form.start_date < today) {
      setFormError('Start date cannot be in the past.');
      return;
    }

    if (form.end_date < form.start_date) {
      setFormError('End date cannot be before start date.');
      return;
    }

    setSubmitting(true);
    setActionMessage('');
    try {
      const payload = {
        leave_type: form.leave_type,
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason.trim() || undefined,
      };
      const res = await api.post('/leave', payload);
      setModalOpen(false);
      setForm(INITIAL_LEAVE_FORM);
      setActionMessage(res.message || 'Leave applied successfully.');
      await fetchLeaves();
    } catch (err) {
      setFormError(err.message || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(leaveId, action) {
    setReviewingId(leaveId);
    setError('');
    setActionMessage('');
    try {
      const res = await api.patch(`/leave/${leaveId}/${action}`);
      setActionMessage(
        res.message || `Leave ${action === 'approve' ? 'approved' : 'rejected'} successfully.`
      );
      await fetchLeaves();
    } catch (err) {
      setError(err.message || `Failed to ${action} leave.`);
    } finally {
      setReviewingId(null);
    }
  }

  const pendingCount = activeLeaves.filter((l) => l.status === 'PENDING').length;
  const approvedCount = activeLeaves.filter((l) => l.status === 'APPROVED').length;
  const rejectedCount = activeLeaves.filter((l) => l.status === 'REJECTED').length;

  const teamColumns = [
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
      key: 'reason',
      label: 'Reason',
      render: (row) => (
        <span className="max-w-xs truncate block" title={row.reason}>
          {row.reason || '-'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.status === 'PENDING' ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={reviewingId === row.id}
              onClick={() => handleReview(row.id, 'approve')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#0f766e] hover:bg-teal-800 disabled:opacity-50 rounded"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              disabled={reviewingId === row.id}
              onClick={() => handleReview(row.id, 'reject')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#b42318] bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 rounded"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reject</span>
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#667085]">Reviewed</span>
        ),
    },
  ];

  const myColumns = [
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
      key: 'reason',
      label: 'Reason',
      render: (row) => (
        <span className="max-w-xs truncate block" title={row.reason}>
          {row.reason || '-'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'created_at',
      label: 'Applied On',
      render: (row) => formatDate(row.created_at),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Management"
        subtitle={
          isAdmin
            ? 'Review and authorize employee, manager, and HR leave requests.'
            : 'Review leave requests, track leave balances, and submit time-off requests.'
        }
        actions={
          canApply ? (
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL_LEAVE_FORM);
                setFormError('');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] rounded shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Submit Leave Request</span>
            </button>
          ) : null
        }
      />

      {/* 4 Operational Metric Cards matching Stitch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Pending Requests"
          value={pendingCount}
          subtext="Awaiting review"
          icon={Clock}
        />
        <StatCard
          label="Approved"
          value={approvedCount}
          subtext="Authorized leaves"
          icon={CheckCircle2}
        />
        <StatCard
          label="Rejected"
          value={rejectedCount}
          subtext="Declined requests"
          icon={XCircle}
        />
        <StatCard
          label="Total Requests"
          value={activeLeaves.length}
          subtext={viewMode === 'team' ? 'All team records' : 'Your history'}
          icon={CalendarOff}
        />
      </div>

      {/* Leave Balances Strip (hidden for Admin who does not apply for leave) */}
      {canApply && (
        <section className="bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-[#111c2d] mb-3">
            Your Leave Balances
          </h2>
          {balances.length === 0 ? (
            <p className="text-xs text-[#667085]">
              No leave balances configured yet for your account.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {balances.map((item) => (
                <div
                  key={`${item.leave_type}-${item.year}`}
                  className="p-3.5 rounded border border-[#e2e6ed] bg-[#f7f8fa]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#172b4d]">
                      {item.leave_type}
                    </span>
                    <span className="text-xs text-[#667085]">{item.year}</span>
                  </div>
                  <p className="text-lg font-bold text-[#111c2d] mt-1.5">
                    {item.remaining_days} days left
                  </p>
                  <p className="text-xs text-[#667085] mt-0.5">
                    Used {item.used_days} of {item.total_days}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#e2e6ed] p-3 rounded-md shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {canReview && canApply && (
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
                Team Requests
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
                My Leaves
              </button>
            </div>
          )}

          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#75777f] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by employee, type, or reason..."
              className="w-full h-9 pl-9 pr-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] placeholder:text-[#75777f] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#0f766e]"
            />
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-9 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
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
            onClick={fetchLeaves}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={viewMode === 'team' && canReview ? teamColumns : myColumns}
        data={filteredLeaves}
        loading={loading}
        emptyMessage="No leave requests found."
      />

      {/* Submit Leave Request Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Leave Request"
      >
        <form className="space-y-4" onSubmit={handleSubmitLeave}>
          {formError && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#b42318]">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="leave-type"
              className="block text-xs font-semibold text-[#111c2d] mb-1"
            >
              Leave Type
            </label>
            <select
              id="leave-type"
              value={form.leave_type}
              onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
            >
              <option value="CASUAL">CASUAL</option>
              <option value="SICK">SICK</option>
              <option value="PAID">PAID</option>
              <option value="UNPAID">UNPAID</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="leave-start"
                className="block text-xs font-semibold text-[#111c2d] mb-1"
              >
                Start Date
              </label>
              <input
                id="leave-start"
                type="date"
                required
                min={getTodayLocal()}
                value={form.start_date}
                onChange={(e) =>
                  setForm({ ...form, start_date: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              />
            </div>

            <div>
              <label
                htmlFor="leave-end"
                className="block text-xs font-semibold text-[#111c2d] mb-1"
              >
                End Date
              </label>
              <input
                id="leave-end"
                type="date"
                required
                min={form.start_date || getTodayLocal()}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="leave-reason"
              className="block text-xs font-semibold text-[#111c2d] mb-1"
            >
              Reason (Optional)
            </label>
            <textarea
              id="leave-reason"
              rows={3}
              maxLength={500}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Brief reason for leave"
              className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-[#44474e] bg-white border border-[#e2e6ed] hover:bg-[#f7f8fa] rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-60 rounded"
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
