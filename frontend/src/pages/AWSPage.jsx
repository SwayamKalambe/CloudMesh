import {
  Activity, Archive, ArrowLeft, ArrowRight, Boxes, Database,
  HardDrive, Network, Server, Workflow,
} from 'lucide-react'
import { useCloudResources } from '../hooks/useCloudResources.js'

const services = [
  { name: 'EC2', detail: 'Instances and status', key: 'ec2', icon: Server, tone: 'text-cyan-300 bg-cyan-300/[0.08]' },
  { name: 'S3', detail: 'Buckets and regions', key: 's3', icon: Archive, tone: 'text-violet-300 bg-violet-300/[0.08]' },
  { name: 'RDS', detail: 'Database instances', key: 'rds', icon: Database, tone: 'text-blue-300 bg-blue-300/[0.08]' },
  { name: 'VPC', detail: 'Networks and security groups', key: 'vpc', icon: Network, tone: 'text-emerald-300 bg-emerald-300/[0.08]' },
  { name: 'ECS', detail: 'Clusters, services, and tasks', key: 'ecs', icon: Boxes, tone: 'text-orange-300 bg-orange-300/[0.08]' },
  { name: 'Lambda', detail: 'Functions and invocations', key: 'lambda', icon: Workflow, tone: 'text-amber-300 bg-amber-300/[0.08]' },
  { name: 'EBS', detail: 'Volumes and attachments', key: 'ebs', icon: HardDrive, tone: 'text-pink-300 bg-pink-300/[0.08]' },
]

export default function AWSPage({ token, onBack, onOpenCloudWatch, onOpenService }) {
  const { counts, loading } = useCloudResources(token)

  return (
    <div className="space-y-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-200"><ArrowLeft size={14} />All cloud providers</button>
      <section className="relative overflow-hidden rounded-3xl border border-orange-300/[0.13] bg-gradient-to-br from-[#211b19] via-[#150b15] to-[#101725] p-6 sm:p-8">
        <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full bg-orange-400/[0.08] blur-3xl" />
        <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-200/70">Provider workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Amazon Web Services</h1><p className="mt-2 text-sm text-slate-400">Services available in the AWS region configured on your backend.</p></div>
          <div className="rounded-xl border border-white/[0.08] bg-black/15 px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">Inventory total</p><p className="mt-1 text-2xl font-semibold text-white">{loading ? '—' : Object.values(counts).every((value) => value !== null) ? Object.values(counts).reduce((sum, count) => sum + count, 0).toLocaleString() : 'Partial'}</p></div>
        </div>
      </section>

      <section aria-labelledby="aws-services-heading">
        <div className="mb-4"><h2 id="aws-services-heading" className="text-lg font-semibold text-white">AWS services</h2><p className="mt-1 text-xs text-slate-500">Select CloudWatch to view EC2 performance metrics.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {services.map(({ name, detail, key, icon: Icon, tone }) => (
            <button key={key} type="button" onClick={() => onOpenService(key)} className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5 text-left transition hover:border-white/[0.12] hover:bg-white/[0.02]">
              <div className="flex items-start justify-between gap-3">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></div>
                <span className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-xs font-semibold text-slate-300">{loading ? '…' : counts[key] === null ? 'Unavailable' : counts[key].toLocaleString()}</span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-100">{name}</h3>
              <p className="mt-1 text-xs text-slate-500">{detail}</p>
            </button>
          ))}
          <button type="button" onClick={onOpenCloudWatch} className="group rounded-2xl border border-cyan-300/[0.16] bg-gradient-to-br from-cyan-300/[0.07] to-[#101927] p-5 text-left transition hover:border-cyan-300/30 hover:from-cyan-300/[0.1]">
            <div className="flex items-start justify-between gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/[0.1] text-cyan-200"><Activity size={18} /></div><ArrowRight size={16} className="mt-1 text-slate-600 transition group-hover:translate-x-1 group-hover:text-cyan-200" /></div>
            <h3 className="mt-5 text-base font-semibold text-slate-100">CloudWatch</h3><p className="mt-1 text-xs text-slate-500">CPU and network metrics for EC2</p>
            <p className="mt-4 text-xs font-semibold text-cyan-300">Open metrics <ArrowRight size={12} className="ml-1 inline" /></p>
          </button>
        </div>
      </section>
    </div>
  )
}
