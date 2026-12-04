import React from "react";

export default function MetricCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
}) {
  const changeStyles = {
    positive: "text-emerald-700 bg-emerald-50 border-emerald-200",
    negative: "text-rose-700 bg-rose-50 border-rose-200",
    neutral: "text-slate-600 bg-slate-50 border-slate-200",
  };

  return (
    <div className="bg-white border border-[#E2E6ED] rounded-lg p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
          {title}
        </span>
        {Icon && (
          <div className="p-2 bg-[#F7F8FA] border border-[#E2E6ED] rounded-md text-[#172B4D]">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-2xl font-bold tracking-tight text-[#172033] font-mono">
          {value}
        </div>
        {change && (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-md border ${
              changeStyles[changeType] || changeStyles.neutral
            }`}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
