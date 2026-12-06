const STATUS_STYLES = {
  APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PRESENT: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  LATE: 'bg-amber-50 text-amber-800 border-amber-200',
  HALF_DAY: 'bg-amber-50 text-amber-800 border-amber-200',
  REJECTED: 'bg-red-50 text-red-800 border-red-200',
  ABSENT: 'bg-red-50 text-red-800 border-red-200',
  INACTIVE: 'bg-red-50 text-red-800 border-red-200',
  ADMIN: 'bg-[#f0f3ff] text-[#172b4d] border-[#c5c6cf]',
  HR: 'bg-[#f0f3ff] text-[#172b4d] border-[#c5c6cf]',
  MANAGER: 'bg-teal-50 text-[#0f766e] border-teal-200',
  EMPLOYEE: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const style =
    STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold uppercase tracking-wide ${style}`}
    >
      {status}
    </span>
  );
}
