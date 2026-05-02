import { BarChart3, Activity, Mail, TrendingUp, Database } from 'lucide-react'
import { useState, useEffect } from 'react'
import axios from 'axios'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'

export default function StatsPanel({ stats, darkMode }) {
  const [datasetStats, setDatasetStats] = useState(null)

  useEffect(() => {
    const fetchDatasetStats = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || ''}/api/email/dataset/stats`)
        setDatasetStats(response.data)
      } catch (error) {
        console.error('Failed to fetch dataset stats:', error)
      }
    }
    fetchDatasetStats()
  }, [])

  if (!stats) {
    return (
      <div className="bg-white/90 dark:bg-gray-950 rounded-2xl p-6 shadow-xl border-2 border-white/30 dark:border-gray-800">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-800 rounded"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-800 rounded"></div>
        </div>
      </div>
    )
  }

  const spamPercentage = stats.total > 0 ? ((stats.spam / stats.total) * 100).toFixed(1) : 0
  const pieData = [
    { name: 'Spam', value: stats.spam, color: '#ef4444' },
    { name: 'Ham', value: stats.ham, color: '#22c55e' }
  ]
  const barData = [
    { name: 'Spam', count: stats.spam },
    { name: 'Ham', count: stats.ham }
  ]
  const chartTextColor = darkMode ? '#6b7280' : '#6b7280'
  const tooltipStyle = darkMode
    ? { backgroundColor: '#030712', border: '1px solid #1f2937', color: '#f9fafb', borderRadius: '8px' }
    : { borderRadius: '8px' }

  return (
    <div className="space-y-6">
      {/* Dataset Info Card */}
      {datasetStats && (
        <div className="bg-white/90 dark:bg-gray-950 rounded-2xl p-6 shadow-xl border-2 border-blue-200 dark:border-gray-800 transition-colors duration-300">
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Dataset</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Emails</span>
              <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                {datasetStats.total.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Spam</span>
              <span className="text-lg font-bold text-red-600 dark:text-red-400">
                {datasetStats.spam.toLocaleString()} ({datasetStats.spamPercentage}%)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Ham</span>
              <span className="text-lg font-bold text-green-600 dark:text-green-400">
                {datasetStats.ham.toLocaleString()} ({datasetStats.hamPercentage}%)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stats Card */}
      <div className="bg-white/90 dark:bg-gray-950 rounded-2xl p-6 shadow-xl border-2 border-white/30 dark:border-gray-800 transition-colors duration-300">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">Analyzed Today</h3>
        </div>

        <div className="space-y-4">
          {/* Total */}
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 rounded-xl border border-blue-100 dark:border-blue-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Total Analyzed</span>
              </div>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</span>
            </div>
          </div>

          {/* Spam */}
          <div className="p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/50 dark:to-orange-950/50 rounded-xl border border-red-100 dark:border-red-900">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Spam Detected</span>
              </div>
              <span className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.spam}</span>
            </div>
            <div className="w-full bg-red-200 dark:bg-red-950 rounded-full h-2">
              <div className="bg-red-600 h-2 rounded-full transition-all duration-500" style={{ width: `${spamPercentage}%` }} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-500 mt-1">{spamPercentage}% of total</p>
          </div>

          {/* Ham */}
          <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50 rounded-xl border border-green-100 dark:border-green-900">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Legitimate</span>
              </div>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.ham}</span>
            </div>
            <div className="w-full bg-green-200 dark:bg-green-950 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${100 - spamPercentage}%` }} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-500 mt-1">{(100 - spamPercentage).toFixed(1)}% of total</p>
          </div>

          {/* Confidence */}
          <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 rounded-xl border border-purple-100 dark:border-purple-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Avg Confidence</span>
              </div>
              <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {(stats.averageConfidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Graphs */}
      {stats.total > 0 && (
        <div className="bg-white/90 dark:bg-gray-950 rounded-2xl p-6 shadow-xl border-2 border-white/30 dark:border-gray-800 transition-colors duration-300">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Visual Analytics</h3>

          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-400 mb-3 text-center">Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  paddingAngle={5} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-400 mb-3 text-center">Count Comparison</p>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fill: chartTextColor }} />
                <YAxis tick={{ fill: chartTextColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}
                  fill={darkMode ? '#3b82f6' : '#6366f1'} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
