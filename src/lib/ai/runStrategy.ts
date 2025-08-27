// src/lib/ai/runStrategy.ts
import { getFirestore, collection, addDoc, serverTimestamp, query, where, orderBy, limit, getDocs } from "firebase/firestore"
import { buildStrategyContext } from "./contextBuilder"
import { 
  generateStrategyPlan,
  generateCashflowPlan,
  generatePricingReview,
  generateMarketingPlan
} from "./client.fixed"

export type AnalysisType = 'strategy' | 'cashflow' | 'pricing' | 'marketing'

export async function runStrategyForUser(uid: string, analysisType: AnalysisType = 'strategy') {
  const db = getFirestore()

  // 1) Build konteks asli dari Firestore
  const contextJson = await buildStrategyContext(uid, 12)
  if (!contextJson.months || contextJson.months.length < 2) {
    throw new Error("Data belum cukup. Import minimal 2 bulan transaksi agar analisis bermakna.")
  }

  // 2) Panggil AI sesuai tipe analisis
  let result: any
  let docType: string

  switch (analysisType) {
    case 'strategy':
      result = await generateStrategyPlan(contextJson)
      docType = 'strategy_plan'
      break
    case 'cashflow':
      result = await generateCashflowPlan(contextJson)
      docType = 'cashflow_plan'
      break
    case 'pricing':
      result = await generatePricingReview(contextJson)
      docType = 'pricing_review'
      break
    case 'marketing':
      result = await generateMarketingPlan(contextJson)
      docType = 'marketing_plan'
      break
    default:
      throw new Error(`Unknown analysis type: ${analysisType}`)
  }

  // 3) Simpan ke Firestore (snapshot + hasil)
  const ref = await addDoc(collection(db, "users", uid, "ai_summaries"), {
    type: docType,
    model: import.meta.env.VITE_GEMINI_MODEL ?? "gemini-2.0-flash-exp",
    contextSnapshot: contextJson,
    resultJson: result,
    createdAt: serverTimestamp(),
    version: 1
  })

  return { id: ref.id, result }
}

// Helper to get latest AI result from Firestore
export async function getLatestAIResult(uid: string, analysisType: AnalysisType) {
  const db = getFirestore()
  const docType = `${analysisType}_plan`
  
  // Simple query without composite index requirement
  // Get all ai_summaries and filter in memory to avoid index requirement
  const q = query(
    collection(db, "users", uid, "ai_summaries"),
    orderBy("createdAt", "desc"),
    limit(10)
  )
  
  const snap = await getDocs(q)
  if (snap.empty) return null
  
  // Filter by type in memory
  const matchingDoc = snap.docs.find(doc => doc.data().type === docType)
  if (!matchingDoc) return null
  
  const docData = matchingDoc.data()
  return {
    id: matchingDoc.id,
    type: docData.type,
    model: docData.model,
    contextSnapshot: docData.contextSnapshot,
    resultJson: docData.resultJson,
    createdAt: docData.createdAt?.toDate(),
    version: docData.version
  }
}
