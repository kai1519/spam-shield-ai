import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Header from './components/Header'
import EmailInput from './components/EmailInput'
import ResultCard from './components/ResultCard'
import StatsPanel from './components/StatsPanel'
import Footer from './components/Footer'
import Login from './components/Login'
import Register from './components/Register'
import ForgotPassword from './components/ForgotPassword'
import ProfileSettings from './components/ProfileSettings'
import axios from 'axios'

function App() {
  const [result, setResult] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [authView, setAuthView] = useState('login') // 'login', 'register', 'forgot'
  const [isAuthenticating, setIsAuthenticating] = useState(true)
  const [showProfileSettings, setShowProfileSettings] = useState(false)

  // ── Dark Mode ──────────────────────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    if (saved !== null) return saved === 'true'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  const toggleDarkMode = () => setDarkMode(prev => !prev)
  // ──────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (token && savedUser) {
      // Verify token
      axios.get(`${import.meta.env.VITE_API_URL || ''}/api/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(response => {
          setUser(response.data.user)
          setIsAuthenticating(false)
        })
        .catch(() => {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setIsAuthenticating(false)
        })
    } else {
      setIsAuthenticating(false)
    }
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/email/stats`)
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  useEffect(() => {
    if (user) {
      fetchStats()
    }
  }, [user])

  const handlePrediction = (predictionResult) => {
    setResult(predictionResult)
    fetchStats()
  }

  const handleLogin = (userData) => {
    setUser(userData)
  }

  const handleRegister = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setResult(null)
    setStats(null)
  }

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser)
  }

  if (isAuthenticating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:bg-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    if (authView === 'register') {
      return (
        <>
          <Toaster position="top-right" />
          <Register
            onRegister={handleRegister}
            onSwitchToLogin={() => setAuthView('login')}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
          />
        </>
      )
    }

    if (authView === 'forgot') {
      return (
        <>
          <Toaster position="top-right" />
          <ForgotPassword
            onBack={() => setAuthView('login')}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
          />
        </>
      )
    }

    return (
      <>
        <Toaster position="top-right" />
        <Login
          onLogin={handleLogin}
          onSwitchToRegister={() => setAuthView('register')}
          onForgotPassword={() => setAuthView('forgot')}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
        />
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:bg-black transition-colors duration-300">
      <Toaster
        position="top-right"
        toastOptions={{
          style: darkMode
            ? { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' }
            : {}
        }}
      />

      <Header
        user={user}
        onLogout={handleLogout}
        onOpenSettings={() => setShowProfileSettings(true)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <EmailInput
              onResult={handlePrediction}
              loading={loading}
              setLoading={setLoading}
              darkMode={darkMode}
            />

            {result && (
              <ResultCard
                result={result}
                onFeedbackSubmit={fetchStats}
                darkMode={darkMode}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <StatsPanel stats={stats} darkMode={darkMode} />
          </div>
        </div>
      </main>

      <Footer darkMode={darkMode} />

      {/* Profile Settings Modal */}
      {showProfileSettings && (
        <ProfileSettings
          user={user}
          onClose={() => setShowProfileSettings(false)}
          onUpdate={handleUpdateUser}
          darkMode={darkMode}
        />
      )}
    </div>
  )
}

export default App
