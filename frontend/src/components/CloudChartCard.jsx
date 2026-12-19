export default function CloudChartCard({ title, subtitle, icon: Icon, accent, action, children, className = '' }) {
  return (
    <article className={`rounded-2xl border border-white/[0.07] bg-[#101927] p-5 sm:p-6 ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            {Icon && <Icon size={16} style={{ color: accent }} />}{title}
          </div>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </article>
  )
}
