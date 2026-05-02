import { useState } from 'react'
import { AlertTriangle, CheckCircle, ThumbsUp, ThumbsDown, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

export default function ResultCard({ result, onFeedbackSubmit, darkMode }) {
  const [feedbackGiven, setFeedbackGiven] = useState(false)
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  const isSpam = result.prediction === 'spam'
  const confidencePercent = (result.confidence * 100).toFixed(2)

  const handleFeedback = async (feedback) => {
    if (feedbackGiven || submittingFeedback) return

    setSubmittingFeedback(true)

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL || ''}/api/email/feedback/${result.id}`,
        { feedback }
      )

      setFeedbackGiven(true)
      toast.success('Thank you for your feedback!')
      onFeedbackSubmit()
    } catch (err) {
      console.error('Feedback error:', err)
      toast.error('Failed to submit feedback')
    } finally {
      setSubmittingFeedback(false)
    }
  }

  return (
    <div className={`rounded-2xl p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 border-4 transition-colors duration-300 ${
      isSpam
        ? 'bg-gradient-to-br from-red-50 via-red-100 to-orange-50 dark:from-red-950/80 dark:via-black dark:to-orange-950/60 border-red-300 dark:border-red-900'
        : 'bg-gradient-to-br from-green-50 via-emerald-100 to-teal-50 dark:from-green-950/80 dark:via-black dark:to-teal-950/60 border-green-300 dark:border-green-900'
    }`}>
      {/* Large Status Banner */}
      <div className={`mb-6 p-6 rounded-2xl text-center ${
        isSpam
          ? 'bg-gradient-to-r from-red-600 to-red-700 shadow-red-200'
          : 'bg-gradient-to-r from-green-600 to-emerald-700 shadow-green-200'
      } shadow-xl`}>
        <div className="flex items-center justify-center gap-4 mb-3">
          {isSpam ? (
            <AlertTriangle className="w-12 h-12 text-white animate-pulse" />
          ) : (
            <CheckCircle className="w-12 h-12 text-white" />
          )}
          <h3 className="text-4xl font-black text-white">
            {isSpam ? '⚠️ SPAM' : '✓ SAFE'}
          </h3>
        </div>
        <p className="text-white text-lg font-semibold">
          {isSpam ? 'This email appears to be spam' : 'This email appears legitimate'}
        </p>
      </div>

      {/* Confidence Badge */}
      <div className="flex justify-center mb-6">
        <div className={`px-8 py-4 rounded-2xl text-center shadow-lg ${
          isSpam ? 'bg-red-600' : 'bg-green-600'
        }`}>
          <p className="text-white text-sm font-medium mb-1">Confidence Score</p>
          <p className="text-white text-5xl font-black">{confidencePercent}%</p>
        </div>
      </div>

      {/* Confidence Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Model Confidence
          </span>
        </div>
        <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-6 overflow-hidden shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-1000 flex items-center justify-end pr-3 ${
              isSpam
                ? 'bg-gradient-to-r from-red-500 via-red-600 to-red-700'
                : 'bg-gradient-to-r from-green-500 via-green-600 to-green-700'
            }`}
            style={{ width: `${confidencePercent}%` }}
          >
            <span className="text-white text-xs font-bold">{confidencePercent}%</span>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className={`p-5 rounded-xl shadow-md ${
          isSpam
            ? 'bg-red-50 dark:bg-red-950 border-2 border-red-200 dark:border-red-900'
            : 'bg-green-50 dark:bg-green-950 border-2 border-green-200 dark:border-green-900'
        }`}>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">Classification</p>
          <p className={`text-2xl font-black ${isSpam ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>
            {isSpam ? '🚫 SPAM' : '✅ HAM'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Label: {result.label}</p>
        </div>
        <div className="p-5 bg-blue-50 dark:bg-blue-950 border-2 border-blue-200 dark:border-blue-900 rounded-xl shadow-md">
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">Text Length</p>
          <p className="text-2xl font-black text-blue-700 dark:text-blue-400">
            {result.input_length}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">characters</p>
        </div>
      </div>

      {/* Feedback */}
      <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 font-medium">
          Was this classification correct?
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => handleFeedback('correct')}
            disabled={feedbackGiven || submittingFeedback}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-50 dark:bg-green-950 hover:bg-green-100 dark:hover:bg-green-900 text-green-700 dark:text-green-400 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ThumbsUp className="w-4 h-4" />
            Correct
          </button>
          <button
            onClick={() => handleFeedback('incorrect')}
            disabled={feedbackGiven || submittingFeedback}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-950 hover:bg-red-100 dark:hover:bg-red-900 text-red-700 dark:text-red-400 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ThumbsDown className="w-4 h-4" />
            Incorrect
          </button>
        </div>
        {feedbackGiven && (
          <p className="text-xs text-green-600 dark:text-green-400 text-center mt-2">✓ Feedback recorded</p>
        )}
      </div>
    </div>
  )
}
