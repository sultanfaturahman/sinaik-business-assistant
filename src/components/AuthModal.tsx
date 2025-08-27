// src/components/AuthModal.tsx
import React, { useState } from 'react'
import { authService } from '../lib/auth'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  mode: 'login' | 'register'
  onSwitchMode: (mode: 'login' | 'register') => void
}

export function AuthModal({ isOpen, onClose, mode, onSwitchMode }: AuthModalProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showResetPassword, setShowResetPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (mode === 'register') {
        await authService.register(email, password, displayName)
      } else {
        await authService.login(email, password)
      }
      onClose()
      // Reset form
      setEmail('')
      setPassword('')
      setDisplayName('')
    } catch (err: any) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (!email) {
      setError('Masukkan email terlebih dahulu')
      return
    }

    setLoading(true)
    setError(null)

    try {
      await authService.resetPassword(email)
      setError(null)
      alert('Email reset password telah dikirim!')
      setShowResetPassword(false)
    } catch (err: any) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const getErrorMessage = (error: any): string => {
    const code = error?.code
    switch (code) {
      case 'auth/user-not-found':
        return 'Email tidak terdaftar'
      case 'auth/wrong-password':
        return 'Password salah'
      case 'auth/email-already-in-use':
        return 'Email sudah terdaftar'
      case 'auth/weak-password':
        return 'Password terlalu lemah (minimal 6 karakter)'
      case 'auth/invalid-email':
        return 'Format email tidak valid'
      case 'auth/too-many-requests':
        return 'Terlalu banyak percobaan. Coba lagi nanti'
      default:
        return error?.message || 'Terjadi kesalahan'
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">
            {showResetPassword ? 'Reset Password' : (mode === 'login' ? 'Masuk' : 'Daftar')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        {showResetPassword ? (
          <div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="email@example.com"
                required
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleResetPassword}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300"
              >
                {loading ? 'Mengirim...' : 'Kirim Reset Email'}
              </button>
              <button
                onClick={() => setShowResetPassword(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Batal
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap (Opsional)
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nama Anda"
                />
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Password (minimal 6 karakter)"
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300 mb-4"
            >
              {loading ? 'Loading...' : (mode === 'login' ? 'Masuk' : 'Daftar')}
            </button>

            <div className="text-center text-sm text-gray-600">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('register')}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Daftar di sini
                  </button>
                  <br />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(true)}
                    className="text-blue-600 hover:text-blue-700 mt-2"
                  >
                    Lupa password?
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('login')}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
