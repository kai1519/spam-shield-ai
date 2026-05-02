import { useState } from 'react'
import { Send, Loader2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

export default function EmailInput({ onResult, loading, setLoading, darkMode }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [loadingExample, setLoadingExample] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!text.trim()) { setError('Please enter email text'); return }
    if (text.length > 10000) { setError('Text exceeds maximum length of 10,000 characters'); return }
    setLoading(true)
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || ''}/api/email/predict`,
        { text: text.trim() }, { timeout: 15000 }
      )
      onResult(response.data)
      toast.success('Email analyzed successfully!')
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to analyze email. Please try again.'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => { setText(''); setError('') }

  const loadRandomExample = async (type) => {
    setLoadingExample(true)
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || ''}/api/email/example/random?type=${type}`)
      setText(response.data.text)
      toast.success(`Loaded random ${type} example from dataset`)
    } catch (err) {
      toast.error('Failed to load example from dataset')
    } finally {
      setLoadingExample(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-950 rounded-2xl p-8 shadow-2xl border-2 border-blue-100 dark:border-gray-800 transition-colors duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
          <Send className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-2xl font-black text-gray-800 dark:text-white">Analyze Email</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email-text" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email Content
          </label>
          <textarea
            id="email-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your email content here..."
            className="w-full h-48 px-4 py-3 border-2 border-gray-300 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-300 focus:border-blue-500 resize-none transition-all text-gray-800 dark:text-gray-100 font-medium bg-white dark:bg-gray-900 placeholder-gray-400 dark:placeholder-gray-600"
            disabled={loading}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-500">{text.length} / 10,000 characters</span>
            {text && (
              <button type="button" onClick={handleClear}
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium">Clear</button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={loading || !text.trim()}
            className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
            {loading ? <><Loader2 className="w-6 h-6 animate-spin" />Analyzing...</>
              : <><Send className="w-6 h-6" />Analyze Email</>}
          </button>

          <button type="button" onClick={() => loadRandomExample('spam')}
            disabled={loading || loadingExample}
            className="px-5 py-3 bg-gradient-to-r from-red-100 to-orange-100 hover:from-red-200 hover:to-orange-200 dark:from-red-950 dark:to-orange-950 dark:hover:from-red-900 dark:hover:to-orange-900 text-red-700 dark:text-red-400 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg border-2 border-red-200 dark:border-red-800 disabled:opacity-50">
            {loadingExample ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : '🚫 '}
            Random Spam
          </button>

          <button type="button" onClick={() => loadRandomExample('ham')}
            disabled={loading || loadingExample}
            className="px-5 py-3 bg-gradient-to-r from-green-100 to-emerald-100 hover:from-green-200 hover:to-emerald-200 dark:from-green-950 dark:to-emerald-950 dark:hover:from-green-900 dark:hover:to-emerald-900 text-green-700 dark:text-green-400 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg border-2 border-green-200 dark:border-green-800 disabled:opacity-50">
            {loadingExample ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : '✅ '}
            Random Ham
          </button>
        </div>
      </form>
    </div>
  )
}
