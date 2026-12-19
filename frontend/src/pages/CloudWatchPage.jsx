import { useState } from 'react'
import { ArrowLeft, Cloud, Info } from 'lucide-react'
import MetricCharts from '../components/MetricCharts.jsx'
import S3MetricCharts from '../components/S3MetricCharts.jsx'
import { useEC2Metrics } from '../hooks/useEC2Metrics.js'
import { useS3Metrics } from '../hooks/useS3Metrics.js'

function EC2MetricsPanel({ token, periodSeconds, refreshSeconds }) {
  const metrics = useEC2Metrics(token, { periodSeconds, refreshSeconds })
  return <MetricCharts {...metrics} periodSeconds={periodSeconds} refreshSeconds={refreshSeconds} />
}

function S3MetricsPanel({ token }) {
  const metrics = useS3Metrics(token)
  return <S3MetricCharts {...metrics} />
}

export default function CloudWatchPage({ token, onBack }) {
  const [service, setService] = useState('ec2')

  return (
    <div className="space-y-7">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-200"><ArrowLeft size={14} />AWS services</button>
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-cyan-300"><Cloud size={14} />Amazon Web Services</div>
        <h1 className="text-3xl font-semibold tracking-tight text-white">CloudWatch metrics</h1>
        <p className="mt-2 text-sm text-slate-500">Choose a service to inspect its available metrics.</p>
      </div>

      <div className="flex w-fit gap-1 rounded-xl border border-white/[0.07] bg-[#0b1220] p-1" role="tablist" aria-label="CloudWatch service">
        <button type="button" role="tab" aria-selected={service === 'ec2'} onClick={() => setService('ec2')} className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${service === 'ec2' ? 'bg-cyan-300/[0.12] text-cyan-200' : 'text-slate-500 hover:text-slate-200'}`}>EC2</button>
        <button type="button" role="tab" aria-selected={service === 's3'} onClick={() => setService('s3')} className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${service === 's3' ? 'bg-violet-300/[0.12] text-violet-200' : 'text-slate-500 hover:text-slate-200'}`}>S3</button>
      </div>

      {service === 'ec2' && <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs leading-5 text-slate-500"><Info size={14} className="mt-0.5 shrink-0 text-cyan-300" /><p>CloudMesh requests metrics every five minutes,.</p></div>}
      {service === 'ec2' ? <EC2MetricsPanel token={token} periodSeconds={300} refreshSeconds={300} /> : <S3MetricsPanel token={token} />}

      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs leading-5 text-slate-500">
        <Info size={14} className="mt-0.5 shrink-0 text-slate-500" />
        <p><span className="font-semibold text-slate-400">Future scope:</span> CloudWatch metrics for RDS, Lambda, ECS, and EBS will be added in later steps.</p>
      </div>
    </div>
  )
}
