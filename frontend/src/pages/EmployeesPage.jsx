import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserX,
  Users,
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

function toInputDate(value) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return String(value);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const INITIAL_CREATE_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'EMPLOYEE',
  phone: '',
  designation: '',
  joining_date: '',
  department_id: '',
};

export default function EmployeesPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'HR';

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Add / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(INITIAL_CREATE_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Deactivate / Activate Confirmation Modal
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (canManage) {
        const [empRows, deptRows] = await Promise.all([
          api.get('/employee'),
          api.get('/department'),
        ]);
        setEmployees(Array.isArray(empRows) ? empRows : []);
        setDepartments(Array.isArray(deptRows) ? deptRows : []);
      } else {
        const profile = await api.get('/employee/me');
        setMyProfile(profile || null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load employee records.');
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !query ||
        emp.employee_id?.toLowerCase().includes(query) ||
        emp.designation?.toLowerCase().includes(query) ||
        emp.department_name?.toLowerCase().includes(query) ||
        emp.phone?.toLowerCase().includes(query);

      const matchesDept =
        deptFilter === 'ALL' ||
        String(emp.department_id) === String(deptFilter);

      const matchesStatus =
        statusFilter === 'ALL' || emp.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, deptFilter, statusFilter]);

  function openCreateModal() {
    setEditingEmployee(null);
    setForm({
      ...INITIAL_CREATE_FORM,
      department_id: departments[0]?.id ? String(departments[0].id) : '',
    });
    setFormError('');
    setFormOpen(true);
  }

  function openEditModal(emp) {
    setEditingEmployee(emp);
    setForm({
      ...INITIAL_CREATE_FORM,
      phone: emp.phone || '',
      designation: emp.designation || '',
      joining_date: toInputDate(emp.joining_date),
      department_id: emp.department_id ? String(emp.department_id) : '',
      status: emp.status || 'ACTIVE',
    });
    setFormError('');
    setFormOpen(true);
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (editingEmployee) {
        await api.patch(`/employee/${editingEmployee.id}`, {
          phone: form.phone.trim(),
          designation: form.designation.trim(),
          joining_date: form.joining_date,
          department_id: Number(form.department_id),
          status: form.status,
        });
      } else {
        await api.post('/employee', {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          phone: form.phone.trim(),
          designation: form.designation.trim(),
          joining_date: form.joining_date,
          department_id: Number(form.department_id),
        });
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      setFormError(err.message || 'Failed to save employee.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusToggleConfirm() {
    if (!statusTarget) return;
    setUpdatingStatus(true);
    setStatusError('');
    try {
      const action =
        statusTarget.status === 'ACTIVE' ? 'deactivate' : 'activate';
      await api.patch(`/employee/${statusTarget.id}/${action}`);
      setStatusTarget(null);
      await fetchData();
    } catch (err) {
      setStatusError(err.message || 'Failed to update employee status.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  // Non-Admin/HR view: show their own employee record from GET /api/employee/me
  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Employee Profile"
          subtitle="Your employee record and department assignment."
        />

        {error && (
          <div className="p-4 rounded bg-red-50 border border-red-200 text-sm text-[#b42318]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
            Loading profile...
          </div>
        ) : myProfile ? (
          <div className="bg-white border border-[#e2e6ed] rounded-md shadow-sm p-6 max-w-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#e2e6ed]">
              <div>
                <p className="text-xs font-mono text-[#667085]">
                  {myProfile.employee_id}
                </p>
                <h2 className="text-lg font-semibold text-[#111c2d] mt-0.5">
                  {myProfile.designation}
                </h2>
              </div>
              <StatusBadge status={myProfile.status} />
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#667085]">Email</dt>
                <dd className="text-[#111c2d] mt-0.5">{user?.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#667085]">Phone</dt>
                <dd className="text-[#111c2d] mt-0.5">{myProfile.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#667085]">
                  Joining Date
                </dt>
                <dd className="text-[#111c2d] mt-0.5">
                  {formatDate(myProfile.joining_date)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#667085]">
                  Department ID
                </dt>
                <dd className="text-[#111c2d] mt-0.5">
                  {myProfile.department_id}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>
    );
  }

  const activeCount = employees.filter((e) => e.status === 'ACTIVE').length;
  const inactiveCount = employees.filter((e) => e.status === 'INACTIVE').length;

  const columns = [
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
      key: 'designation',
      label: 'Designation',
      render: (row) => (
        <span className="font-medium text-[#111c2d]">{row.designation}</span>
      ),
    },
    {
      key: 'department_name',
      label: 'Department',
      render: (row) => row.department_name || '-',
    },
    { key: 'phone', label: 'Phone' },
    {
      key: 'joining_date',
      label: 'Joining Date',
      render: (row) => formatDate(row.joining_date),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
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
            onClick={() => {
              setStatusTarget(row);
              setStatusError('');
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border ${
              row.status === 'ACTIVE'
                ? 'text-[#b42318] bg-white border-red-200 hover:bg-red-50'
                : 'text-[#0f766e] bg-white border-teal-200 hover:bg-teal-50'
            }`}
          >
            {row.status === 'ACTIVE' ? (
              <>
                <UserX className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </>
            ) : (
              <>
                <UserCheck className="w-3.5 h-3.5" />
                <span>Activate</span>
              </>
            )}
          </button>
        </div>
      ),
    },
  ];

  const allowedRoles =
    user?.role === 'ADMIN'
      ? ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN']
      : ['EMPLOYEE', 'MANAGER'];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        subtitle="Manage employee records, designations, and departmental assignments."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] rounded shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Employee</span>
          </button>
        }
      />

      {/* Summary Metrics Row matching Stitch layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Employees"
          value={employees.length}
          subtext={`Across ${departments.length} departments`}
          icon={Users}
        />
        <StatCard
          label="Active Staff"
          value={activeCount}
          subtext="Currently active"
          icon={CheckCircle2}
        />
        <StatCard
          label="Inactive Staff"
          value={inactiveCount}
          subtext="Deactivated accounts"
          icon={UserX}
        />
        <StatCard
          label="Departments"
          value={departments.length}
          subtext="Available teams"
          icon={Building2}
        />
      </div>

      {/* Filter Toolbar matching Stitch */}
      <div className="bg-white border border-[#e2e6ed] rounded-md p-3 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#75777f] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by employee ID, designation, department, or phone..."
            className="w-full h-10 pl-9 pr-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] placeholder:text-[#75777f] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#0f766e]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="h-10 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-10 px-3 bg-[#f7f8fa] border border-[#e2e6ed] rounded text-sm text-[#111c2d] focus:outline-none focus:ring-1 focus:ring-[#0f766e]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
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
            onClick={fetchData}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={filteredEmployees}
        loading={loading}
        emptyMessage="No employees match your current filters."
      />

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingEmployee
            ? `Edit Employee (${editingEmployee.employee_id})`
            : 'Add Employee'
        }
      >
        <form className="space-y-4" onSubmit={handleFormSubmit}>
          {formError && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#b42318]">
              {formError}
            </div>
          )}

          {!editingEmployee && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Sharma"
                  className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@company.com"
                  className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Min 8 characters"
                  className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                >
                  {allowedRoles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                Designation
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.designation}
                onChange={(e) =>
                  setForm({ ...form, designation: e.target.value })
                }
                placeholder="Software Engineer"
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                Phone
              </label>
              <input
                type="text"
                required
                minLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="9876543210"
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                Department
              </label>
              <select
                required
                value={form.department_id}
                onChange={(e) =>
                  setForm({ ...form, department_id: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              >
                <option value="" disabled>
                  Select department
                </option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                Joining Date
              </label>
              <input
                type="date"
                required
                value={form.joining_date}
                onChange={(e) =>
                  setForm({ ...form, joining_date: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
              />
            </div>

            {editingEmployee && (
              <div>
                <label className="block text-xs font-semibold text-[#111c2d] mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#e2e6ed] rounded focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            )}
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
                : editingEmployee
                  ? 'Save Changes'
                  : 'Create Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Activate / Deactivate Confirmation Modal */}
      <Modal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={
          statusTarget?.status === 'ACTIVE'
            ? 'Deactivate Employee'
            : 'Activate Employee'
        }
      >
        <div className="space-y-4">
          {statusError && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#b42318]">
              {statusError}
            </div>
          )}
          <p className="text-sm text-[#44474e]">
            Are you sure you want to{' '}
            {statusTarget?.status === 'ACTIVE' ? 'deactivate' : 'activate'}{' '}
            <strong className="text-[#111c2d]">
              {statusTarget?.employee_id}
            </strong>{' '}
            ({statusTarget?.designation})?
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusTarget(null)}
              className="px-4 py-2 text-xs font-semibold text-[#44474e] bg-white border border-[#e2e6ed] hover:bg-[#f7f8fa] rounded"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStatusToggleConfirm}
              disabled={updatingStatus}
              className={`px-4 py-2 text-xs font-semibold text-white rounded disabled:opacity-60 ${
                statusTarget?.status === 'ACTIVE'
                  ? 'bg-[#b42318] hover:bg-red-800'
                  : 'bg-[#0f766e] hover:bg-teal-800'
              }`}
            >
              {updatingStatus
                ? 'Updating...'
                : statusTarget?.status === 'ACTIVE'
                  ? 'Deactivate'
                  : 'Activate'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
