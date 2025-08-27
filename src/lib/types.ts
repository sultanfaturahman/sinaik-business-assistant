export type TxType = 'income' | 'expense' | 'cogs'

export type Transaction = {
  id: string
  userId: string
  date: string // ISO string
  type: TxType
  category: string
  amountRp: number // integer rupiah
  notes?: string
}

export type MonthlyMetrics = {
  month: string // YYYY-MM
  salesRp: number
  cogsRp: number
  opexRp: number
  grossProfitRp: number
  netProfitRp: number
  grossMargin: number // 0..1
  netMargin: number // 0..1
  momSalesPct?: number
  topExpenses: { category: string; totalRp: number }[]
}

export type UMKMLevel = 'mikro' | 'kecil' | 'menengah' | 'besar'

export type StrategyPlan = {
  umkmLevel: UMKMLevel
  diagnosis: string[]
  quickWins: { title: string; impact: 'rendah'|'sedang'|'tinggi'; effort: 'rendah'|'sedang'|'tinggi'; action: string }[]
  initiatives: { title: string; description: string; owner: string; startMonth: string; kpi: string; target: string }[]
  risks: string[]
  assumptions: string[]
  dataGaps?: string[]
}

export type Cashflow30Plan = {
  diagnosis: string[]
  levers: { title: string; action: string; ETA: string; perkiraanDampakRp: number }[]
  risks: string[]
  dataGaps?: string[]
}

export type PricingReview = {
  skuFindings: { sku: string; issue: string; action: string; perkiraanDampakMarginPct?: number }[]
  guardrails: string[]
  dataGaps?: string[]
}

export type MarketingPlan = {
  channelAudit: { channel: string; finding: string; action: string; expectedLiftPct?: number }[]
  experiments: { name: string; hypothesis: string; metric: string; durationWeeks: number; successCriteria: string }[]
  dataGaps?: string[]
}

export type ContextJSON = {
  company: { name: string; city?: string }
  umkmLevel: UMKMLevel
  window: string // e.g. "2024-09..2025-08"
  months: MonthlyMetrics[]
  last12mTurnoverRp: number
  seasonalityHints?: string[]
  notes?: string[]
}
