import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, ShieldCheck, Waves } from 'lucide-react'
import Brand from '../components/Brand.jsx'

export default function LoginPage({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const canPrefillLogin = import.meta.env.DEV || import.meta.env.VITE_LOGIN_PREFILL === 'true'
  const [email, setEmail] = useState(canPrefillLogin ? import.meta.env.VITE_LOGIN_EMAIL || '' : '')
  const [password, setPassword] = useState(canPrefillLogin ? import.meta.env.VITE_LOGIN_PASSWORD || '' : '')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const isSignUp = mode === 'signup'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (isSignUp) {
        await onSignUp({ name, email, password })
        setMode('login')
        setPassword('')
        setSuccess('Account created. Sign in with your new account.')
      } else {
        await onSignIn({ email, password })
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not reach CloudMesh. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[#080d17] lg:grid-cols-[1.03fr_0.97fr]">
      <div className="pointer-events-none absolute -left-48 top-1/4 h-[30rem] w-[30rem] rounded-full bg-cyan-500/[0.08] blur-[110px]" />
      <section className="relative hidden flex-col justify-between border-r border-white/[0.07] bg-[#0b1220]/70 p-12 lg:flex xl:p-16">
        <Brand light />
        <div className="max-w-xl pb-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.07] px-3.5 py-2 text-xs font-medium text-cyan-100/90">
            <Waves size={14} className="text-cyan-300" />Cloud operations, clearly connected
          </div>
          <h1 className="text-5xl font-semibold leading-[1.1] tracking-[-0.04em] text-white xl:text-6xl">Your cloud.<br /><span className="bg-gradient-to-r from-cyan-200 to-sky-500 bg-clip-text text-transparent">In clear view.</span></h1>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-400">A calmer way to monitor infrastructure, resource status, and usage across your cloud environment.</p>
          <div className="mt-10 flex items-center gap-3 text-xs text-slate-500"><span className="h-px w-8 bg-cyan-400/60" />Live infrastructure visibility</div>
        </div>
        <p className="text-xs text-slate-600">CloudMesh · Unified cloud resource monitoring</p>
      </section>

      <section className="relative flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12">
        <div className="w-full max-w-[430px]">
          <div className="mb-12 lg:hidden"><Brand light /></div>
          <div className="mb-9">
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-cyan-300"><ShieldCheck size={23} strokeWidth={1.7} /></div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">{isSignUp ? 'Get started' : 'Welcome back'}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{isSignUp ? 'Create your account' : 'Sign in to CloudMesh'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{isSignUp ? 'Create an account to open your cloud workspace.' : 'Enter your account details to open your workspace.'}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignUp && (
              <div>
                <label htmlFor="name" className="mb-2 block text-xs font-semibold text-slate-300">Full name</label>
                <input id="name" type="text" autoComplete="name" minLength={2} maxLength={50} required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="w-full rounded-xl border border-white/[0.1] bg-[#0d1522] px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-400/[0.08]" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-semibold text-slate-300">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-white/[0.1] bg-[#0d1522] px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-400/[0.08]" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="block text-xs font-semibold text-slate-300">Password</label></div>
              <div className="relative">
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength={isSignUp ? 8 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignUp ? 'At least 8 characters' : 'Enter your password'} className="w-full rounded-xl border border-white/[0.1] bg-[#0d1522] px-4 py-3.5 pr-12 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-400/[0.08]" />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500 transition hover:text-slate-200">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm text-rose-300">{error}</p>}
            {success && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-sm text-emerald-300">{success}</p>}
            <button type="submit" disabled={loading} className="group flex w-full items-center justify-between rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-60">
              <span>{loading ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Create account' : 'Continue to workspace')}</span><ArrowRight size={17} className="transition group-hover:translate-x-0.5" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            {isSignUp ? 'Already have an account?' : 'New to CloudMesh?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(isSignUp ? 'login' : 'signup')
                setError('')
                setSuccess('')
              }}
              className="font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              {isSignUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <div className="mt-8 flex items-start gap-2.5 border-t border-white/[0.07] pt-6 text-xs leading-5 text-slate-500"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400" /></div>
        </div>
      </section>
    </main>
  )
}
