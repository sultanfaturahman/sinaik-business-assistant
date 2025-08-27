import { parse } from 'csv-parse/sync';
import crypto from 'crypto';
import { normalizeIntRp } from './utils';

export interface CsvTxnRow {
  date: string;
  type: 'income' | 'expense' | 'cogs';
  category: string;
  amountRp: number | string;
  notes?: string;
}

export const parseCsvTransactions = (csvBuffer: Buffer): CsvTxnRow[] => {
  const records = parse(csvBuffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as any[];

  return records.map(r => ({
    date: r.date,
    type: (r.type || '').toLowerCase(),
    category: r.category || 'other',
    amountRp: normalizeIntRp(r.amountRp),
    notes: r.notes || undefined
  }));
};

export const deterministicId = (row: CsvTxnRow): string => {
  const s = `${row.date}|${row.type}|${row.category}|${normalizeIntRp(row.amountRp)}|${row.notes || ''}`;
  return crypto.createHash('sha1').update(s).digest('hex');
};