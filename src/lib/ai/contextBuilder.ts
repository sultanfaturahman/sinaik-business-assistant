import type { MonthlyMetrics, ContextJSON, UMKMLevel } from '../types'
import {
  getFirestore, collection, query, orderBy, limit, getDocs, doc, getDoc
} from "firebase/firestore"

/**
 * Classify UMKM level based on 12-month turnover according to PP 7/2021 Pasal 35(5)
 * - Mikro: ≤ Rp 2M
 * - Kecil: > 2M - 15M  
 * - Menengah: > 15M - 50M
 * - Besar: > 50M
 */
export function classifyUMKMByTurnover(turnoverRp: number): UMKMLevel {
  if (turnoverRp <= 2_000_000_000) return 'mikro'
  if (turnoverRp <= 15_000_000_000) return 'kecil'  
  if (turnoverRp <= 50_000_000_000) return 'menengah'
  return 'besar'
}

/**
 * Calculate 12-month turnover from monthly metrics
 */
export function calculateLast12mTurnover(months: MonthlyMetrics[]): number {
  return months.reduce((sum, m) => sum + m.salesRp, 0)
}

/**
 * Add MoM growth percentage to monthly metrics
 */
export function addMoMGrowth(months: MonthlyMetrics[]): MonthlyMetrics[] {
  return months.map((current, index) => {
    if (index === 0) return current
    
    const previous = months[index - 1]
    const momSalesPct = previous.salesRp > 0 
      ? (current.salesRp - previous.salesRp) / previous.salesRp 
      : 0
    
    return { ...current, momSalesPct }
  })
}

/**
 * Generate window string from month range
 */
export function generateWindow(months: MonthlyMetrics[]): string {
  if (months.length === 0) return ''
  const sorted = [...months].sort((a, b) => a.month.localeCompare(b.month))
  const first = sorted[0].month
  const last = sorted[sorted.length - 1].month
  return `${first}..${last}`
}

interface ContextBuilderOptions {
  companyName?: string
  companyCity?: string
  seasonalityHints?: string[]
  notes?: string[]
}

/**
 * Build Context JSON for AI from monthly metrics data
 */
export function buildContextJSON(
  months: MonthlyMetrics[], 
  options: ContextBuilderOptions = {}
): ContextJSON {
  const { 
    companyName = 'UMKM', 
    companyCity, 
    seasonalityHints = [], 
    notes = [] 
  } = options

  // Sort months chronologically and add MoM growth
  const sortedMonths = [...months].sort((a, b) => a.month.localeCompare(b.month))
  const monthsWithMoM = addMoMGrowth(sortedMonths)
  
  // Calculate metrics
  const last12mTurnoverRp = calculateLast12mTurnover(monthsWithMoM)
  const umkmLevel = classifyUMKMByTurnover(last12mTurnoverRp)
  const window = generateWindow(monthsWithMoM)

  return {
    company: { 
      name: companyName,
      ...(companyCity && { city: companyCity })
    },
    umkmLevel,
    window,
    months: monthsWithMoM,
    last12mTurnoverRp,
    ...(seasonalityHints.length > 0 && { seasonalityHints }),
    ...(notes.length > 0 && { notes })
  }
}

/**
 * Build Context JSON for last N months from monthly metrics
 */
export function buildContextJSONFromLast(
  allMonths: MonthlyMetrics[], 
  lastNMonths: number = 12,
  options: ContextBuilderOptions = {}
): ContextJSON {
  const sorted = [...allMonths].sort((a, b) => b.month.localeCompare(a.month))
  const recentMonths = sorted.slice(0, lastNMonths).reverse()
  
  return buildContextJSON(recentMonths, options)
}

/**
 * Example usage - generate sample context for testing
 */
export function generateSampleContext(): ContextJSON {
  const sampleMonths: MonthlyMetrics[] = [
    {
      month: '2025-06',
      salesRp: 92_000_000,
      cogsRp: 51_000_000, 
      opexRp: 24_000_000,
      grossProfitRp: 41_000_000,
      netProfitRp: 17_000_000,
      grossMargin: 0.445,
      netMargin: 0.185,
      topExpenses: [
        { category: 'gaji', totalRp: 12_000_000 },
        { category: 'marketing', totalRp: 6_000_000 }
      ]
    },
    {
      month: '2025-07',
      salesRp: 104_000_000,
      cogsRp: 56_000_000,
      opexRp: 25_500_000, 
      grossProfitRp: 48_000_000,
      netProfitRp: 22_500_000,
      grossMargin: 0.462,
      netMargin: 0.216,
      topExpenses: [
        { category: 'gaji', totalRp: 12_000_000 },
        { category: 'marketing', totalRp: 6_500_000 }
      ]
    }
  ]

  return buildContextJSON(sampleMonths, {
    companyName: 'Toko Mawar',
    companyCity: 'Bandung',
    seasonalityHints: ['peak: Ramadhan', 'low: Jan-Feb'],
    notes: ['Mulai iklan Meta Mei 2025']
  })
}

/**
 * Build real strategy context from Firestore user data
 */
export async function buildStrategyContext(uid: string, takeMonths = 12): Promise<ContextJSON> {
  const db = getFirestore()

  // 1) Ambil monthly_metrics terakhir (urut desc, ambil N, lalu dibalik)
  const mmRef = collection(db, "users", uid, "monthly_metrics")
  const q = query(mmRef, orderBy("monthId", "desc"), limit(takeMonths))
  const snap = await getDocs(q)
  
  if (snap.empty) {
    throw new Error("Data belum cukup. Import minimal 2 bulan transaksi agar analisis bermakna.")
  }

  const monthsData = snap.docs.map(d => {
    const data = d.data()
    return {
      month: data.monthId,
      salesRp: data.salesRp || 0,
      cogsRp: data.cogsRp || 0,
      opexRp: data.opexRp || 0,
      grossProfitRp: data.grossProfitRp || (data.salesRp - data.cogsRp),
      netProfitRp: data.netProfitRp || (data.salesRp - data.cogsRp - data.opexRp),
      grossMargin: data.grossMargin ?? (data.salesRp ? (data.salesRp - (data.cogsRp||0)) / data.salesRp : 0),
      netMargin: data.netMargin ?? (data.salesRp ? (data.salesRp - (data.cogsRp||0) - (data.opexRp||0)) / data.salesRp : 0),
      topExpenses: data.topExpenses || []
    } as MonthlyMetrics
  })

  // Sort ascending by month
  const monthsAsc = monthsData.reverse()

  if (monthsAsc.length < 2) {
    throw new Error("Data belum cukup. Import minimal 2 bulan transaksi agar analisis bermakna.")
  }

  // 2) Ambil info user (umkmLevel & profile)
  const userSnap = await getDoc(doc(db, "users", uid))
  const userData = userSnap.exists() ? (userSnap.data() as any) : {}
  
  // Infer seasonality from data
  function inferSeasonality(months: MonthlyMetrics[]): string[] {
    if (months.length < 3) return []
    const sorted = [...months].sort((a, b) => (b.salesRp||0) - (a.salesRp||0))
    const peaks = sorted.slice(0, 2).map(m => `peak: ${m.month}`)
    const lows = sorted.slice(-2).map(m => `low: ${m.month}`)
    return [...peaks, ...lows]
  }

  return buildContextJSON(monthsAsc, {
    companyName: userData.profile?.displayName || userData.profile?.name || 'Bisnis Anda',
    companyCity: userData.profile?.city,
    seasonalityHints: inferSeasonality(monthsAsc),
    notes: userData.notes || []
  })
}