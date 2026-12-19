import { Activity, Boxes, Cloud, CloudCog, LayoutDashboard, LogOut } from 'lucide-react'
import Brand from '../components/Brand.jsx'

export default function AppLayout({ user, onSignOut, page, onNavigate, children }) {
  const demoProvider = page === 'gcp' || page === 'azure'
  const currentSection = page === 'overview'
    ? 'Overview'
    : page === 'aws'
      ? 'AWS'
      : page === 'gcp'
        ? 'Google Cloud'
        : page === 'azure'
          ? 'Azure'
          : page === 'cloudwatch'
            ? 'AWS / CloudWatch'
            : `AWS / ${page.slice('service:'.length).toUpperCase()}`

  return (
    <div className="min-h-screen bg-[#080d17] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="border-b border-white/[0.07] bg-[#0b1220] px-5 py-5 lg:flex lg:min-h-screen lg:flex-col lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
        <Brand light />
        <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">Workspace</div>
        <nav aria-label="Main navigation" className="mt-3 flex gap-2 overflow-x-auto lg:flex-col">
          <button type="button" onClick={() => onNavigate('overview')} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition ${page === 'overview' ? 'bg-cyan-400/[0.12] text-cyan-200 ring-1 ring-cyan-300/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'}`}>
            <LayoutDashboard size={17} />Overview
          </button>
          <button type="button" onClick={() => onNavigate('aws')} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${page === 'aws' || page === 'cloudwatch' || page.startsWith('service:') ? 'bg-cyan-400/[0.12] text-cyan-200 ring-1 ring-cyan-300/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'}`}>
            <CloudCog size={17} />AWS
          </button>
          <button type="button" onClick={() => onNavigate('gcp')} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${page === 'gcp' ? 'bg-cyan-400/[0.12] text-cyan-200 ring-1 ring-cyan-300/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'}`}>
            <Cloud size={17} />Google Cloud
          </button>
          <button type="button" onClick={() => onNavigate('azure')} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${page === 'azure' ? 'bg-cyan-400/[0.12] text-cyan-200 ring-1 ring-cyan-300/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'}`}>
            <Boxes size={17} />Azure
          </button>
        </nav>
        <div className="mt-9 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300"><Activity size={14} className={demoProvider ? 'text-amber-300' : 'text-emerald-400'} />{demoProvider ? 'Demo workspace' : 'Live resource data'}</div>
          <p className="mt-2 text-xs leading-5 text-slate-500">{demoProvider ? 'Sample inventory and charts are shown until credentials are connected.' : 'AWS counts are retrieved from the CloudMesh backend.'}</p>
        </div>
        <div className="mt-auto hidden border-t border-white/[0.07] pt-5 lg:block">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 text-sm font-semibold text-slate-200">{user.name?.[0]?.toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-200">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
          </div>
          <button type="button" onClick={onSignOut} className="flex items-center gap-2 px-1 text-sm font-medium text-slate-500 transition hover:text-slate-200"><LogOut size={15} />Sign out</button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-white/[0.07] bg-[#0b1220]/80 px-5 py-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2 text-xs text-slate-500"><span>CloudMesh</span><span className="text-slate-700">/</span><span className="text-slate-300">{currentSection}</span></div>
          <button type="button" onClick={onSignOut} className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-slate-100 lg:hidden"><LogOut size={15} />Sign out</button>
        </header>
        <main className="mx-auto w-full max-w-[1480px] px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  )
}
