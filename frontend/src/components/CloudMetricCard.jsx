export default function CloudMetricCard({ label, value, detail, icon: Icon, accent }) {
  return (
    <article className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035]" style={{ color: accent }}><Icon size={16} /></span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-white">{value}</p>
      <p className="mt-2 text-[11px] text-slate-500">{detail}</p>
    </article>
  )
}
