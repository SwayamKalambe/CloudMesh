import { ArrowRight, Cloud, CloudCog, Globe2, Server } from 'lucide-react'
import { useCloudResources } from '../hooks/useCloudResources.js'

export default function DashboardPage({ token, onOpenAWS }) {
  const { counts, loading } = useCloudResources(token)
  const values = Object.values(counts).filter((count) => count !== null)
  const total = values.length === Object.keys(counts).length
    ? values.reduce((sum, count) => sum + count, 0)
    : null

  return (
    <div id="overview" className="space-y-9">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />Cloud workspace</div>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">Your cloud landscape</h1>
        <p className="mt-2 text-sm text-slate-500">Choose a provider to explore its monitored services and resource data.</p>
      </div>

      <section aria-labelledby="providers-heading">
        <div className="mb-4"><h2 id="providers-heading" className="text-lg font-semibold text-white">Cloud providers</h2><p className="mt-1 text-xs text-slate-500">Provider-specific services stay organized as your workspace grows.</p></div>
        <div className="grid gap-4 xl:grid-cols-2">
          <button type="button" onClick={onOpenAWS} className="group relative overflow-hidden rounded-3xl border border-orange-300/[0.18] bg-gradient-to-br from-[#241b17] via-[#171b24] to-[#101725] p-6 text-left transition hover:-translate-y-0.5 hover:border-orange-300/30 sm:p-8">
            <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-orange-400/[0.08] blur-3xl transition group-hover:bg-orange-400/[0.13]" />
            <div className="relative flex flex-col justify-between gap-10 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-orange-300/15 bg-orange-300/[0.09] text-orange-300"><CloudCog size={23} /></div>
                  <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-200/70">Connected provider</p><h3 className="mt-1 text-2xl font-semibold text-white">Amazon Web Services</h3></div>
                </div>
                <p className="mt-5 max-w-lg text-sm leading-6 text-slate-400">Browse infrastructure and usage information from the AWS region configured for CloudMesh.</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-sm font-semibold text-orange-200">Open AWS <ArrowRight size={16} className="transition group-hover:translate-x-1" /></div>
            </div>
          </button>

          <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#101927] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-slate-500"><Globe2 size={22} /></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">Planned provider</p><h3 className="mt-1 text-2xl font-semibold text-slate-400">Google Cloud</h3></div>
            </div>
            <p className="mt-5 max-w-lg text-sm leading-6 text-slate-600">Couldn't setup GCP because of Payment issue from google server side :/</p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-xs font-medium text-slate-500"><Cloud size={13} />Coming later</span>
          </div>
        </div>
      </section>

      <section>
        <div className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/[0.08] text-cyan-300">
              <Server size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">AWS resource inventory</p>
              <p className="mt-1 text-xs text-slate-500">Live count from monitored services</p>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-white">
              {loading ? '—' : total === null ? 'Partial' : total.toLocaleString()}
            </p>
            <button
              type="button"
              onClick={onOpenAWS}
              className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              Explore AWS <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-5 h-px bg-white/[0.06]" />
          <p className="mt-4 text-xs text-slate-600">
            {values.length} of {Object.keys(counts).length} service counts available
          </p>
        </div>
      </section>
    </div>
  )
}
