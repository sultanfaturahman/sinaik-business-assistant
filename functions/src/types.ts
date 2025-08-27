import type { Timestamp } from "firebase-admin/firestore";

export type TxnType = 'income' | 'expense' | 'cogs';

export interface TransactionDoc {
  userId: string;
  date: string | Timestamp;   // ISO or Firestore Timestamp
  type: TxnType;
  category: string;
  amountRp: number;           // integer rupiah
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MonthlyMetrics {
  monthId: string;           // YYYY-MM
  salesRp: number;
  cogsRp: number;
  opexRp: number;
  grossProfitRp: number;
  netProfitRp: number;
  grossMargin: number;       // 0..1
  netMargin: number;         // 0..1
  momSalesPct?: number;      // -1..+inf
  topExpenses: { category: string; totalRp: number }[];
  updatedAtMillis: number;
}

export type UMKMLevel = 'mikro' | 'kecil' | 'menengah' | 'besar';