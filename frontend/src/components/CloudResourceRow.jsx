export default function CloudResourceRow({ name, description, count, icon: Icon, accent, onClick }) {
  const Row = onClick ? 'button' : 'div'
  return (
    <Row
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b1220] p-3.5 text-left ${onClick ? 'transition hover:border-white/[0.13] hover:bg-white/[0.025]' : ''}`}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03]" style={{ color: accent }}>
        {Icon && <Icon size={16} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold text-slate-200">{name}</span>
        <span className="mt-1 block truncate text-[10px] text-slate-600">{description}</span>
      </span>
      {count !== undefined && <span className="shrink-0 text-sm font-semibold text-slate-200">{count}</span>}
    </Row>
  )
}
