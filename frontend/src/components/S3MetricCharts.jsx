import { useMemo } from 'react'
import { Archive, Boxes, Database, Info } from 'lucide-react'
import EChart from './EChart.jsx'

export default function S3MetricCharts({ buckets, selectedBucket, onSelectBucket, region, metrics, loading, error }) {
  const chartData = useMemo(() => {
    const points = new Map()
    for (const metric of metrics) {
      for (const point of metric.dataPoints || []) {
        const timestamp = new Date(point.timestamp).getTime()
        const entry = points.get(timestamp) || {
          timestamp,
          date: new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
          storageBytes: 0,
        }
        if (metric.metricName === 'BucketSizeBytes') entry.storageBytes += point.average || 0
        if (metric.metricName === 'NumberOfObjects') entry.objectCount = point.average
        points.set(timestamp, entry)
      }
    }
    return [...points.values()]
      .map((point) => ({ ...point, storageGiB: point.storageBytes / (1024 ** 3) }))
      .sort((left, right) => left.timestamp - right.timestamp)
  }, [metrics])

  const latestPoint = chartData.at(-1)
  const showEmpty = !loading && !error && buckets.length > 0 && chartData.length === 0
  const axisStyle = {
    axisLine: { lineStyle: { color: '#ffffff12' } },
    axisTick: { show: false },
    axisLabel: { color: '#64748b', fontSize: 9, hideOverlap: true },
  }
  const tooltipStyle = {
    trigger: 'axis',
    backgroundColor: '#111b2a',
    borderColor: '#ffffff1a',
    textStyle: { color: '#e2e8f0', fontSize: 11 },
  }
  const storageOption = {
    color: ['#a78bfa'],
    tooltip: { ...tooltipStyle, valueFormatter: (value) => `${Number(value).toFixed(2)} GiB` },
    grid: { left: 8, right: 12, top: 14, bottom: 8, containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: chartData.map((point) => point.date), ...axisStyle },
    yAxis: { type: 'value', axisLabel: axisStyle.axisLabel, splitLine: { lineStyle: { color: '#ffffff0b' } } },
    series: [{ name: 'Bucket size', type: 'line', smooth: true, showSymbol: false, connectNulls: true, data: chartData.map((point) => point.storageGiB), lineStyle: { width: 2.5 }, areaStyle: { opacity: 0.12 } }],
  }
  const objectsOption = {
    color: ['#34d399'],
    tooltip: { ...tooltipStyle, valueFormatter: (value) => Math.round(value).toLocaleString() },
    grid: { left: 8, right: 12, top: 14, bottom: 8, containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: chartData.map((point) => point.date), ...axisStyle },
    yAxis: { type: 'value', axisLabel: axisStyle.axisLabel, splitLine: { lineStyle: { color: '#ffffff0b' } } },
    series: [{ name: 'Objects', type: 'line', smooth: true, showSymbol: false, connectNulls: true, data: chartData.map((point) => point.objectCount ?? null), lineStyle: { width: 2.5 }, areaStyle: { opacity: 0.08 } }],
  }

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101927] p-5 sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><div className="flex items-center gap-2 text-sm font-semibold text-slate-100"><Archive size={16} className="text-violet-300" />S3 bucket metrics</div><p className="mt-1 text-xs text-slate-500">Daily storage metrics from CloudWatch</p></div>
        {buckets.length > 0 && <select value={selectedBucket} onChange={(event) => onSelectBucket(event.target.value)} className="max-w-full rounded-lg border border-white/[0.1] bg-[#0b1220] px-3 py-2 text-xs text-slate-300 outline-none focus:border-violet-300/60">{buckets.map((bucket) => <option key={bucket.bucketName} value={bucket.bucketName}>{bucket.bucketName}</option>)}</select>}
      </div>

      {error ? (
        <div className="grid h-48 place-items-center rounded-xl border border-dashed border-white/[0.09] px-6 text-center text-sm text-slate-400">{error}</div>
      ) : loading ? (
        <div className="grid h-48 animate-pulse place-items-center rounded-xl bg-white/[0.025] text-xs text-slate-500">Loading S3 metrics…</div>
      ) : buckets.length === 0 ? (
        <div className="grid h-48 place-items-center rounded-xl border border-dashed border-white/[0.09] px-6 text-center"><div><Archive size={21} className="mx-auto mb-3 text-slate-600" /><p className="text-sm font-medium text-slate-400">No S3 buckets are available.</p></div></div>
      ) : showEmpty ? (
        <div className="grid h-48 place-items-center rounded-xl border border-dashed border-white/[0.09] px-6 text-center"><div><Database size={21} className="mx-auto mb-3 text-slate-600" /><p className="text-sm font-medium text-slate-400">No storage metrics are available yet.</p><p className="mt-1 text-xs text-slate-600">S3 storage metrics are reported daily and may take time to appear.</p></div></div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Bucket size</p><p className="mt-1.5 text-lg font-semibold text-slate-100">{latestPoint ? `${latestPoint.storageGiB.toFixed(2)} GiB` : '—'}</p></div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] px-4 py-3"><p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600"><Boxes size={11} />Objects</p><p className="mt-1.5 text-lg font-semibold text-slate-100">{latestPoint?.objectCount === undefined ? '—' : Math.round(latestPoint.objectCount).toLocaleString()}</p></div>
            {region && <div className="rounded-xl border border-white/[0.06] bg-[#0b1220] px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Bucket region</p><p className="mt-1.5 text-lg font-semibold text-slate-100">{region}</p></div>}
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <div className="min-w-0 rounded-xl bg-[#0b1220] px-3 pt-4"><div className="mb-2 px-2 text-xs font-medium text-slate-400">Bucket size <span className="text-slate-600">GiB</span></div>
              <EChart option={storageOption} height={210} />
            </div>
            <div className="min-w-0 rounded-xl bg-[#0b1220] px-3 pt-4"><div className="mb-2 px-2 text-xs font-medium text-slate-400">Object count</div>
              <EChart option={objectsOption} height={210} />
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-slate-600"><Info size={13} className="mt-0.5 shrink-0" /><p>Storage metrics update once per day. Request metrics are outside this view.</p></div>
        </>
      )}
    </section>
  )
}
