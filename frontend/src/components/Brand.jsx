export default function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500 text-slate-950">
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
          <path d="M5 17.5h13.2a3.3 3.3 0 0 0 .5-6.56A6.3 6.3 0 0 0 6.4 9.4 4.1 4.1 0 0 0 5 17.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m9 14 2-2 2 2 3-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div>
        <p className={`text-lg font-semibold tracking-tight ${light ? 'text-white' : 'text-slate-950'}`}>CloudMesh</p>
        <p className={`text-xs ${light ? 'text-slate-400' : 'text-slate-500'}`}>Multi-Cloud resource monitoring</p>
      </div>
    </div>
  )
}
