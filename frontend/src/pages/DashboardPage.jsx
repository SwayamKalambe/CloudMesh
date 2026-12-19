import { Boxes, Cloud, DollarSign, Server, Sparkles, TrendingUp } from 'lucide-react'
import CloudChartCard from '../components/CloudChartCard.jsx'
import CloudMetricCard from '../components/CloudMetricCard.jsx'
import EChart from '../components/EChart.jsx'
import { cloudThemes } from '../config/cloudTheme.js'
import { demoProviders } from '../config/demoProviders.js'
import { useCloudResources } from '../hooks/useCloudResources.js'

const spendByProvider = [
  { name: 'AWS', value: 8250, color: cloudThemes.aws.accent },
  { name: 'Google Cloud', value: 4520, color: cloudThemes.gcp.accent },
  { name: 'Azure', value: 4070, color: cloudThemes.azure.accent },
]

const monthlySpend = {
  months: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  aws: [6420, 6810, 7050, 7380, 7910, 8250],
  gcp: [3510, 3720, 3880, 4010, 4300, 4520],
  azure: [3190, 3320, 3510, 3650, 3890, 4070],
}

function usd(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function buildSpendTrendOption() {
  return {
    color: [cloudThemes.aws.accent, cloudThemes.gcp.accent, cloudThemes.azure.accent],
    animationDuration: 700,
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#111b2a',
      borderColor: '#ffffff1a',
      textStyle: { color: '#e2e8f0', fontSize: 11 },
      valueFormatter: usd,
    },
    legend: {
      top: 0,
      right: 4,
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#94a3b8', fontSize: 10 },
    },
    grid: { left: 8, right: 12, top: 38, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: monthlySpend.months,
      axisLine: { lineStyle: { color: '#ffffff12' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#64748b', fontSize: 9, formatter: (value) => `$${value / 1000}k` },
      splitLine: { lineStyle: { color: '#ffffff0b' } },
    },
    series: [
      { name: 'AWS', type: 'line', smooth: true, showSymbol: false, data: monthlySpend.aws, lineStyle: { width: 2.5 }, areaStyle: { opacity: 0.07 } },
      { name: 'Google Cloud', type: 'line', smooth: true, showSymbol: false, data: monthlySpend.gcp, lineStyle: { width: 2.5 }, areaStyle: { opacity: 0.06 } },
      { name: 'Azure', type: 'line', smooth: true, showSymbol: false, data: monthlySpend.azure, lineStyle: { width: 2.5 }, areaStyle: { opacity: 0.06 } },
    ],
  }
}

function buildSpendSplitOption() {
  return {
    color: spendByProvider.map((provider) => provider.color),
    animationDuration: 700,
    tooltip: {
      trigger: 'item',
      backgroundColor: '#111b2a',
      borderColor: '#ffffff1a',
      textStyle: { color: '#e2e8f0', fontSize: 11 },
      formatter: ({ name, value, percent }) => `${name}<br/>${usd(value)} (${percent}%)`,
    },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#94a3b8', fontSize: 10 },
    },
    series: [{
      name: 'Estimated monthly cost',
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['32%', '50%'],
      label: { show: false },
      itemStyle: { borderColor: '#101927', borderWidth: 3, borderRadius: 5 },
      emphasis: { scale: true, scaleSize: 7 },
      data: spendByProvider.map(({ name, value }) => ({ name, value })),
    }],
  }
}

function sumAvailable(values) {
  const available = values.filter((value) => value !== null)
  return available.length ? available.reduce((sum, value) => sum + value, 0) : null
}

function buildUsageOption(awsCounts) {
  const gcpServices = demoProviders.gcp.services
  const azureServices = demoProviders.azure.services
  const sampleCount = (list, pattern) => list.find((service) => pattern.test(service.name))?.count ?? null
  return {
    color: [cloudThemes.aws.accent, cloudThemes.gcp.accent, cloudThemes.azure.accent],
    animationDuration: 700,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#111b2a',
      borderColor: '#ffffff1a',
      textStyle: { color: '#e2e8f0', fontSize: 11 },
      valueFormatter: (value) => value == null ? 'Unavailable' : `${value} resources`,
    },
    legend: {
      top: 0,
      right: 4,
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#94a3b8', fontSize: 10 },
    },
    grid: { left: 8, right: 12, top: 38, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['Compute', 'Storage', 'Databases'],
      axisLine: { lineStyle: { color: '#ffffff12' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 9 },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLabel: { color: '#64748b', fontSize: 9 },
      splitLine: { lineStyle: { color: '#ffffff0b' } },
    },
    series: [
      { name: 'AWS · live', type: 'bar', barMaxWidth: 18, itemStyle: { borderRadius: [4, 4, 0, 0] }, data: [sumAvailable([awsCounts.ec2, awsCounts.ecs, awsCounts.lambda]), sumAvailable([awsCounts.s3, awsCounts.ebs]), awsCounts.rds] },
      { name: 'Google Cloud · sample', type: 'bar', barMaxWidth: 18, itemStyle: { borderRadius: [4, 4, 0, 0] }, data: [sampleCount(gcpServices, /compute engine/i), sampleCount(gcpServices, /cloud storage/i), sampleCount(gcpServices, /cloud sql/i)] },
      { name: 'Azure · sample', type: 'bar', barMaxWidth: 18, itemStyle: { borderRadius: [4, 4, 0, 0] }, data: [sampleCount(azureServices, /virtual machines/i), sampleCount(azureServices, /blob storage/i), sampleCount(azureServices, /azure sql/i)] },
    ],
  }
}

export default function DashboardPage({ token }) {
  const { counts, loading } = useCloudResources(token)
  const awsResourceValues = Object.values(counts).filter((count) => count !== null)
  const awsTotal = awsResourceValues.length === Object.keys(counts).length
    ? awsResourceValues.reduce((sum, count) => sum + count, 0)
    : null
  const spendTotal = spendByProvider.reduce((sum, provider) => sum + provider.value, 0)
  const spendTrendOption = buildSpendTrendOption()
  const spendSplitOption = buildSpendSplitOption()
  const usageOption = buildUsageOption(counts)

  return (
    <div id="overview" className="space-y-9">
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#142033] via-[#101927] to-[#101725] p-6 sm:p-8">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full blur-[100px]" style={{ backgroundColor: `${cloudThemes.gcp.accent}18` }} />
        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />Cloud workspace</div>
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">Your cloud landscape</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Compare estimated spend and resource usage across AWS, Google Cloud, and Azure.</p>
          </div>
          <span className="relative inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/[0.07] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-200"><Sparkles size={12} />Cost data · sample</span>
        </div>
      </section>

      <section aria-label="Cross-cloud cost and usage summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <CloudMetricCard label="Estimated monthly spend" value={usd(spendTotal)} detail="Illustrative sample across 3 clouds" icon={DollarSign} accent="#34d399" />
        <CloudMetricCard label="AWS resources" value={loading ? '—' : awsTotal === null ? 'Partial' : awsTotal.toLocaleString()} detail={`${awsResourceValues.length} of ${Object.keys(counts).length} services available`} icon={Server} accent={cloudThemes.aws.accent} />
        <CloudMetricCard label="Cloud providers" value="3" detail="AWS · Google Cloud · Azure" icon={Cloud} accent={cloudThemes.gcp.accent} />
        <CloudMetricCard label="Cost change" value="+6.8%" detail="Sample month-over-month trend" icon={TrendingUp} accent={cloudThemes.azure.accent} />
      </section>

      <section aria-label="Cloud cost charts" className="grid gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        <CloudChartCard title="Monthly cost trend" subtitle="Illustrative six-month spend by provider" icon={TrendingUp} accent="#34d399">
          <EChart option={spendTrendOption} height={285} />
        </CloudChartCard>
        <CloudChartCard title="Spend by provider" subtitle="Illustrative current-month allocation" icon={DollarSign} accent="#34d399">
          <EChart option={spendSplitOption} height={285} />
        </CloudChartCard>
      </section>

      <CloudChartCard title="Resource usage by provider" subtitle="Resource counts by category · AWS live, GCP and Azure sample" icon={Boxes} accent={cloudThemes.gcp.accent}>
        <EChart option={usageOption} height={260} />
      </CloudChartCard>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/[0.12] bg-amber-300/[0.035] p-4 text-xs leading-5 text-slate-500"><Sparkles size={14} className="mt-0.5 shrink-0 text-amber-300" /><p><span className="font-semibold text-amber-200">Sample billing:</span> Cost values and trends are illustrative because billing integrations are not connected. AWS inventory counts are live; GCP and Azure usage counts are sample data.</p></div>

    </div>
  )
}
