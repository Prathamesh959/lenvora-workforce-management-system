export default function DataTable({
  columns,
  data,
  loading = false,
  emptyMessage = 'No records found.',
  keyField = 'id',
}) {
  if (loading) {
    return (
      <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
        Loading data...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white border border-[#e2e6ed] rounded-md p-8 text-center text-sm text-[#667085]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e2e6ed] rounded-md shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e2e6ed] bg-[#f7f8fa]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#667085]"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e6ed]">
            {data.map((row, rowIndex) => (
              <tr
                key={row[keyField] ?? rowIndex}
                className="hover:bg-[#f9f9ff] transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-sm text-[#111c2d] whitespace-nowrap"
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
