import React from 'react'
import type { StrategyPlan, Cashflow30Plan, PricingReview, MarketingPlan } from '../lib/types'
import { fmtRp } from '../lib/money'

interface StrategyCardProps {
  plan: StrategyPlan
  loading?: boolean
}

export function StrategyCard({ plan, loading }: StrategyCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  const getImpactColor = (impact: string) => {
    switch(impact) {
      case 'tinggi': return 'bg-red-100 text-red-800'
      case 'sedang': return 'bg-yellow-100 text-yellow-800'  
      case 'rendah': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getEffortColor = (effort: string) => {
    switch(effort) {
      case 'tinggi': return 'bg-red-50 border-red-200'
      case 'sedang': return 'bg-yellow-50 border-yellow-200'
      case 'rendah': return 'bg-green-50 border-green-200'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Rencana Strategis</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          UMKM {plan.umkmLevel}
        </span>
      </div>

      {/* Diagnosis */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🔍 Diagnosis</h3>
        <ul className="space-y-2">
          {plan.diagnosis?.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></span>
              <span className="text-gray-700">{item}</span>
            </li>
          )) || (
            <li className="text-gray-500 italic">Data diagnosis tidak tersedia</li>
          )}
        </ul>
      </div>

      {/* Quick Wins */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">⚡ Quick Wins (1-4 minggu)</h3>
        <div className="space-y-3">
          {plan.quickWins?.map((win, index) => (
            <div key={index} className={`border rounded-lg p-4 ${getEffortColor(win.effort)}`}>
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{win.title}</h4>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(win.impact)}`}>
                    Impact: {win.impact}
                  </span>
                  <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    Effort: {win.effort}
                  </span>
                </div>
              </div>
              <p className="text-gray-700 text-sm">{win.action}</p>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data quick wins tidak tersedia</div>
          )}
        </div>
      </div>

      {/* Initiatives */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🎯 Inisiatif (3-6 bulan)</h3>
        <div className="space-y-4">
          {plan.initiatives?.map((initiative, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{initiative.title}</h4>
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                  Start: {initiative.startMonth}
                </span>
              </div>
              <p className="text-gray-700 mb-3">{initiative.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">Owner:</span>
                  <span className="ml-1 font-medium">{initiative.owner}</span>
                </div>
                <div>
                  <span className="text-gray-500">KPI:</span>
                  <span className="ml-1 font-medium">{initiative.kpi}</span>
                </div>
                <div>
                  <span className="text-gray-500">Target:</span>
                  <span className="ml-1 font-medium">{initiative.target}</span>
                </div>
              </div>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data inisiatif tidak tersedia</div>
          )}
        </div>
      </div>

      {/* Risks & Assumptions */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-medium text-gray-900 mb-3">⚠️ Risiko</h3>
          <ul className="space-y-1">
            {plan.risks?.map((risk, index) => (
              <li key={index} className="text-gray-700 text-sm flex items-start gap-2">
                <span className="text-red-500 mt-1">•</span>
                {risk}
              </li>
            )) || (
              <li className="text-gray-500 italic">Data risiko tidak tersedia</li>
            )}
          </ul>
        </div>
        <div>
          <h3 className="font-medium text-gray-900 mb-3">💭 Asumsi</h3>
          <ul className="space-y-1">
            {plan.assumptions?.map((assumption, index) => (
              <li key={index} className="text-gray-700 text-sm flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {assumption}
              </li>
            )) || (
              <li className="text-gray-500 italic">Data asumsi tidak tersedia</li>
            )}
          </ul>
        </div>
      </div>

      {/* Data Gaps */}
      {plan.dataGaps && plan.dataGaps.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">📊 Data yang Diperlukan</h3>
          <ul className="space-y-1">
            {plan.dataGaps.map((gap, index) => (
              <li key={index} className="text-yellow-700 text-sm flex items-start gap-2">
                <span className="text-yellow-500 mt-1">•</span>
                {gap}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

interface CashflowCardProps {
  plan: Cashflow30Plan
  loading?: boolean
}

export function CashflowCard({ plan, loading }: CashflowCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-16 bg-gray-200 rounded"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">💰 Rencana Arus Kas 30 Hari</h2>

      {/* Diagnosis */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🔍 Diagnosis</h3>
        <ul className="space-y-2">
          {plan.diagnosis?.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></span>
              <span className="text-gray-700">{item}</span>
            </li>
          )) || (
            <li className="text-gray-500 italic">Data diagnosis tidak tersedia</li>
          )}
        </ul>
      </div>

      {/* Levers */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🎚️ Tuas Perbaikan</h3>
        <div className="space-y-4">
          {plan.levers?.map((lever, index) => (
            <div key={index} className="border rounded-lg p-4 bg-green-50 border-green-200">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{lever.title}</h4>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Dampak Estimasi</div>
                  <div className="font-bold text-green-600">{fmtRp(lever.perkiraanDampakRp)}</div>
                </div>
              </div>
              <p className="text-gray-700 mb-2">{lever.action}</p>
              <div className="text-sm text-gray-500">
                <span className="font-medium">ETA:</span> {lever.ETA}
              </div>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data tuas perbaikan tidak tersedia</div>
          )}
        </div>
      </div>

      {/* Risks */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">⚠️ Risiko</h3>
        <ul className="space-y-1">
          {plan.risks?.map((risk, index) => (
            <li key={index} className="text-gray-700 text-sm flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              {risk}
            </li>
          )) || (
            <li className="text-gray-500 italic">Data risiko tidak tersedia</li>
          )}
        </ul>
      </div>
    </div>
  )
}

interface PricingCardProps {
  review: PricingReview
  loading?: boolean
}

export function PricingCard({ review, loading }: PricingCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">💲 Review Pricing & Margin</h2>

      {/* SKU Findings */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">📊 Temuan SKU</h3>
        <div className="space-y-3">
          {review.skuFindings?.map((finding, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{finding.sku}</h4>
                {finding.perkiraanDampakMarginPct && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                    +{(finding.perkiraanDampakMarginPct * 100).toFixed(1)}% margin
                  </span>
                )}
              </div>
              <div className="text-sm text-red-600 mb-2">
                <span className="font-medium">Issue:</span> {finding.issue}
              </div>
              <div className="text-sm text-gray-700">
                <span className="font-medium">Action:</span> {finding.action}
              </div>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data temuan SKU tidak tersedia</div>
          )}
        </div>
      </div>

      {/* Guardrails */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🛡️ Guardrails</h3>
        <ul className="space-y-1">
          {review.guardrails?.map((guardrail, index) => (
            <li key={index} className="text-gray-700 text-sm flex items-start gap-2">
              <span className="text-blue-500 mt-1">•</span>
              {guardrail}
            </li>
          )) || (
            <li className="text-gray-500 italic">Data guardrails tidak tersedia</li>
          )}
        </ul>
      </div>
    </div>
  )
}

interface MarketingCardProps {
  plan: MarketingPlan
  loading?: boolean
}

export function MarketingCard({ plan, loading }: MarketingCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-16 bg-gray-200 rounded"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">📈 Rencana Marketing</h2>

      {/* Channel Audit */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🔍 Audit Kanal</h3>
        <div className="space-y-3">
          {plan.channelAudit?.map((audit, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{audit.channel}</h4>
                {audit.expectedLiftPct && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                    +{(audit.expectedLiftPct * 100).toFixed(0)}% lift
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-700 mb-2">
                <span className="font-medium">Finding:</span> {audit.finding}
              </div>
              <div className="text-sm text-gray-700">
                <span className="font-medium">Action:</span> {audit.action}
              </div>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data audit kanal tidak tersedia</div>
          )}
        </div>
      </div>

      {/* Experiments */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">🧪 Eksperimen</h3>
        <div className="space-y-4">
          {plan.experiments?.map((exp, index) => (
            <div key={index} className="border rounded-lg p-4 bg-purple-50 border-purple-200">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{exp.name}</h4>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                  {exp.durationWeeks} minggu
                </span>
              </div>
              <div className="text-sm text-gray-700 mb-2">
                <span className="font-medium">Hipotesis:</span> {exp.hypothesis}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">Metric:</span>
                  <span className="ml-1 font-medium">{exp.metric}</span>
                </div>
                <div>
                  <span className="text-gray-500">Success:</span>
                  <span className="ml-1 font-medium">{exp.successCriteria}</span>
                </div>
              </div>
            </div>
          )) || (
            <div className="text-gray-500 italic">Data eksperimen tidak tersedia</div>
          )}
        </div>
      </div>
    </div>
  )
}