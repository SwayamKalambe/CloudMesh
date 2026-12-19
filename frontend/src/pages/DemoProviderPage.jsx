import { useEffect, useState } from 'react'
import {
  ArrowLeft, BadgeCheck, Boxes, Info, Link2, Sparkles,
} from 'lucide-react'
import EChart from '../components/EChart.jsx'
import CloudChartCard from '../components/CloudChartCard.jsx'
import CloudMetricCard from '../components/CloudMetricCard.jsx'
import CloudResourceRow from '../components/CloudResourceRow.jsx'
import { demoProviders } from '../config/demoProviders.js'
import { cloudThemes } from '../config/cloudTheme.js'
import { apiRequest, getSelectedCloudAccountId, setSelectedCloudAccountId } from '../config/api.js'
import { resourceMixOption } from '../utils/chartOptions.js'

export default function DemoProviderPage({ providerKey, token, onBack }) {
  const theme = cloudThemes[providerKey]
  const provider = { ...demoProviders[providerKey], name: theme.name, shortName: theme.shortName, color: theme.accent }
  const [accounts, setAccounts] = useState([])
  const [selectedId, setSelectedId] = useState(getSelectedCloudAccountId(providerKey))
  const [showConnect, setShowConnect] = useState(false)
  const [connectError, setConnectError] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ accountName: '', accountId: '', region: provider.region })

  useEffect(() => {
    let active = true
    apiRequest('/cloud-accounts', { token }).then((result) => {
      if (!active) return
      const providerAccounts = result.data.cloudAccounts.filter((account) => account.provider === providerKey)
      setAccounts(providerAccounts)
      const storedId = getSelectedCloudAccountId(providerKey)
      const nextId = providerAccounts.some((account) => account._id === storedId) ? storedId : (providerAccounts[0]?._id || '')
      setSelectedId(nextId)
      setSelectedCloudAccountId(providerKey, nextId)
    }).catch(() => {})
    return () => { active = false }
  }, [providerKey, token])

  const selectedAccount = accounts.find((account) => account._id === selectedId)
  const startConnect = () => {
    setConnectError('')
    setForm({ accountName: '', accountId: '', region: provider.region })
    setShowConnect(true)
  }
  const saveAccount = async (event) => {
    event.preventDefault()
    setSaving(true)
    setConnectError('')
    try {
      const result = await apiRequest('/cloud-accounts', {
        token,
        method: 'POST',
        body: JSON.stringify({ provider: providerKey, ...form }),
      })
      const connected = result.data.cloudAccount
      setAccounts((current) => [connected, ...current])
      setSelectedId(connected._id)
      setSelectedCloudAccountId(providerKey, connected._id)
      setShowConnect(false)
    } catch (error) {
      setConnectError(error.message || `Could not add this ${provider.shortName} account.`)
    } finally {
      setSaving(false)
    }
  }

  const serviceTotal = provider.services.reduce((total, service) => total + service.count, 0)
  const serviceMixOption = resourceMixOption(
    `${provider.shortName} inventory`,
    provider.services.map((service) => ({ name: service.name, value: service.count })),
  )

  return (
    <div className="space-y-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-200"><ArrowLeft size={14} />All cloud providers</button>

      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#111d2c] via-[#111723] to-[#101725] p-6 sm:p-8">
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full blur-[100px]" style={{ backgroundColor: `${provider.color}16` }} />
        <div className="relative flex flex-col justify-between gap-8 xl:flex-row xl:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-xl font-bold" style={{ color: provider.color }}>{provider.mark}</div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Provider workspace · {provider.shortName}</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{provider.name}</h1>
              </div>
            </div>
            <p className="mt-5 max-w-2xl text-sm leading-6 text-slate-400">{provider.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {accounts.length > 0 && <select aria-label={`${provider.shortName} account`} value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setSelectedCloudAccountId(providerKey, event.target.value) }} className="max-w-52 rounded-xl border border-white/[0.1] bg-[#101927] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-white/20">{accounts.map((account) => <option key={account._id} value={account._id}>{account.accountName} · {account.accountId}</option>)}</select>}
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/[0.07] px-3 py-2 text-[11px] font-semibold text-amber-200"><Sparkles size={13} />Sample metrics</span>
            <button type="button" onClick={startConnect} className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-white/[0.08]"><Link2 size={14} style={{ color: provider.color }} />Connect account</button>
          </div>
        </div>
        <div className="relative mt-7 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-500">
          <span className="rounded-lg border border-white/[0.07] bg-black/10 px-3 py-2">Account <span className="ml-1.5 font-semibold text-slate-300">{selectedAccount?.accountId || 'Not linked'}</span></span>
          <span className="rounded-lg border border-white/[0.07] bg-black/10 px-3 py-2">Primary region <span className="ml-1.5 font-semibold text-slate-300">{selectedAccount?.region || provider.region}</span></span>
          <span className="rounded-lg border border-white/[0.07] bg-black/10 px-3 py-2">Sample inventory <span className="ml-1.5 font-semibold text-slate-300">{serviceTotal} resources</span></span>
          <span className="rounded-lg border border-white/[0.07] bg-black/10 px-3 py-2">Last sample refresh <span className="ml-1.5 font-semibold text-slate-300">Just now</span></span>
        </div>
      </section>

      <section aria-label={`${provider.name} summary`} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {provider.metrics.map((metric) => <CloudMetricCard key={metric.label} label={metric.label} value={metric.value} detail={metric.change} icon={metric.icon} accent={provider.color} />)}
      </section>

      <section aria-label={`${provider.name} inventory`} className="grid gap-4 xl:grid-cols-2">
        <CloudChartCard title="Resource mix" subtitle="Sample inventory by service" icon={Boxes} accent={provider.color}>
          <EChart option={serviceMixOption} height={280} />
        </CloudChartCard>
        <CloudChartCard title="Service inventory" subtitle="Representative services and sample resource counts" icon={Boxes} accent={provider.color} action={<span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-300"><BadgeCheck size={13} />Healthy sample</span>}>
          <div className="grid gap-3 sm:grid-cols-2">
            {provider.services.map((service) => {
              return (
                <CloudResourceRow key={service.name} name={service.name} description={service.description} count={service.count} icon={service.icon} accent={provider.color} />
              )
            })}
          </div>
        </CloudChartCard>
      </section>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/[0.12] bg-amber-300/[0.035] p-4 text-xs leading-5 text-slate-500"><Info size={14} className="mt-0.5 shrink-0 text-amber-300" /><p><span className="font-semibold text-amber-200">Sample data:</span> {selectedAccount ? `${selectedAccount.accountName} (${selectedAccount.accountId}) is saved to your workspace, but` : 'Account details can be saved to your workspace, but'} live {provider.shortName} credentials and service APIs are not configured yet. The charts remain illustrative.</p></div>

      {showConnect && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowConnect(false) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="connect-cloud-title" className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1522] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>Cloud account</p><h2 id="connect-cloud-title" className="mt-1 text-xl font-semibold text-white">Connect {provider.shortName}</h2><p className="mt-2 text-xs leading-5 text-slate-400">Save the account details to your CloudMesh workspace.</p></div><button type="button" onClick={() => setShowConnect(false)} className="rounded-lg px-2 py-1 text-slate-500 hover:text-white" aria-label="Close">✕</button></div>
          <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 text-xs leading-5 text-slate-400"><p className="font-semibold text-slate-200">Required identity setup for live data</p>{providerKey === 'gcp' ? <p className="mt-1">A Google Cloud service account JSON key and read-only project roles are required for live inventory. This form saves the project identity only; credential verification and live API access are not enabled yet.</p> : <p className="mt-1">An Azure app registration with Reader access on the subscription is required for live inventory. This form saves the subscription identity only; client credential verification and live API access are not enabled yet.</p>}</div>
          <form onSubmit={saveAccount} className="mt-5 grid gap-3">
            <label className="text-xs text-slate-400">Account name<input required value={form.accountName} onChange={(event) => setForm({ ...form, accountName: event.target.value })} placeholder={providerKey === 'gcp' ? 'Development project' : 'Production subscription'} className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20" /></label>
            <label className="text-xs text-slate-400">{providerKey === 'gcp' ? 'Google Cloud project ID' : 'Azure subscription ID'}<input required value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })} placeholder={providerKey === 'gcp' ? 'my-project-id' : 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'} className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 font-mono text-xs text-white outline-none focus:border-white/20" /></label>
            <label className="text-xs text-slate-400">Default region<input required value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} placeholder={provider.region} className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#111b2a] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20" /></label>
            {connectError && <p className="rounded-lg border border-rose-300/10 bg-rose-300/[0.04] p-3 text-xs text-rose-200">{connectError}</p>}
            <div className="mt-2 flex justify-end gap-2"><button type="button" onClick={() => setShowConnect(false)} className="rounded-lg border border-white/[0.08] px-4 py-2.5 text-xs text-slate-400 hover:text-white">Cancel</button><button disabled={saving} className="rounded-lg px-4 py-2.5 text-xs font-semibold text-[#08111e] transition disabled:opacity-50" style={{ backgroundColor: provider.color }}>{saving ? 'Saving…' : 'Save account'}</button></div>
          </form>
        </section>
      </div>}
    </div>
  )
}
