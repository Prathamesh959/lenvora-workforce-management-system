import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Database,
  FileText,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AuditLogsPage() {
  const { user } = useAuth();
  const canView = user?.role === 'ADMIN' || user?.role === 'HR';

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');

  const fetchLogs = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/audit');
      setLogs(Array.isArray(res?.logs) ? res.logs : []);
    } catch (err) {
      setError(err.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [canView]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const entityTypes = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      if (l.entity_type) set.add(l.entity_type);
    });
    return Array.from(set).sort();
  }, [logs]);

  const actions = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      if (l.action) set.add(l.action);
    });
    return Array.from(set).sort();
  }, [logs]);

  const uniqueActors = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      if (l.user_id) set.add(l.user_id);
    });
    return set.size;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter((row) => {
      const matchesEntity =
        entityFilter === 'ALL' || row.entity_type === entityFilter;
      const matchesAction =
        actionFilter === 'ALL' || row.action === actionFilter;
      const matchesSearch =
        !query ||
        row.user_name?.toLowerCase().includes(query) ||
        row.action?.toLowerCase().includes(query) ||
        row.entity_type?.toLowerCase().includes(query) ||
        row.description?.toLowerCase().includes(query) ||
        String(row.entity_id || '').includes(query);
      return matchesEntity && matchesAction && matchesSearch;
    });
  }, [logs, search, entityFilter, actionFilter]);

  if (!canView) {
    return (
      <div>
        <PageHeader
          title="Audit Logs"
          subtitle="Chronological record of system actions."
        />
        <div className="bg-white border border-[#e2e6ed] rounded-md p-6 text-sm text-[#667085]">
          Audit logs are restricted to Admin and HR roles.
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: 'created_at',
      label: 'Timestamp',
      render: (row) => (
        <span className="text-xs text-[#44474e]">
          {formatDateTime(row.created_at)}
        </span>
      ),
    },
    {
      key: 'user_name',
      label: 'User',
      render: (row) => (
        <span className="font-medium text-[#111c2d]">{row.user_name}</span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded border border-[#e2e6ed] bg-[#f7f8fa] font-mono text-[11px] font-semibold text-[#172b4d]">
          {row.action}
        </span>
      ),
    },
    {
      key: 'entity_type',
      label: 'Entity',
      render: (row) => (
        <span className="text-xs font-medium text-[#44474e]">
          {row.entity_type} #{row.entity_id}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="text-sm text-[#111c2d] max-w-md truncate block" title={row.description}>
          {row.description || '-'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Chronological record of administrative and workforce actions."
        actions={
          <button
            type="button"
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Metric Cards matching Stitch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Events"
          value={logs.length}
          subtext="Recorded entries"
          icon={Database}
        />
        <StatCard
          label="Entity Types"
          value={entityTypes.length}
          subtext="Tracked modules"
          icon={FileText}
        />
        <StatCard
          label="Active Actors"
          value={uniqueActors}
          subtext="Users with activity"
          icon={Users}
        />
        <StatCard
          label="Showing"
          value={filteredLogs.length}
          subtext="Matching current filter"
          icon={Activity}
        />
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#e2e6ed] p-3 rounded-md shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#75777f] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user, action, entity, or description..."
            className="w-full h-9 pl-9 pr-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] placeholder:text-[#75777f] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#0f766e]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            aria-label="Filter by entity type"
            className="h-9 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
          >
            <option value="ALL">All Entities</option>
            {entityTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            aria-label="Filter by action"
            className="h-9 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
          >
            <option value="ALL">All Actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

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
            onClick={fetchLogs}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={filteredLogs}
        loading={loading}
        emptyMessage="No audit log entries found."
      />
    </div>
  );
}
