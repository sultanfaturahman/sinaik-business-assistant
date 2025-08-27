// src/components/ProfileModal.tsx
import React, { useState, useEffect } from 'react'
import { User, updateProfile } from 'firebase/auth'
import { doc, updateDoc, getDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
  user: User
}

export function ProfileModal({ isOpen, onClose, user }: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(user.displayName || '')
  const [city, setCity] = useState('')
  const [umkmLevel, setUmkmLevel] = useState<'mikro' | 'kecil' | 'menengah' | 'besar'>('mikro')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && user.uid) {
      loadUserProfile()
    }
  }, [isOpen, user.uid])

  const loadUserProfile = async () => {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      if (userDoc.exists()) {
        const data = userDoc.data()
        setDisplayName(data.profile?.displayName || user.displayName || '')
        setCity(data.profile?.city || '')
        setUmkmLevel(data.profile?.umkmLevel || 'mikro')
      }
    } catch (err) {
      console.error('Error loading profile:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Update Firebase Auth profile
      await updateProfile(user, { displayName })

      // Update Firestore profile
      await updateDoc(doc(db, 'users', user.uid), {
        'profile.displayName': displayName,
        'profile.city': city,
        'profile.umkmLevel': umkmLevel,
        updatedAt: new Date()
      })

      onClose()
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan profil')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Edit Profil</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={user.email || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nama lengkap Anda"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kota
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Kota tempat bisnis Anda"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori UMKM
            </label>
            <select
              value={umkmLevel}
              onChange={(e) => setUmkmLevel(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mikro">Mikro (≤ Rp 2M/tahun)</option>
              <option value="kecil">Kecil (Rp 2M - 15M/tahun)</option>
              <option value="menengah">Menengah (Rp 15M - 50M/tahun)</option>
              <option value="besar">Besar ({'>'}Rp 50M/tahun)</option>
            </select>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300"
            >
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
