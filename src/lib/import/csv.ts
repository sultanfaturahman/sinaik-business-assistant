import Papa, { ParseResult } from 'papaparse';

export type TxnCsv = {
  date: string;
  type: 'income'|'expense'|'cogs';
  category: string;
  amountRp: string | number;
  notes?: string;
};

export async function parseCsvFile(file: File): Promise<TxnCsv[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<TxnCsv>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (res: Papa.ParseResult<TxnCsv>) => resolve(res.data as TxnCsv[]),
      error: reject
    });
  });
}