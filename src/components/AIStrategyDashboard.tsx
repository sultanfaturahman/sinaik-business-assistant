import React, { useState, useEffect } from 'react'
import { StrategyCard, CashflowCard, PricingCard, MarketingCard } from './StrategyCard'
import { generateSampleContext, buildStrategyContext } from '../lib/ai/contextBuilder'
import { runStrategyForUser, getLatestAIResult } from '../lib/ai/runStrategy'
import { aggregateUserTransactions, hasMonthlyMetrics } from '../lib/aggregateTransactions'
import { AppCheckStatus } from './AppCheckStatus'
import { useAuthState } from 'react-firebase-hooks/auth'
import { auth } from '../lib/firebase'
import type { StrategyPlan, Cashflow30Plan, PricingReview, MarketingPlan, ContextJSON } from '../lib/types'

type AnalysisType = 'strategy' | 'cashflow' | 'pricing' | 'marketing'

interface AIStrategyDashboardProps {
  contextData?: ContextJSON
}

export function AIStrategyDashboard({ contextData }: AIStrategyDashboardProps) {
  const [activeTab, setActiveTab] = useState<AnalysisType>('strategy')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasData, setHasData] = useState(false)
  const [context, setContext] = useState<ContextJSON | null>(null)
  
  // AI Results
  const [strategyPlan, setStrategyPlan] = useState<StrategyPlan | null>(null)
  const [cashflowPlan, setCashflowPlan] = useState<Cashflow30Plan | null>(null)
  const [pricingReview, setPricingReview] = useState<PricingReview | null>(null)
  const [marketingPlan, setMarketingPlan] = useState<MarketingPlan | null>(null)

  // Auth
  const [user] = useAuthState(auth)

  // Check if user has enough data
  useEffect(() => {
    const checkData = async () => {
      if (!user?.uid) return
      
      try {
        const contextData = await buildStrategyContext(user.uid, 12)
        setContext(contextData)
        setHasData(contextData.months.length >= 2)
      } catch (err) {
        setContext(null)
        setHasData(false)
      }
    }
    
    checkData()
  }, [user?.uid])

  // Load existing results on mount
  useEffect(() => {
    const loadResults = async () => {
      if (!user?.uid || !hasData) return
      
      try {
        const [strategy, cashflow, pricing, marketing] = await Promise.all([
          getLatestAIResult(user.uid, 'strategy'),
          getLatestAIResult(user.uid, 'cashflow'), 
          getLatestAIResult(user.uid, 'pricing'),
          getLatestAIResult(user.uid, 'marketing')
        ])
        
        if (strategy) setStrategyPlan(strategy.resultJson)
        if (cashflow) setCashflowPlan(cashflow.resultJson)
        if (pricing) setPricingReview(pricing.resultJson)
        if (marketing) setMarketingPlan(marketing.resultJson)
      } catch (err) {
        console.error('Failed to load existing results:', err)
      }
    }
    
    loadResults()
  }, [user?.uid, hasData])

  const handleGenerate = async (type: AnalysisType) => {
    if (!user?.uid) {
      setError('Harus login untuk menggunakan fitur ini.')
      return
    }
    
    if (!hasData) {
      setError('Data belum cukup. Import minimal 2 bulan transaksi.')
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const { result } = await runStrategyForUser(user.uid, type)
      
      switch (type) {
        case 'strategy':
          setStrategyPlan(result)
          break
        case 'cashflow':
          setCashflowPlan(result)
          break
        case 'pricing':
          setPricingReview(result)
          break
        case 'marketing':
          setMarketingPlan(result)
          break
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const handleRefreshData = async () => {
    if (!user?.uid) return
    
    setLoading(true)
    setError(null)
    
    try {
      // Check if user has transactions but no monthly metrics
      const hasMetrics = await hasMonthlyMetrics(user.uid)
      
      if (!hasMetrics) {
        // Aggregate transactions into monthly metrics
        await aggregateUserTransactions(user.uid)
      }
      
      // Reload context data
      const contextData = await buildStrategyContext(user.uid, 12)
      setContext(contextData)
      setHasData(contextData.months.length >= 2)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ulang data')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'strategy', label: 'Strategi 3-6 Bulan', icon: '🎯' },
    { id: 'cashflow', label: 'Arus Kas 30 Hari', icon: '💰' },
    { id: 'pricing', label: 'Review Pricing', icon: '💲' },
    { id: 'marketing', label: 'Rencana Marketing', icon: '📈' }
  ] as const

  const hasResult = (type: AnalysisType) => {
    switch (type) {
      case 'strategy': return !!strategyPlan
      case 'cashflow': return !!cashflowPlan
      case 'pricing': return !!pricingReview
      case 'marketing': return !!marketingPlan
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Context Info */}
      {context && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h2 className="font-semibold text-blue-900 mb-2">📊 Data Konteks</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-blue-600 font-medium">{context.company.name}</div>
              {context.company.city && (
                <div className="text-blue-500">{context.company.city}</div>
              )}
            </div>
            <div>
              <div className="text-blue-600 font-medium">UMKM {context.umkmLevel}</div>
              <div className="text-blue-500">Periode: {context.window}</div>
            </div>
            <div>
              <div className="text-blue-600 font-medium">{context.months.length} bulan data</div>
              <div className="text-blue-500">Omzet 12bln: Rp {(context.last12mTurnoverRp / 1_000_000_000).toFixed(1)}M</div>
            </div>
            <div>
            <div className="text-blue-600 font-medium">AI Ready</div>
            <div className="text-blue-500">Gemini 2.5 Flash</div>
          </div>
        </div>
      </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AnalysisType)}
              className={`
                py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2
                ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {hasResult(tab.id as AnalysisType) && (
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Generate Button */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">AI Strategy Assistant</h1>
            <AppCheckStatus />
          </div>
          <p className="text-gray-600">
            {tabs.find(t => t.id === activeTab)?.label} - Powered by Gemini 2.5 Flash
          </p>
        </div>
        
        {!user ? (
          <div className="text-orange-600 px-4 py-2 bg-orange-50 rounded-lg">
            Silakan login untuk menggunakan AI Assistant
          </div>
        ) : !hasData ? (
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefreshData}
              disabled={loading}
              className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Loading...
                </>
              ) : (
                <>
                  <span>🔄</span>
                  Refresh Data
                </>
              )}
            </button>
            <div className="text-red-600 px-4 py-2 bg-red-50 rounded-lg">
              Import CSV minimal 2 bulan untuk analisis
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefreshData}
              disabled={loading}
              className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
              title="Refresh data dari transaksi"
            >
              <span>🔄</span>
              Refresh
            </button>
            <button
              onClick={() => handleGenerate(activeTab)}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Generating...
                </>
              ) : (
                <>
                  <span>✨</span>
                  Generate {tabs.find(t => t.id === activeTab)?.label}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-500">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                {error}
                {error?.includes('VITE_GEMINI_API_KEY') && (
                  <div className="mt-2">
                    Pastikan Anda sudah mengisi <code className="bg-red-100 px-1 rounded">VITE_GEMINI_API_KEY</code> di file <code className="bg-red-100 px-1 rounded">.env</code>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="min-h-[400px]">
        {activeTab === 'strategy' && (
          <div>
            {!user ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🔒</div>
                <p>Silakan login untuk menggunakan AI Strategy Assistant</p>
              </div>
            ) : !hasData ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">📊</div>
                <p>Import data CSV minimal 2 bulan untuk memulai analisis</p>
                <p className="text-sm mt-2">Data finansial diperlukan agar AI dapat memberikan strategi yang akurat</p>
              </div>
            ) : loading && !strategyPlan ? (
              <StrategyCard plan={{} as StrategyPlan} loading={true} />
            ) : strategyPlan ? (
              <StrategyCard plan={strategyPlan} />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🎯</div>
                <p>Klik "Generate Strategi 3-6 Bulan" untuk memulai analisis AI</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'cashflow' && (
          <div>
            {!user ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🔒</div>
                <p>Silakan login untuk menggunakan AI Strategy Assistant</p>
              </div>
            ) : !hasData ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">📊</div>
                <p>Import data CSV minimal 2 bulan untuk analisis cashflow</p>
                <p className="text-sm mt-2">Data finansial diperlukan agar AI dapat memberikan analisis yang akurat</p>
              </div>
            ) : loading && !cashflowPlan ? (
              <CashflowCard plan={{} as Cashflow30Plan} loading={true} />
            ) : cashflowPlan ? (
              <CashflowCard plan={cashflowPlan} />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">💰</div>
                <p>Klik "Generate Arus Kas 30 Hari" untuk analisis cashflow</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pricing' && (
          <div>
            {!user ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🔒</div>
                <p>Silakan login untuk menggunakan AI Strategy Assistant</p>
              </div>
            ) : !hasData ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">📊</div>
                <p>Import data CSV minimal 2 bulan untuk review pricing</p>
                <p className="text-sm mt-2">Data finansial diperlukan agar AI dapat memberikan analisis yang akurat</p>
              </div>
            ) : loading && !pricingReview ? (
              <PricingCard review={{} as PricingReview} loading={true} />
            ) : pricingReview ? (
              <PricingCard review={pricingReview} />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">💲</div>
                <p>Klik "Generate Review Pricing" untuk analisis harga & margin</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'marketing' && (
          <div>
            {!user ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🔒</div>
                <p>Silakan login untuk menggunakan AI Strategy Assistant</p>
              </div>
            ) : !hasData ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">📊</div>
                <p>Import data CSV minimal 2 bulan untuk rencana marketing</p>
                <p className="text-sm mt-2">Data finansial diperlukan agar AI dapat memberikan analisis yang akurat</p>
              </div>
            ) : loading && !marketingPlan ? (
              <MarketingCard plan={{} as MarketingPlan} loading={true} />
            ) : marketingPlan ? (
              <MarketingCard plan={marketingPlan} />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">📈</div>
                <p>Klik "Generate Rencana Marketing" untuk strategi pemasaran</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-gray-500 border-t pt-4">
        <p>
          AI Strategy Assistant menggunakan Gemini 2.5 Flash dengan structured JSON output. 
          {context && `Hasil analisis berdasarkan data finansial ${context.months.length} bulan terakhir.`}
        </p>
      </div>
    </div>
  )
}