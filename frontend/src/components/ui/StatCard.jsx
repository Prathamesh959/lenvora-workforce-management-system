export default function StatCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="bg-white border border-[#e2e6ed] rounded-md p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
            {label}
          </p>
          <p className="text-2xl font-bold text-[#111c2d] mt-2">{value}</p>
          {subtext && (
            <p className="text-xs text-[#667085] mt-1">{subtext}</p>
          )}
        </div>
        {Icon && (
          <div className="p-2.5 rounded bg-[#f0f3ff] text-[#172b4d]">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
