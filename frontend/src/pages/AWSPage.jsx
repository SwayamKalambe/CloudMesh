import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, Archive, ArrowLeft, ArrowRight, BadgeCheck, Boxes, Database,
  HardDrive, Network, RefreshCw, Server, ShieldCheck, Workflow,
} from 'lucide-react'
import EChart from '../components/EChart.jsx'
import CloudChartCard from '../components/CloudChartCard.jsx'
import CloudMetricCard from '../components/CloudMetricCard.jsx'
import CloudResourceRow from '../components/CloudResourceRow.jsx'
import { apiRequest, getSelectedAwsAccountId, setSelectedAwsAccountId } from '../config/api.js'
import { cloudThemes } from '../config/cloudTheme.js'
import { useCloudResources } from '../hooks/useCloudResources.js'
import { resourceMixOption } from '../utils/chartOptions.js'

const services = [
  { name: 'EC2', detail: 'Instances and status', key: 'ec2', icon: Server },
  { name: 'S3', detail: 'Buckets and regions', key: 's3', icon: Archive },
  { name: 'RDS', detail: 'Database instances', key: 'rds', icon: Database },
  { name: 'VPC', detail: 'Networks and security groups', key: 'vpc', icon: Network },
  { name: 'ECS', detail: 'Clusters, services, and tasks', key: 'ecs', icon: Boxes },
  { name: 'Lambda', detail: 'Functions and invocations', key: 'lambda', icon: Workflow },
  { name: 'EBS', detail: 'Volumes and attachments', key: 'ebs', icon: HardDrive },
]

const awsTheme = cloudThemes.aws

function formatTotal(value, loading) {
  if (loading) return '—'
  return value === null ? 'Partial' : value.toLocaleString()
}

