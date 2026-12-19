import { ArrowRight, Cloud, CloudCog, Server, Sparkles } from 'lucide-react'
import { useCloudResources } from '../hooks/useCloudResources.js'
import { cloudThemes } from '../config/cloudTheme.js'

const providers = [
  {
    id: 'aws', name: cloudThemes.aws.name,
    description: 'Live inventory and CloudWatch metrics for your AWS account.',
    icon: CloudCog,
    color: cloudThemes.aws.accent,
    label: 'Connected provider',
  },
  {
    id: 'gcp', name: cloudThemes.gcp.name, label: 'Sample workspace',
    description: 'Explore a sample cloud operations workspace and service inventory.',
    icon: Cloud,
    color: cloudThemes.gcp.accent,
  },
  {
    id: 'azure', name: cloudThemes.azure.name, label: 'Sample workspace',
    description: 'Preview Azure-style service health, usage, and resource metrics.',
    icon: Cloud,
    color: cloudThemes.azure.accent,
  },
]

export default function DashboardPage({ token, onOpenProvider }) {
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
        <div className="grid gap-4 xl:grid-cols-3">
          {providers.map((provider) => {
            const Icon = provider.icon
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => onOpenProvider(provider.id)}
                className="group relative flex min-h-64 flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#172131] via-[#131a28] to-[#101725] p-5 text-left transition hover:-translate-y-0.5 hover:border-white/[0.16] sm:p-6"
              >
                <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/[0.035] blur-3xl transition group-hover:bg-white/[0.06]" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/[0.1] bg-white/[0.04]" style={{ color: provider.color }}>
                      <Icon size={21} />
                    </div>
                    {provider.id === 'aws'
                      ? <span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-2.5 py-1 text-[10px] font-semibold text-emerald-200">LIVE</span>
                      : <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/15 bg-amber-300/[0.06] px-2.5 py-1 text-[10px] font-semibold text-amber-200"><Sparkles size={11} />SAMPLE</span>}
                  </div>
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: provider.color }}>{provider.label || provider.name}</p>
                  <h3 className="mt-1.5 text-xl font-semibold text-white">{provider.name}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-400">{provider.description}</p>
                </div>
                <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs font-semibold text-slate-300">
                  <span>{provider.id === 'aws' ? 'Open live services' : 'Explore sample workspace'}</span>
                  <ArrowRight size={15} className="transition group-hover:translate-x-1" style={{ color: provider.color }} />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-300/[0.08]" style={{ color: cloudThemes.aws.accent }}>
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
              onClick={() => onOpenProvider('aws')}
              className="inline-flex items-center gap-2 text-xs font-semibold transition hover:brightness-125"
              style={{ color: cloudThemes.aws.accent }}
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
