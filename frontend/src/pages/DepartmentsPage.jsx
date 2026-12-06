import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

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

export default function DepartmentsPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'HR';

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState('grid');

  // Create / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete Modal state
  const [deletingDept, setDeletingDept] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchDepartments = useCallback(async () => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const rows = await api.get('/department');
      setDepartments(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(err.message || 'Failed to load departments.');
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = departments.filter((dept) => {
      if (!query) return true;
      return (
        dept.name?.toLowerCase().includes(query) ||
        dept.description?.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-desc') {
        return (b.name || '').localeCompare(a.name || '');
      }
      if (sortBy === 'newest') {
        return (b.id || 0) - (a.id || 0);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [departments, search, sortBy]);

  function openCreateModal() {
    setEditingDept(null);
    setName('');
    setDescription('');
    setFormError('');
    setFormOpen(true);
  }

  function openEditModal(dept) {
    setEditingDept(dept);
    setName(dept.name || '');
    setDescription(dept.description || '');
    setFormError('');
    setFormOpen(true);
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setFormError('Department name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        description: description.trim() || undefined,
      };

      if (editingDept) {
        await api.patch(`/department/${editingDept.id}`, {
          name: trimmedName,
          description: description.trim(),
        });
      } else {
        await api.post('/department', payload);
      }

      setFormOpen(false);
      await fetchDepartments();
    } catch (err) {
      setFormError(err.message || 'Failed to save department.');
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteModal(dept) {
    setDeletingDept(dept);
    setDeleteError('');
  }

  async function handleDeleteConfirm() {
    if (!deletingDept) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/department/${deletingDept.id}`);
      setDeletingDept(null);
      await fetchDepartments();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete department.');
    } finally {
      setDeleting(false);
    }
  }

  if (!canManage) {
    return (
      <div>
        <PageHeader
          title="Departments"
          subtitle="Organize teams and department structure."
        />
        <div className="bg-white border border-[#e2e6ed] rounded-md p-6 text-sm text-[#667085]">
          Department management is restricted to Admin and HR roles.
        </div>
      </div>
    );
  }

  const tableColumns = [
    {
      key: 'id',
      label: 'Code',
      render: (row) => (
        <span className="font-mono text-xs text-[#667085]">
          DEPT-{String(row.id).padStart(3, '0')}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Department Name',
      render: (row) => (
        <span className="font-semibold text-[#111c2d]">{row.name}</span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="text-[#44474e] max-w-md truncate block">
          {row.description || 'No description'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (row) => formatDate(row.created_at),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => openDeleteModal(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#b42318] bg-white border border-red-200 hover:bg-red-50 rounded"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  const withDescriptionCount = departments.filter(
    (d) => d.description && d.description.trim().length > 0
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle="Organize organizational structure and manage department records."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] rounded shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </button>
        }
      />

      {/* Summary Cards matching Stitch layout with real backend counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Departments"
          value={departments.length}
          subtext="Registered units"
          icon={Building2}
        />
        <StatCard
          label="Documented Units"
          value={withDescriptionCount}
          subtext="Departments with description"
          icon={List}
        />
        <StatCard
          label="Showing"
          value={filteredDepartments.length}
          subtext="Matching current filter"
          icon={Search}
        />
      </div>

      {/* Search, Sort & View Toggle Bar matching Stitch */}
      <div className="bg-white border border-[#e2e6ed] p-3 rounded-md shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#75777f] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments..."
            className="w-full h-10 pl-9 pr-3 bg-[#f0f3ff] text-sm text-[#111c2d] rounded placeholder:text-[#75777f] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#0f766e]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="dept-sort"
              className="text-xs font-medium text-[#44474e] whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="dept-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 bg-[#f0f3ff] text-xs font-medium text-[#111c2d] rounded focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

          <div className="flex items-center bg-[#f0f3ff] p-1 rounded">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Grid Layout"
              aria-label="Grid Layout"
              className={`p-1.5 rounded ${
                viewMode === 'grid'
                  ? 'bg-white text-[#111c2d] shadow-sm'
                  : 'text-[#667085] hover:text-[#111c2d]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="Table Layout"
              aria-label="Table Layout"
              className={`p-1.5 rounded ${
                viewMode === 'list'
                  ? 'bg-white text-[#111c2d] shadow-sm'
                  : 'text-[#667085] hover:text-[#111c2d]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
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
            onClick={fetchDepartments}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      {viewMode === 'list' ? (
        <DataTable
          columns={tableColumns}
          data={filteredDepartments}
          loading={loading}
          emptyMessage="No departments found."
        />
      ) : loading ? (
        <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
          Loading departments...
        </div>
      ) : filteredDepartments.length === 0 ? (
        <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
          No departments found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDepartments.map((dept) => (
            <div
              key={dept.id}
              className="bg-white border border-[#e2e6ed] rounded-md shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between p-5 gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#111c2d]">
                      {dept.name}
                    </h3>
                    <span className="text-[11px] font-mono text-[#667085]">
                      DEPT-{String(dept.id).padStart(3, '0')}
                    </span>
                  </div>
                  <StatusBadge status="ACTIVE" />
                </div>

                <p className="text-xs text-[#44474e] line-clamp-2 min-h-[32px]">
                  {dept.description || 'No description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[#e2e6ed] flex items-center justify-between">
                <span className="text-[11px] text-[#667085]">
                  Created {formatDate(dept.created_at)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(dept)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeleteModal(dept)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#b42318] bg-white border border-red-200 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add Department'}
      >
        <form className="space-y-4" onSubmit={handleFormSubmit}>
          {formError && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#b42318]">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="dept-name"
              className="block text-xs font-semibold text-[#111c2d] mb-1.5"
            >
              Department Name
            </label>
            <input
              id="dept-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering"
              className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
            />
          </div>

          <div>
            <label
              htmlFor="dept-desc"
              className="block text-xs font-semibold text-[#111c2d] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="dept-desc"
              rows={3}
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of department responsibilities"
              className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-[#44474e] bg-white border border-[#e2e6ed] hover:bg-[#f7f8fa] rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-60 rounded"
            >
              {submitting
                ? 'Saving...'
                : editingDept
                  ? 'Save Changes'
                  : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingDept)}
        onClose={() => setDeletingDept(null)}
        title="Delete Department"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#b42318]">
              {deleteError}
            </div>
          )}
          <p className="text-sm text-[#44474e]">
            Are you sure you want to delete{' '}
            <strong className="text-[#111c2d]">{deletingDept?.name}</strong>?
            Departments with assigned employees cannot be deleted.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingDept(null)}
              className="px-4 py-2 text-xs font-semibold text-[#44474e] bg-white border border-[#e2e6ed] hover:bg-[#f7f8fa] rounded"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#b42318] hover:bg-red-800 disabled:opacity-60 rounded"
            >
              {deleting ? 'Deleting...' : 'Delete Department'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
