import { Shield, Sparkles, Heart } from 'lucide-react'

export default function Footer({ darkMode }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white/90 dark:bg-black backdrop-blur-lg border-t-2 border-white/30 dark:border-gray-800 shadow-2xl mt-12 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 rounded-xl blur-sm opacity-50"></div>
              <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 p-2 rounded-xl">
                <Shield className="w-5 h-5 text-white" />
                <Sparkles className="w-2 h-2 text-yellow-300 absolute -top-0.5 -right-0.5 animate-pulse" />
              </div>
            </div>
            <h3 className="text-lg font-black bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              SpamShield AI
            </h3>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-gray-950 rounded-lg border border-blue-100 dark:border-gray-800">
              <span className="font-bold text-blue-600 dark:text-blue-400">98.3%</span>
              <span className="text-gray-600 dark:text-gray-400">Accuracy</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 dark:bg-gray-950 rounded-lg border border-purple-100 dark:border-gray-800">
              <span className="font-bold text-purple-600 dark:text-purple-400">83K+</span>
              <span className="text-gray-600 dark:text-gray-400">Emails Trained</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-gray-950 rounded-lg border border-indigo-100 dark:border-gray-800">
              <span className="font-bold text-indigo-600 dark:text-indigo-400">AI-Powered</span>
              <span className="text-gray-600 dark:text-gray-400">Detection</span>
            </div>
          </div>

          <p className="text-center text-gray-600 dark:text-gray-500 font-medium">
            Your Guardian Against Spam • Protecting Your Inbox with Intelligence
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-600">
            <span>© {currentYear} SpamShield AI</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> for a safer inbox
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
