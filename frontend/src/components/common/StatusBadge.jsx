import React from "react";

export default function StatusBadge({ status, label }) {
  const normalized = (status || "").toLowerCase();

  const styles = {
    present: "bg-emerald-50 text-emerald-800 border-emerald-200",
    approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    late: "bg-amber-50 text-amber-800 border-amber-200",
    absent: "bg-rose-50 text-rose-800 border-rose-200",
    rejected: "bg-rose-50 text-rose-800 border-rose-200",
    neutral: "bg-[#F7F8FA] text-[#667085] border-[#E2E6ED]",
  };

  const currentStyle = styles[normalized] || styles.neutral;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${currentStyle}`}
    >
      {label || status}
    </span>
  );
}
