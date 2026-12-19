export default function ResourceCard({ title, value, description, icon: Icon, loading, accent }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101927] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.13] hover:bg-[#131e2e]">
      <div className={`absolute -right-8 -top-10 h-28 w-28 rounded-full blur-3xl ${accent}`} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="mt-4 text-[2rem] font-semibold leading-none tracking-tight text-slate-100">
            {loading && value === null ? <span className="inline-block h-8 w-12 animate-pulse rounded-md bg-white/[0.08]" /> : value === null ? '—' : value.toLocaleString()}
          </p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-slate-300"><Icon size={18} strokeWidth={1.8} /></span>
      </div>
      <p className="relative mt-4 text-xs text-slate-500">{loading ? 'Updating inventory…' : value === null ? 'Data unavailable' : description}</p>
    </article>
  )
}
