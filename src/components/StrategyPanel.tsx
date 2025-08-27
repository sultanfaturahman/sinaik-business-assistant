// src/components/StrategyPanel.tsx
import React, { useState, useEffect } from "react"
import { runStrategyForUser, getLatestAIResult } from "../lib/ai/runStrategy"
import { buildStrategyContext } from "../lib/ai/contextBuilder"
import { useAuthState } from 'react-firebase-hooks/auth'
import { auth } from '../lib/firebase'

type Plan = {
  diagnosis: string[]
  quickWins: { title: string; impact: string; effort: string; action: string }[]
  initiatives: { title: string; description: string; owner: string; startMonth: string; kpi: string; target: string }[]
  risks?: string[]
  assumptions?: string[]
}

export default function StrategyPanel() {
  const [user] = useAuthState(auth)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hasData, setHasData] = useState(false)

  // Check if user has enough data
  useEffect(() => {
    const checkData = async () => {
      if (!user?.uid) return
      
      try {
        const context = await buildStrategyContext(user.uid, 12)
        setHasData(context.months.length >= 2)
        
        // Try to load existing result
        const existing = await getLatestAIResult(user.uid, 'strategy')
        if (existing) {
          setPlan(existing.resultJson)
        }
      } catch (err) {
        setHasData(false)
      }
    }
    
    checkData()
  }, [user?.uid])

  const handleGenerate = async () => {
    setError(null)
    if (!user?.uid) { 
      setError("Harus login.") 
      return 
    }
    
    if (!hasData) {
      setError("Data belum cukup. Import minimal 2 bulan transaksi.")
      return
    }
    
    setLoading(true)
    try {
      const { result } = await runStrategyForUser(user.uid, 'strategy')
      setPlan(result as Plan)
    } catch (e: any) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div style={{border:"1px solid #eee", borderRadius:8, padding:16}}>
        <h3>Strategi 3–6 Bulan</h3>
        <p style={{color:"orange"}}>Silakan login untuk menggunakan fitur ini.</p>
      </div>
    )
  }

  if (!hasData) {
    return (
      <div style={{border:"1px solid #eee", borderRadius:8, padding:16}}>
        <h3>Strategi 3–6 Bulan</h3>
        <p style={{color:"red"}}>Import minimal 2 bulan data CSV untuk memulai analisis.</p>
        <p style={{fontSize:"small", color:"gray"}}>Data finansial diperlukan agar AI dapat memberikan strategi yang akurat.</p>
      </div>
    )
  }

  return (
    <div style={{border:"1px solid #eee", borderRadius:8, padding:16}}>
      <h3>Strategi 3–6 Bulan</h3>
      <p>Analisis berdasarkan data finansial bulanan Anda (subkoleksi <code>monthly_metrics</code>).</p>
      <button 
        onClick={handleGenerate} 
        disabled={loading}
        style={{
          backgroundColor: loading ? "#ccc" : "#0066cc",
          color: "white",
          border: "none",
          padding: "8px 16px",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer"
        }}
      >
        {loading ? "Menghasilkan..." : "Generate Strategi 3–6 Bulan"}
      </button>
      
      {error && <p style={{color:"crimson", marginTop:8}}>Error: {error}</p>}
      
      {plan && (
        <div style={{marginTop:16}}>
          <h4>✅ Diagnosis</h4>
          <ul>{plan.diagnosis?.map((d,i)=><li key={i}>{d}</li>)}</ul>
          
          <h4>⚡ Quick Wins</h4>
          <ul>{plan.quickWins?.map((q,i)=>(
            <li key={i}>
              <b>{q.title}</b> — Impact: {q.impact}, Effort: {q.effort}. 
              <br />Aksi: {q.action}
            </li>
          ))}</ul>
          
          <h4>🎯 Inisiatif 3–6 Bulan</h4>
          <ul>{plan.initiatives?.map((it,i)=>(
            <li key={i}>
              <b>{it.title}</b> — {it.description}
              <br />Owner: {it.owner}, Mulai: {it.startMonth}, KPI: {it.kpi}, Target: {it.target}
            </li>
          ))}</ul>
          
          {plan.risks?.length ? (
            <>
              <h4>⚠️ Risiko</h4>
              <ul>{plan.risks.map((r,i)=><li key={i}>{r}</li>)}</ul>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
