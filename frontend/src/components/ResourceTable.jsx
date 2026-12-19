import { Search } from 'lucide-react'

export function StatusBadge({ value }) {
  const normalized = String(value || '').toLowerCase()
  const tone = ['running', 'available', 'active', 'healthy'].includes(normalized)
    ? 'border-emerald-300/15 bg-emerald-300/[0.08] text-emerald-300'
    : ['stopped', 'inactive', 'deleted', 'failed'].includes(normalized)
      ? 'border-rose-300/15 bg-rose-300/[0.08] text-rose-300'
      : 'border-slate-300/10 bg-white/[0.04] text-slate-400'

  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize ${tone}`}>{value || 'Unknown'}</span>
}

export default function ResourceTable({ rows, columns, search, onSearch, emptyMessage }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101927]">
      <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">{rows.length.toLocaleString()} resource{rows.length === 1 ? '' : 's'}</p>
        <label className="relative block w-full sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Filter resources" className="w-full rounded-lg border border-white/[0.08] bg-[#0b1220] py-2 pl-9 pr-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" />
        </label>
      </div>
      {rows.length === 0 ? (
        <div className="grid min-h-44 place-items-center px-6 text-center"><p className="text-sm text-slate-500">{emptyMessage}</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead><tr className="border-b border-white/[0.06] bg-white/[0.015]">{columns.map((column) => <th key={column.key} className="whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">{column.label}</th>)}</tr></thead>
            <tbody>{rows.map((row, index) => <tr key={row.id || row.instanceId || row.bucketName || row.volumeId || row.functionArn || row.groupId || row.subnetId || row.taskArn || `${row.serviceArn || row.vpcId}-${index}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">{columns.map((column) => <td key={column.key} className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-300">{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
