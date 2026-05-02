import { useState } from 'react'
import { Mail, Loader2, AlertCircle, CheckCircle, ArrowLeft, Sun, Moon } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function ForgotPassword({ onBack, darkMode, toggleDarkMode }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || ''}/api/auth/forgot-password`, { email })
      setSuccess(true)
      toast.success('Password reset instructions sent!')
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to send reset email'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:bg-black p-4 transition-colors duration-300">
      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        aria-label="Toggle dark mode"
        className="fixed top-4 right-4 z-50 w-11 h-11 flex items-center justify-center rounded-xl bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-yellow-400 shadow-lg transition-all duration-200 hover:scale-110"
      >
        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="bg-white dark:bg-gray-950 rounded-2xl shadow-2xl p-8 w-full max-w-md border-2 border-blue-100 dark:border-gray-800 transition-colors duration-300">
        <button onClick={onBack}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white mb-6 font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </button>

        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg mb-4">
            <Mail className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-black text-gray-800 dark:text-white">Forgot Password?</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">We'll send you reset instructions</p>
        </div>

        {!success ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-300 focus:border-blue-500 transition-all bg-white dark:bg-gray-900 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-600"
                  placeholder="your@email.com" required />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 border-2 border-red-200 dark:border-red-800 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full btn-primary text-lg py-4">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin inline mr-2" />Sending...</> : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-green-100 dark:bg-green-950 rounded-full">
              <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Check Your Email</h3>
              <p className="text-gray-600 dark:text-gray-400">
                We've sent password reset instructions to <strong>{email}</strong>
              </p>
            </div>
            <button onClick={onBack} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 font-bold">
              Return to Login
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
