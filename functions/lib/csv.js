import { parse } from 'csv-parse/sync';
import crypto from 'crypto';
import { normalizeIntRp } from './utils';
export const parseCsvTransactions = (csvBuffer) => {
    const records = parse(csvBuffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true
    });
    return records.map(r => ({
        date: r.date,
        type: (r.type || '').toLowerCase(),
        category: r.category || 'other',
        amountRp: normalizeIntRp(r.amountRp),
        notes: r.notes || undefined
    }));
};
export const deterministicId = (row) => {
    const s = `${row.date}|${row.type}|${row.category}|${normalizeIntRp(row.amountRp)}|${row.notes || ''}`;
    return crypto.createHash('sha1').update(s).digest('hex');
};
