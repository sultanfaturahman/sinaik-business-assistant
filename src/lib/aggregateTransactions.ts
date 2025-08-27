// src/lib/aggregateTransactions.ts
import { getFirestore, collection, doc, writeBatch, query, where, getDocs, Timestamp } from 'firebase/firestore'
import type { Transaction, MonthlyMetrics } from './types'

interface TransactionDoc {
  userId: string
  date: Timestamp
  type: 'income' | 'expense' | 'cogs'
  category: string
  amountRp: number
  notes?: string
}

/**
 * Convert Firestore Timestamp to Date
 */
function timestampToDate(ts: Timestamp): Date {
  return ts.toDate()
}

/**
 * Get month ID from date (YYYY-MM format)
 */
function getMonthId(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Aggregate transactions into monthly metrics
 */
function aggregateByMonth(transactions: TransactionDoc[]): Record<string, MonthlyMetrics> {
  const monthlyData: Record<string, {
    salesRp: number
    cogsRp: number
    expensesByCategory: Record<string, number>
  }> = {}

  // Group transactions by month
  for (const tx of transactions) {
    const date = timestampToDate(tx.date)
    const monthId = getMonthId(date)
    
    if (!monthlyData[monthId]) {
      monthlyData[monthId] = {
        salesRp: 0,
        cogsRp: 0,
        expensesByCategory: {}
      }
    }

    const monthData = monthlyData[monthId]
    
    switch (tx.type) {
      case 'income':
        monthData.salesRp += tx.amountRp
        break
      case 'cogs':
        monthData.cogsRp += tx.amountRp
        break
      case 'expense':
        monthData.expensesByCategory[tx.category] = 
          (monthData.expensesByCategory[tx.category] || 0) + tx.amountRp
        break
    }
  }

  // Convert to MonthlyMetrics format
  const result: Record<string, MonthlyMetrics> = {}
  
  for (const [monthId, data] of Object.entries(monthlyData)) {
    const { salesRp, cogsRp, expensesByCategory } = data
    const opexRp = Object.values(expensesByCategory).reduce((sum, amt) => sum + amt, 0)
    const grossProfitRp = salesRp - cogsRp
    const netProfitRp = grossProfitRp - opexRp
    const grossMargin = salesRp > 0 ? grossProfitRp / salesRp : 0
    const netMargin = salesRp > 0 ? netProfitRp / salesRp : 0
    
    // Get top 5 expenses
    const topExpenses = Object.entries(expensesByCategory)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([category, totalRp]) => ({ category, totalRp }))

    result[monthId] = {
      month: monthId,
      salesRp,
      cogsRp,
      opexRp,
      grossProfitRp,
      netProfitRp,
      grossMargin,
      netMargin,
      topExpenses
    }
  }

  return result
}

/**
 * Add MoM growth calculations
 */
function addMoMGrowth(monthlyMetrics: Record<string, MonthlyMetrics>): Record<string, MonthlyMetrics> {
  const sortedMonths = Object.keys(monthlyMetrics).sort()
  const result = { ...monthlyMetrics }
  
  for (let i = 1; i < sortedMonths.length; i++) {
    const currentMonth = sortedMonths[i]
    const prevMonth = sortedMonths[i - 1]
    
    const currentSales = result[currentMonth].salesRp
    const prevSales = result[prevMonth].salesRp
    
    if (prevSales > 0) {
      result[currentMonth].momSalesPct = (currentSales - prevSales) / prevSales
    }
  }
  
  return result
}

/**
 * Main function: aggregate user's transactions into monthly metrics
 */
export async function aggregateUserTransactions(uid: string): Promise<void> {
  const db = getFirestore()
  
  console.log('🔄 Starting transaction aggregation for user:', uid)
  
  // 1. Fetch all user transactions
  const transactionsRef = collection(db, `users/${uid}/transactions`)
  const transactionsSnap = await getDocs(transactionsRef)
  
  if (transactionsSnap.empty) {
    console.log('❌ No transactions found for user')
    return
  }
  
  console.log('📊 Found', transactionsSnap.size, 'transactions')
  
  // 2. Convert to TransactionDoc format
  const transactions: TransactionDoc[] = transactionsSnap.docs.map(doc => {
    const data = doc.data()
    return {
      userId: data.userId,
      date: data.date,
      type: data.type,
      category: data.category,
      amountRp: data.amountRp,
      notes: data.notes
    }
  })
  
  // 3. Aggregate by month
  let monthlyMetrics = aggregateByMonth(transactions)
  monthlyMetrics = addMoMGrowth(monthlyMetrics)
  
  console.log('📈 Generated metrics for months:', Object.keys(monthlyMetrics).sort())
  
  // 4. Save to Firestore using batch write
  const batch = writeBatch(db)
  
  for (const [monthId, metrics] of Object.entries(monthlyMetrics)) {
    const monthRef = doc(db, `users/${uid}/monthly_metrics/${monthId}`)
    batch.set(monthRef, {
      ...metrics,
      monthId,
      userId: uid,
      updatedAt: new Date()
    }, { merge: true })
  }
  
  await batch.commit()
  console.log('✅ Monthly metrics saved successfully!')
}

/**
 * Check if user has monthly metrics
 */
export async function hasMonthlyMetrics(uid: string): Promise<boolean> {
  const db = getFirestore()
  const metricsRef = collection(db, `users/${uid}/monthly_metrics`)
  const snap = await getDocs(query(metricsRef))
  return !snap.empty
}
