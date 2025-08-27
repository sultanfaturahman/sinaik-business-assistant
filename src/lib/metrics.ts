import type { MonthlyMetrics, Transaction } from './types'

const yymm = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`

export function aggregateMonthly(txs: Transaction[]): MonthlyMetrics[] {
  const byMonth = new Map<string, Transaction[]>()
  for (const t of txs) {
    const m = yymm(new Date(t.date))
    if (!byMonth.has(m)) byMonth.set(m, [])
    byMonth.get(m)!.push(t)
  }
  const months = Array.from(byMonth.keys()).sort()
  const out: MonthlyMetrics[] = []
  for (const m of months) {
    const items = byMonth.get(m)!
    let salesRp = 0, cogsRp = 0, opexRp = 0
    for (const t of items) {
      if (t.type === 'income') salesRp += t.amountRp
      else if (t.type === 'cogs') cogsRp += t.amountRp
      else opexRp += t.amountRp
    }
    const grossProfitRp = salesRp - cogsRp
    const netProfitRp = grossProfitRp - opexRp
    const grossMargin = salesRp ? grossProfitRp / salesRp : 0
    const netMargin = salesRp ? netProfitRp / salesRp : 0

    // top expenses
    const exp = new Map<string, number>()
    for (const t of items) if (t.type !== 'income') exp.set(t.category, (exp.get(t.category)||0) + t.amountRp)
    const topExpenses = Array.from(exp.entries()).map(([category, totalRp]) => ({category, totalRp}))
      .sort((a,b)=>b.totalRp-a.totalRp).slice(0,5)

    out.push({ month: m, salesRp, cogsRp, opexRp, grossProfitRp, netProfitRp, grossMargin, netMargin, topExpenses })
  }

  // add MoM sales growth
  for (let i=1;i<out.length;i++) {
    const prev = out[i-1], cur = out[i]
    cur.momSalesPct = prev.salesRp ? (cur.salesRp - prev.salesRp) / prev.salesRp : undefined
  }

  return out
}

// classify UMKM by 12-month gross turnover (PP 7/2021 Pasal 35 ayat (5))
export function classifyUMKMByTurnover(last12m: number): 'mikro'|'kecil'|'menengah'|'besar' {
  if (last12m <= 2_000_000_000) return 'mikro'
  if (last12m <= 15_000_000_000) return 'kecil'
  if (last12m <= 50_000_000_000) return 'menengah'
  return 'besar'
}
