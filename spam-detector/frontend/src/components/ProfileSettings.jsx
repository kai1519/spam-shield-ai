import { useState, useRef } from 'react'
import { User, Camera, Loader2, X, Upload, Trash2 } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function ProfileSettings({ user, onClose, onUpdate, darkMode }) {
  const [previewUrl, setPreviewUrl] = useState(user.profilePicture || null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  // Convert file to base64 string
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB')
      return
    }

    setSelectedFile(file)
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!selectedFile) {
      toast.error('Please select an image first')
      return
    }

    setLoading(true)

    try {
      const base64 = await fileToBase64(selectedFile)
      const token = localStorage.getItem('token')

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || ''}/api/auth/profile-picture`,
        { profilePicture: base64 },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      const updatedUser = response.data.user
      localStorage.setItem('user', JSON.stringify(updatedUser))

      toast.success('Profile picture updated!')
      onUpdate(updatedUser)

      setTimeout(() => {
        onClose()
      }, 500)
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to update profile picture'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async () => {
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || ''}/api/auth/profile-picture`,
        { profilePicture: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      const updatedUser = response.data.user
      localStorage.setItem('user', JSON.stringify(updatedUser))

      toast.success('Profile picture removed!')
      onUpdate(updatedUser)
      setPreviewUrl(null)
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err) {
      toast.error('Failed to remove profile picture')
    } finally {
      setLoading(false)
    }
  }

  const hasExistingPicture = !!user.profilePicture
  const hasPreview = !!previewUrl

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-950 rounded-2xl shadow-2xl p-8 w-full max-w-md border-2 border-blue-100 dark:border-gray-800 relative transition-colors duration-300">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-block p-4 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-2xl shadow-lg mb-4">
            <Camera className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-black text-gray-800 dark:text-white">Profile Picture</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Upload a photo from your computer</p>
        </div>

        {/* Preview */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            {hasPreview ? (
              <img
                src={previewUrl}
                alt="Profile preview"
                className="w-32 h-32 rounded-full object-cover border-4 border-blue-200"
              />
            ) : (
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-full flex items-center justify-center border-4 border-blue-200">
                <User className="w-16 h-16 text-white" />
              </div>
            )}

            {/* Camera overlay button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-lg transition-all"
              title="Choose photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {selectedFile && (
            <p className="text-green-600 text-sm mt-3 font-medium">
              ✓ {selectedFile.name}
            </p>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          id="profile-picture-input"
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File pick area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-blue-300 dark:border-blue-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-all bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30"
          >
            <Upload className="w-8 h-8 text-blue-500" />
            <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">Click to browse files</p>
            <p className="text-xs text-blue-500 dark:text-blue-500">JPG, PNG, GIF — max 5MB</p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 inline mr-2" />
                  Upload Picture
                </>
              )}
            </button>

            {(hasExistingPicture || selectedFile) && (
              <button
                type="button"
                onClick={() => {
                  if (selectedFile) {
                    // Just clear the local selection
                    setSelectedFile(null)
                    setPreviewUrl(user.profilePicture || null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  } else {
                    handleRemove()
                  }
                }}
                disabled={loading}
                className="px-4 py-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {selectedFile ? 'Clear' : 'Remove'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
