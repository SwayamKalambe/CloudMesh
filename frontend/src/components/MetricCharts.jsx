import { Activity, ArrowDownToLine, ArrowUpFromLine, BarChart3 } from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'

const axisProps = {
  tick: { fill: '#64748b', fontSize: 10 },
  axisLine: false,
  tickLine: false,
}

function ChartEmptyState({ children }) {
  return (
    <div className="grid h-60 place-items-center rounded-xl border border-dashed border-white/[0.09] bg-white/[0.015] px-6 text-center">
      <div><BarChart3 size={22} className="mx-auto mb-3 text-slate-600" /><p className="text-sm font-medium text-slate-400">{children}</p></div>
    </div>
  )
}

export default function MetricCharts({ instances, selectedInstanceId, onSelectInstance, metrics, loading, error, periodSeconds = 300, refreshSeconds = 30 }) {
  const pointsByTime = new Map()
  for (const metric of metrics || []) {
    for (const point of metric.dataPoints || []) {
      const timestamp = new Date(point.timestamp).getTime()
      const current = pointsByTime.get(timestamp) || {
        timestamp,
        time: new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      if (metric.metricName === 'CPUUtilization') current.cpu = point.average
      if (metric.metricName === 'NetworkIn') current.networkIn = (point.average || 0) / (1024 * 1024)
      if (metric.metricName === 'NetworkOut') current.networkOut = (point.average || 0) / (1024 * 1024)
      pointsByTime.set(timestamp, current)
    }
  }
  const chartData = [...pointsByTime.values()].sort((a, b) => a.timestamp - b.timestamp)

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5 sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100"><Activity size={16} className="text-cyan-300" />EC2 performance</div>
          <p className="mt-1 text-xs text-slate-500">CloudWatch averages · past hour · {periodSeconds / 60} minute periods · refreshes every {refreshSeconds}s</p>
        </div>
        {instances.length > 0 && (
          <select value={selectedInstanceId} onChange={(event) => onSelectInstance(event.target.value)} className="max-w-full rounded-lg border border-white/[0.1] bg-[#0b1220] px-3 py-2 text-xs text-slate-300 outline-none focus:border-cyan-400/60">
            {instances.map((instance) => <option key={instance.instanceId} value={instance.instanceId}>{instance.instanceId}</option>)}
          </select>
        )}
      </div>
      {loading ? (
        <div className="grid h-60 animate-pulse place-items-center rounded-xl bg-white/[0.025] text-xs text-slate-500">Loading CloudWatch metrics…</div>
      ) : error ? (
        <ChartEmptyState>{error}</ChartEmptyState>
      ) : instances.length === 0 ? (
        <ChartEmptyState>No EC2 instances are available for metrics yet.</ChartEmptyState>
      ) : chartData.length === 0 ? (
        <ChartEmptyState>No CloudWatch datapoints are available for this instance yet.</ChartEmptyState>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="min-w-0 rounded-xl bg-[#0b1220] px-3 pt-4">
            <div className="mb-2 flex items-center gap-2 px-2 text-xs font-medium text-slate-400"><span className="h-2 w-2 rounded-full bg-cyan-300" />CPU utilization <span className="ml-auto text-slate-600">%</span></div>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <defs><linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.26} /><stop offset="95%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#ffffff0b" vertical={false} />
                <XAxis dataKey="time" {...axisProps} minTickGap={28} />
                <YAxis {...axisProps} domain={[0, 'auto']} />
                <Tooltip contentStyle={{ background: '#111b2a', border: '1px solid #ffffff18', borderRadius: 10, color: '#e2e8f0', fontSize: 12 }} />
                <Area type="monotone" dataKey="cpu" name="CPU" stroke="#22d3ee" strokeWidth={2} fill="url(#cpuFill)" connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="min-w-0 rounded-xl bg-[#0b1220] px-3 pt-4">
            <div className="mb-2 flex items-center gap-2 px-2 text-xs font-medium text-slate-400"><ArrowDownToLine size={13} className="text-violet-300" />Network traffic <span className="ml-auto text-slate-600">MiB / 5 min</span></div>
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="#ffffff0b" vertical={false} />
                <XAxis dataKey="time" {...axisProps} minTickGap={28} />
                <YAxis {...axisProps} />
                <Tooltip contentStyle={{ background: '#111b2a', border: '1px solid #ffffff18', borderRadius: 10, color: '#e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="networkIn" name="Inbound" stroke="#a78bfa" strokeWidth={2} dot={false} connectNulls />
                <Line type="monotone" dataKey="networkOut" name="Outbound" stroke="#34d399" strokeWidth={2} dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-5 pb-3 text-[10px] text-slate-500"><span className="flex items-center gap-1"><ArrowDownToLine size={11} className="text-violet-300" />Inbound</span><span className="flex items-center gap-1"><ArrowUpFromLine size={11} className="text-emerald-300" />Outbound</span></div>
          </div>
        </div>
      )}
    </section>
  )
}
