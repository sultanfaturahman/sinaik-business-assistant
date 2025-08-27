import { Type } from '@google/genai'
import type { StrategyPlan } from '../types'

// JSON schema for structured output
export const StrategyPlanSchema = {
  type: Type.OBJECT,
  properties: {
    umkmLevel: { type: Type.STRING, enum: ['mikro','kecil','menengah','besar'] },
    diagnosis: { type: Type.ARRAY, items: { type: Type.STRING } },
    quickWins: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        impact: { type: Type.STRING, enum: ['rendah','sedang','tinggi'] },
        effort: { type: Type.STRING, enum: ['rendah','sedang','tinggi'] },
        action: { type: Type.STRING }
      },
      required: ['title','impact','effort','action']
    } },
    initiatives: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        owner: { type: Type.STRING },
        startMonth: { type: Type.STRING },
        kpi: { type: Type.STRING },
        target: { type: Type.STRING }
      },
      required: ['title','description','owner','startMonth','kpi','target']
    } },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } },
    assumptions: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['umkmLevel','diagnosis','quickWins','initiatives']
} as const

// Additional schemas for other AI functions
export const Cashflow30Schema = {
  type: Type.OBJECT,
  properties: {
    diagnosis: { type: Type.ARRAY, items: { type: Type.STRING } },
    levers: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        action: { type: Type.STRING },
        ETA: { type: Type.STRING },
        perkiraanDampakRp: { type: Type.INTEGER }
      },
      required: ['title','action','ETA','perkiraanDampakRp']
    } },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } },
    dataGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['levers']
} as const

export const PricingReviewSchema = {
  type: Type.OBJECT,
  properties: {
    skuFindings: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        sku: { type: Type.STRING },
        issue: { type: Type.STRING },
        action: { type: Type.STRING },
        perkiraanDampakMarginPct: { type: Type.NUMBER }
      },
      required: ['sku','issue','action']
    } },
    guardrails: { type: Type.ARRAY, items: { type: Type.STRING } },
    dataGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['skuFindings']
} as const

export const MarketingPlanSchema = {
  type: Type.OBJECT,
  properties: {
    channelAudit: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        channel: { type: Type.STRING },
        finding: { type: Type.STRING },
        action: { type: Type.STRING },
        expectedLiftPct: { type: Type.NUMBER }
      },
      required: ['channel','finding','action']
    } },
    experiments: { type: Type.ARRAY, items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        hypothesis: { type: Type.STRING },
        metric: { type: Type.STRING },
        durationWeeks: { type: Type.INTEGER },
        successCriteria: { type: Type.STRING }
      },
      required: ['name','hypothesis','metric','durationWeeks','successCriteria']
    } },
    dataGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['channelAudit','experiments']
} as const

export type { StrategyPlan }