export default function AWSPage({ token, onBack, onOpenCloudWatch, onOpenService }) {
  const { counts, loading, updatedAt, refresh } = useCloudResources(token)
  const [account, setAccount] = useState(null)
  const [accountLoading, setAccountLoading] = useState(true)
  const [accountError, setAccountError] = useState('')
  const [connectedAccounts, setConnectedAccounts] = useState([])
  const [selectedAccountId, setSelectedAccountId] = useState(getSelectedAwsAccountId)
  const [showConnect, setShowConnect] = useState(false)
  const [sourceAccountId, setSourceAccountId] = useState('')
  const [externalId, setExternalId] = useState('')
  const [connectForm, setConnectForm] = useState({ accountName: '', accountId: '', roleArn: '', region: 'ap-south-1' })
  const [connectError, setConnectError] = useState('')
  const [connecting, setConnecting] = useState(false)

  const loadConnectedAccounts = useCallback(async () => {
    try {
      const [accountResult, sourceResult] = await Promise.allSettled([
        apiRequest('/cloud-accounts', { token }),
        apiRequest('/aws/source-identity', { token }),
      ])
      if (accountResult.status !== 'fulfilled') return
      const awsAccounts = accountResult.value.data.cloudAccounts.filter((item) => item.provider === 'aws')
      setConnectedAccounts(awsAccounts)
      if (sourceResult.status === 'fulfilled') setSourceAccountId(sourceResult.value.data.accountId)
      else setAccountError('Backend AWS credentials are unavailable, so a new account cannot be connected yet.')
      const storedId = getSelectedAwsAccountId()
      const activeId = awsAccounts.some((item) => item._id === storedId) ? storedId : (awsAccounts[0]?._id || '')
      setSelectedAccountId(activeId)
      setSelectedAwsAccountId(activeId)
    } catch {
      // The base backend identity can still be used when no role account is registered.
    }
  }, [token])

  useEffect(() => { loadConnectedAccounts() }, [loadConnectedAccounts])

  useEffect(() => {
    let active = true
    apiRequest('/aws/verify', { token })
      .then((result) => { if (active) { setAccount(result.data); setAccountError('') } })
      .catch((error) => { if (active) setAccountError(error.message || 'AWS connection could not be verified.') })
      .finally(() => { if (active) setAccountLoading(false) })
    return () => { active = false }
  }, [token, selectedAccountId])

  useEffect(() => { refresh() }, [selectedAccountId, refresh])

  const beginConnect = () => {
    const nextExternalId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
    setExternalId(nextExternalId)
    setConnectError('')
    setShowConnect(true)
  }

  const connectAccount = async (event) => {
    event.preventDefault()
    setConnecting(true)
    setConnectError('')
    try {
      const result = await apiRequest('/cloud-accounts', {
        token,
        method: 'POST',
        body: JSON.stringify({ provider: 'aws', ...connectForm, externalId }),
      })
      const newAccount = result.data.cloudAccount
      setConnectedAccounts((current) => [newAccount, ...current])
      setSelectedAccountId(newAccount._id)
      setSelectedAwsAccountId(newAccount._id)
      setShowConnect(false)
      setConnectForm({ accountName: '', accountId: '', roleArn: '', region: 'ap-south-1' })
    } catch (error) {
      setConnectError(error.message || 'Could not connect this AWS account.')
    } finally {
      setConnecting(false)
    }
  }

  const trustPolicy = JSON.stringify({
    Version: '2012-10-17',
    Statement: [{
      Effect: 'Allow',
      Principal: { AWS: `arn:aws:iam::${sourceAccountId || 'CLOUDMESH_BACKEND_ACCOUNT_ID'}:root` },
      Action: 'sts:AssumeRole',
      Condition: { StringEquals: { 'sts:ExternalId': externalId || 'GENERATED_EXTERNAL_ID' } },
    }],
  }, null, 2)

  const countValues = Object.values(counts)
  const availableCount = countValues.filter((value) => value !== null).length
  const total = availableCount === countValues.length
    ? countValues.reduce((sum, count) => sum + count, 0)
    : null
  const computeTotal = ['ec2', 'ecs', 'lambda'].reduce((sum, key) => sum + (counts[key] || 0), 0)
  const dataTotal = ['s3', 'rds', 'ebs'].reduce((sum, key) => sum + (counts[key] || 0), 0)
  const networkTotal = counts.vpc
  const chartData = useMemo(
    () => services
      .filter(({ key }) => counts[key] !== null && counts[key] > 0)
      .map(({ name, key }) => ({ name, value: counts[key] })),
    [counts],
  )
  const inventoryOption = resourceMixOption('AWS inventory', chartData)

  return (
    <div className="space-y-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-200"><ArrowLeft size={14} />All cloud providers</button>

      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#111d2c] via-[#111723] to-[#101725] p-6 sm:p-8">
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full blur-[100px]" style={{ backgroundColor: `${awsTheme.accent}16` }} />
        <div className="relative flex flex-col justify-between gap-7 xl:flex-row xl:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />Live account data</div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: awsTheme.muted }}>Provider workspace · AWS</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Amazon Web Services</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Live inventory from your selected AWS account, using the backend identity or a connected IAM role.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-52 rounded-xl border border-white/[0.08] bg-black/15 px-4 py-3">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500"><ShieldCheck size={12} />Connected identity</p>
              <p className="mt-1.5 truncate text-sm font-semibold text-white">{accountLoading ? 'Verifying…' : account?.accountId || 'Not verified'}</p>
              {account?.arn && <p className="mt-1 max-w-60 truncate text-[10px] text-slate-500">{account.arn}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {connectedAccounts.length > 0 && <select aria-label="AWS account" value={selectedAccountId} onChange={(event) => { setSelectedAccountId(event.target.value); setSelectedAwsAccountId(event.target.value) }} className="max-w-48 rounded-xl border border-white/[0.1] bg-[#101927] px-3 py-3 text-xs text-slate-200 outline-none focus:border-orange-300/40">{connectedAccounts.map((item) => <option key={item._id} value={item._id}>{item.accountName} · {item.accountId}</option>)}</select>}
              <button type="button" onClick={beginConnect} className="inline-flex items-center gap-2 rounded-xl border border-orange-200/15 bg-orange-200/[0.07] px-4 py-3 text-xs font-semibold text-orange-100 transition hover:border-orange-200/25 hover:bg-orange-200/[0.12]"><BadgeCheck size={15} />Connect account</button>
            </div>
          </div>
        </div>
        {accountError && <p className="relative mt-4 text-xs text-amber-200/80">{accountError}</p>}
      </section>

      <section aria-label="AWS inventory summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <CloudMetricCard label="Total resources" value={formatTotal(total, loading)} detail={`${availableCount} of ${services.length} services responding`} icon={Server} accent={awsTheme.accent} />
        <CloudMetricCard label="Compute resources" value={loading ? '—' : computeTotal.toLocaleString()} detail="EC2, ECS, and Lambda" icon={Activity} accent={awsTheme.accent} />
        <CloudMetricCard label="Data resources" value={loading ? '—' : dataTotal.toLocaleString()} detail="S3, RDS, and EBS" icon={Database} accent={awsTheme.accent} />
        <CloudMetricCard label="Network resources" value={loading ? '—' : networkTotal === null ? '—' : networkTotal.toLocaleString()} detail="VPCs, subnets, and security groups" icon={Network} accent={awsTheme.accent} />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <CloudChartCard title="Resource mix" subtitle="Live AWS resource count by service" icon={Boxes} accent={awsTheme.accent} action={<button type="button" onClick={refresh} disabled={loading} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[10px] font-medium text-slate-400 transition hover:text-slate-200 disabled:opacity-50"><RefreshCw size={12} className={loading ? 'animate-spin' : ''} />Refresh</button>}>
          {chartData.length > 0
            ? <EChart option={inventoryOption} height={280} />
            : <div className="grid h-[280px] place-items-center text-sm text-slate-500">{loading ? 'Loading AWS inventory…' : 'No resource inventory is available yet.'}</div>}
          <p className="mt-1 text-[10px] text-slate-600">{updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : 'Waiting for inventory data'}</p>
        </CloudChartCard>

        <CloudChartCard title="Service inventory" subtitle="Live AWS resources by service." icon={Boxes} accent={awsTheme.accent} action={<button type="button" onClick={onOpenCloudWatch} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[10px] font-semibold text-slate-300 transition hover:bg-white/[0.07]" style={{ color: awsTheme.muted }}>CloudWatch <ArrowRight size={12} /></button>}>
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map(({ name, detail, key, icon }) => <CloudResourceRow key={key} name={name} description={detail} count={loading ? '…' : counts[key] === null ? '—' : counts[key].toLocaleString()} icon={icon} accent={awsTheme.accent} onClick={() => onOpenService(key)} />)}
          </div>
        </CloudChartCard>
      </section>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs leading-5 text-slate-500"><Activity size={14} className="mt-0.5 shrink-0 text-cyan-300" /><p>CloudWatch charts use AWS basic monitoring periods. Live AWS service data is read using the identity shown above.</p></div>

      {showConnect && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowConnect(false) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="connect-aws-title" className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1522] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-200/70">AWS account connection</p><h2 id="connect-aws-title" className="mt-1 text-xl font-semibold text-white">Connect with an IAM role</h2><p className="mt-2 text-xs leading-5 text-slate-400">CloudMesh uses temporary STS credentials to read inventory. It does not store AWS access keys.</p></div><button type="button" onClick={() => setShowConnect(false)} className="rounded-lg px-2 py-1 text-slate-500 hover:text-white" aria-label="Close">✕</button></div>
          <div className="mt-5 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.04] p-4 text-xs leading-5 text-slate-300"><p className="font-semibold text-cyan-100">1. Create a role in the AWS account you want to connect</p><p className="mt-1">In AWS Console, open IAM → Roles → Create role → Custom trust policy. Use the generated policy below, then attach the AWS managed <span className="font-semibold text-slate-100">ReadOnlyAccess</span> policy. Copy the role ARN from the role’s Summary.</p><p className="mt-2">The CloudMesh backend identity also needs an IAM permission allowing <span className="font-mono text-slate-200">sts:AssumeRole</span> on this role ARN. Add that permission to the IAM user or instance role configured for CloudMesh.</p><p className="mt-2 text-slate-500">Backend AWS account ID to trust: <span className="font-mono text-slate-300">{sourceAccountId || 'Could not verify backend AWS identity'}</span></p></div>
          <label className="mt-4 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Role trust policy</label><pre className="mt-2 max-h-44 overflow-auto rounded-xl border border-white/[0.06] bg-black/25 p-3 text-[10px] leading-4 text-slate-300"><code>{trustPolicy}</code></pre>
          <form onSubmit={connectAccount} className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-slate-400">Account name<input required value={connectForm.accountName} onChange={(event) => setConnectForm({ ...connectForm, accountName: event.target.value })} placeholder="Production" className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-300/40" /></label>
            <label className="text-xs text-slate-400">AWS account ID<input required inputMode="numeric" pattern="[0-9]{12}" value={connectForm.accountId} onChange={(event) => setConnectForm({ ...connectForm, accountId: event.target.value })} placeholder="123456789012" className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-300/40" /></label>
            <label className="text-xs text-slate-400 sm:col-span-2">IAM role ARN<input required value={connectForm.roleArn} onChange={(event) => setConnectForm({ ...connectForm, roleArn: event.target.value })} placeholder="arn:aws:iam::123456789012:role/CloudMeshReadOnly" className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 font-mono text-xs text-white outline-none focus:border-orange-300/40" /></label>
            <label className="text-xs text-slate-400">Default region<input required value={connectForm.region} onChange={(event) => setConnectForm({ ...connectForm, region: event.target.value })} placeholder="ap-south-1" className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-300/40" /></label>
            <div className="flex items-end text-[10px] text-slate-500">External ID is generated and matched during role verification.</div>
            {connectError && <p className="sm:col-span-2 rounded-lg border border-rose-300/10 bg-rose-300/[0.04] p-3 text-xs text-rose-200">{connectError}</p>}
            <div className="mt-1 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setShowConnect(false)} className="rounded-lg border border-white/[0.08] px-4 py-2.5 text-xs text-slate-400 hover:text-white">Cancel</button><button disabled={connecting || !sourceAccountId} className="rounded-lg bg-orange-300 px-4 py-2.5 text-xs font-semibold text-[#20130b] transition hover:bg-orange-200 disabled:opacity-50">{connecting ? 'Verifying role…' : 'Verify and connect'}</button></div>
          </form>
        </section>
      </div>}
    </div>
  )
}
