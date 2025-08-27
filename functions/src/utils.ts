import { Timestamp } from 'firebase-admin/firestore';

export const toDateObj = (d: string | Timestamp): Date => {
  if (!d) return new Date(0);
  if (typeof d === 'string') {
    const parsed = new Date(d);
    return isNaN(parsed.getTime()) ? new Date(0) : parsed;
  }
  return d.toDate();
};

export const monthIdFromDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  return `${y}-${m}`;
};

export const monthBounds = (monthId: string): { start: Date; end: Date } => {
  const [y, m] = monthId.split('-').map(Number);
  const start = new Date(y, (m - 1), 1, 0, 0, 0, 0);
  const end = new Date(y, m, 1, 0, 0, 0, 0); // exclusive
  return { start, end };
};

export const normalizeIntRp = (v: any): number => {
  if (typeof v === 'number') return Math.trunc(v);
  if (typeof v === 'string') {
    const cleaned = v.replace(/[^\d-]/g, '');
    const n = parseInt(cleaned, 10);
    return isNaN(n) ? 0 : n;
  }
  return 0;
};

export const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));