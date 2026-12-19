import { useEffect, useState } from 'react'
import AppLayout from './layouts/AppLayout.jsx'
import AWSPage from './pages/AWSPage.jsx'
import CloudWatchPage from './pages/CloudWatchPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DemoProviderPage from './pages/DemoProviderPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ServicePage from './pages/ServicePage.jsx'
import { useAuth } from './hooks/useAuth.js'

const servicePages = ['ec2', 's3', 'rds', 'vpc', 'ecs', 'lambda', 'ebs']

const pageFromHash = () => {
  const route = window.location.hash.replace(/^#\/?/, '')
  if (route === 'aws') return 'aws'
  if (route === 'gcp' || route === 'azure') return route
  if (route === 'aws/cloudwatch') return 'cloudwatch'
  const service = route.match(/^aws\/([^/]+)$/)?.[1]
  if (servicePages.includes(service)) return `service:${service}`
  return 'overview'
}

function App() {
  const { user, token, ready, signIn, signUp, signOut } = useAuth()
  const [page, setPage] = useState(pageFromHash)

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash())
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  const navigate = (nextPage) => {
    const routes = {
      overview: '#overview',
      aws: '#aws',
      gcp: '#gcp',
      azure: '#azure',
      cloudwatch: '#aws/cloudwatch',
    }
    const route = nextPage.startsWith('service:')
      ? `#aws/${nextPage.slice('service:'.length)}`
      : routes[nextPage]
    if (window.location.hash !== route) {
      window.location.hash = route
    } else {
      setPage(nextPage)
    }
  }

  const handleSignOut = () => {
    navigate('overview')
    signOut()
  }

  if (!ready) {
    return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Checking your session…</main>
  }

  if (!user || !token) return <LoginPage onSignIn={signIn} onSignUp={signUp} />

  return (
    <AppLayout user={user} onSignOut={handleSignOut} page={page} onNavigate={navigate}>
      {page === 'overview' && <DashboardPage token={token} onOpenProvider={navigate} />}
      {page === 'aws' && <AWSPage token={token} onBack={() => navigate('overview')} onOpenCloudWatch={() => navigate('cloudwatch')} onOpenService={(service) => navigate(`service:${service}`)} />}
      {(page === 'gcp' || page === 'azure') && <DemoProviderPage key={page} providerKey={page} token={token} onBack={() => navigate('overview')} />}
      {page === 'cloudwatch' && <CloudWatchPage token={token} onBack={() => navigate('aws')} />}
      {page.startsWith('service:') && <ServicePage service={page.slice('service:'.length)} token={token} onBack={() => navigate('aws')} />}
    </AppLayout>
  )
}

export default App
