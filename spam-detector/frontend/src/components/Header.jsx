import { Shield, User, LogOut, Sparkles, Settings, Sun, Moon } from 'lucide-react'
import { useState } from 'react'

export default function Header({ user, onLogout, onOpenSettings, darkMode, toggleDarkMode }) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <header className="bg-white/90 dark:bg-black backdrop-blur-lg border-b-2 border-white/30 dark:border-gray-800 shadow-2xl sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 rounded-2xl blur-sm opacity-75"></div>
              <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 p-3 rounded-2xl shadow-xl">
                <Shield className="w-7 h-7 text-white" />
                <Sparkles className="w-3 h-3 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                SpamShield AI
              </h1>
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-500">Your Guardian Against Spam</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="relative w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-yellow-400 shadow-md hover:shadow-lg hover:scale-110"
            >
              <span className="absolute transition-all duration-300"
                style={{ opacity: darkMode ? 0 : 1, transform: darkMode ? 'rotate(90deg) scale(0)' : 'rotate(0deg) scale(1)' }}>
                <Moon className="w-5 h-5" />
              </span>
              <span className="absolute transition-all duration-300"
                style={{ opacity: darkMode ? 1 : 0, transform: darkMode ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0)' }}>
                <Sun className="w-5 h-5" />
              </span>
            </button>

            {/* Profile Menu */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all"
                >
                  {user.profilePicture ? (
                    <img key={user.profilePicture} src={user.profilePicture} alt={user.username}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white" />
                  ) : (
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                  )}
                  <span className="font-bold hidden sm:block">{user.username}</span>
                </button>

                {showMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-950 rounded-xl shadow-2xl border-2 border-gray-100 dark:border-gray-800 py-2">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-3 mb-2">
                        {user.profilePicture ? (
                          <img key={user.profilePicture} src={user.profilePicture} alt={user.username}
                            className="w-12 h-12 rounded-full object-cover" />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-gray-800 dark:text-white">{user.username}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { setShowMenu(false); onOpenSettings() }}
                      className="w-full px-4 py-2 text-left hover:bg-blue-50 dark:hover:bg-gray-900 flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
                      <Settings className="w-4 h-4" />
                      Profile Settings
                    </button>
                    <button onClick={() => { setShowMenu(false); onLogout() }}
                      className="w-full px-4 py-2 text-left hover:bg-red-50 dark:hover:bg-gray-900 flex items-center gap-2 text-red-600 dark:text-red-400 font-medium">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
