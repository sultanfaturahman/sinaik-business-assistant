import { useEffect, useMemo, useState } from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import { auth } from '@/lib/firebase'
import { fmtRp } from '@/lib/money'
import { aggregateMonthly } from '@/lib/metrics'
import { AIStrategyDashboard } from '@/components/AIStrategyDashboard'
import { AuthModal } from '@/components/AuthModal'
import { UserDropdown } from '@/components/UserDropdown'
import ImportCsvDialog from '@/components/ImportCsvDialog'
import { smokeTestGenAI } from '@/lib/ai/smoke'
import type { Transaction } from '@/lib/types'

export default function App() {
  const [view, setView] = useState<'dashboard' | 'ai'>('dashboard')
  const [user, loading, error] = useAuthState(auth)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [txs, setTxs] = useState<Transaction[]>([
    { id: 'seed-1', userId: 'demo', date: new Date().toISOString(), type: 'income', category: 'sales', amountRp: 2000000, notes: 'Penjualan awal' },
    { id: 'seed-2', userId: 'demo', date: new Date().toISOString(), type: 'cogs', category: 'bahan-baku', amountRp: 800000, notes: 'Bahan' },
    { id: 'seed-3', userId: 'demo', date: new Date().toISOString(), type: 'expense', category: 'marketing', amountRp: 200000, notes: 'Iklan' },
  ])

  const metrics = useMemo(() => aggregateMonthly(txs), [txs])
  const m = metrics.at(-1)

  // Smoke test GenAI on component mount
  useEffect(() => {
    smokeTestGenAI()
      .then(r => console.log("AI OK:", r))
      .catch(e => console.error("AI ERR:", e));
  }, [])

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Header */}
            {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '16px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>Sinak</h1>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>PWA UMKM: Pencatatan keuangan & strategi bisnis berbasis AI</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Navigation Tabs */}
            {user && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setView('dashboard')}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    backgroundColor: view === 'dashboard' ? '#3b82f6' : 'white',
                    color: view === 'dashboard' ? 'white' : '#374151',
                    cursor: 'pointer'
                  }}
                >
                  📊 Dashboard
                </button>
                <button
                  onClick={() => setView('ai')}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    backgroundColor: view === 'ai' ? '#3b82f6' : 'white',
                    color: view === 'ai' ? 'white' : '#374151',
                    cursor: 'pointer'
                  }}
                >
                  🤖 AI Strategy
                </button>
              </div>
            )}
            
            {/* Auth Section */}
            {loading ? (
              <div style={{ padding: '8px 16px', color: '#6b7280' }}>Loading...</div>
            ) : user ? (
              <UserDropdown user={user} />
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    setAuthMode('login')
                    setAuthModalOpen(true)
                  }}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #3b82f6',
                    borderRadius: '6px',
                    backgroundColor: 'white',
                    color: '#3b82f6',
                    cursor: 'pointer'
                  }}
                >
                  Masuk
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register')
                    setAuthModalOpen(true)
                  }}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #3b82f6',
                    borderRadius: '6px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    cursor: 'pointer'
                  }}
                >
                  Daftar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '24px' }}>
        {!user ? (
          // Show landing page for non-authenticated users
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto', paddingTop: '60px' }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>📊</div>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '16px', color: '#1f2937' }}>
              Selamat Datang di Sinak
            </h2>
            <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '32px', lineHeight: '1.6' }}>
              Platform UMKM untuk pencatatan keuangan dan strategi bisnis berbasis AI. 
              Analisis performa, dapatkan insight, dan tingkatkan bisnis Anda.
            </p>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '48px' }}>
              <button
                onClick={() => {
                  setAuthMode('register')
                  setAuthModalOpen(true)
                }}
                style={{
                  padding: '12px 24px',
                  fontSize: '16px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Mulai Gratis
              </button>
              <button
                onClick={() => {
                  setAuthMode('login')
                  setAuthModalOpen(true)
                }}
                style={{
                  padding: '12px 24px',
                  fontSize: '16px',
                  border: '2px solid #3b82f6',
                  borderRadius: '8px',
                  backgroundColor: 'white',
                  color: '#3b82f6',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Sudah Punya Akun?
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', textAlign: 'left' }}>
              <div style={{ padding: '24px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>📈</div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Analisis Keuangan</h3>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>
                  Import data CSV, agregasi otomatis, dan dashboard real-time untuk memantau performa bisnis Anda.
                </p>
              </div>
              
              <div style={{ padding: '24px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🤖</div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>AI Strategy</h3>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>
                  Dapatkan rekomendasi strategi bisnis, analisis cashflow, dan insight pricing dengan AI Gemini.
                </p>
              </div>
              
              <div style={{ padding: '24px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>📱</div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>PWA Ready</h3>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>
                  Akses dari mana saja, bahkan offline. Install sebagai aplikasi di perangkat Anda.
                </p>
              </div>
            </div>
          </div>
        ) : view === 'dashboard' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '4px' }}>Dashboard Keuangan</h2>
                <p style={{ color: '#6b7280', margin: 0 }}>
                  Selamat datang, {user.displayName || user.email?.split('@')[0]}! Kelola keuangan bisnis Anda di sini.
                </p>
              </div>
              <ImportCsvDialog />
            </div>
            
            {m && (
              <div style={{ 
                backgroundColor: 'white', 
                padding: '24px', 
                border: '1px solid #e5e7eb', 
                borderRadius: '12px',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                  Ringkasan Bulan {m.month}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>Penjualan</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669' }}>{fmtRp(m.salesRp)}</div>
                  </div>
                  <div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>COGS</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626' }}>{fmtRp(m.cogsRp)}</div>
                  </div>
                  <div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>OPEX</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#d97706' }}>{fmtRp(m.opexRp)}</div>
                  </div>
                  <div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>Laba Kotor</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#059669' }}>
                      {fmtRp(m.grossProfitRp)} <span style={{ fontSize: '14px' }}>({(m.grossMargin*100).toFixed(1)}%)</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>Laba Bersih</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                      {fmtRp(m.netProfitRp)} <span style={{ fontSize: '14px' }}>({(m.netMargin*100).toFixed(1)}%)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#fef3c7', border: '1px solid #fbbf24', borderRadius: '8px' }}>
              <div style={{ fontWeight: '600', color: '#92400e', marginBottom: '8px' }}>🚀 Siap untuk Produksi</div>
              <div style={{ color: '#92400e', fontSize: '14px' }}>
                • Firebase Functions setup lengkap<br/>
                • AI Strategy Assistant dengan Gemini 2.5 Flash<br/>
                • PWA dengan offline support<br/>
                • Import CSV & agregasi otomatis
              </div>
            </div>
          </div>
        ) : (
          <AIStrategyDashboard />
        )}
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={setAuthMode}
      />
    </div>
  )
}
