import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { parseCsvTransactions, deterministicId } from './csv';
import { computeMonthlyMetrics, classifyUMKMByTurnover } from './aggregator';
import { monthBounds, monthIdFromDate, toDateObj } from './utils';
admin.initializeApp();
const REGION = 'asia-southeast2'; // Jakarta
const db = admin.firestore();
const storage = admin.storage();
/**
 * Helper: recompute metrics for a given user + month
 */
async function recomputeMonthForUser(uid, monthId) {
    const { start, end } = monthBounds(monthId);
    const snap = await db.collection(`users/${uid}/transactions`)
        .where('date', '>=', start)
        .where('date', '<', end)
        .get();
    const txns = snap.docs.map(d => d.data());
    const metrics = computeMonthlyMetrics(txns, monthId);
    // compute MoM sales growth (read previous month metrics)
    const [y, m] = monthId.split('-').map(Number);
    const prevMonthId = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
    const prev = await db.doc(`users/${uid}/monthly_metrics/${prevMonthId}`).get();
    if (prev.exists) {
        const prevSales = prev.data().salesRp || 0;
        if (prevSales > 0) {
            metrics.momSalesPct = (metrics.salesRp - prevSales) / prevSales;
        }
        else {
            metrics.momSalesPct = null;
        }
    }
    await db.doc(`users/${uid}/monthly_metrics/${monthId}`).set(metrics, { merge: true });
}
/**
 * Helper: recompute last 12 months turnover & UMKM level
 */
async function recomputeLast12m(uid, refDate = new Date()) {
    const start = new Date(refDate);
    start.setDate(start.getDate() - 365);
    const snap = await db.collection(`users/${uid}/transactions`)
        .where('date', '>=', start)
        .get();
    let turnover = 0;
    for (const d of snap.docs) {
        const t = d.data();
        const amt = typeof t.amountRp === 'number' ? t.amountRp : 0;
        if (t.type === 'income')
            turnover += amt; // treating income as gross sales
    }
    const umkmLevel = classifyUMKMByTurnover(turnover);
    await db.doc(`users/${uid}`).set({
        last12mTurnoverRp: turnover,
        umkmLevel,
        lastRecomputedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
}
/**
 * Trigger: when a transaction is created/updated/deleted
 * Recompute metrics for affected months + last12m classification.
 */
export const onTransactionWrite = onDocumentWritten({
    region: REGION,
    document: 'users/{uid}/transactions/{txnId}',
    retry: false
}, async (event) => {
    const uid = event.params.uid;
    const before = event.data?.before.exists ? event.data?.before.data() : null;
    const after = event.data?.after.exists ? event.data?.after.data() : null;
    const affected = new Set();
    if (before?.date)
        affected.add(monthIdFromDate(toDateObj(before.date)));
    if (after?.date)
        affected.add(monthIdFromDate(toDateObj(after.date)));
    for (const monthId of affected) {
        await recomputeMonthForUser(uid, monthId);
    }
    await recomputeLast12m(uid);
});
/**
 * Storage Trigger: CSV uploaded to imports/{uid}/... -> ingest to transactions
 */
export const onCsvUpload = onObjectFinalized({ region: REGION, retry: false }, async (event) => {
    const name = event.data.name || '';
    const contentType = event.data.contentType || '';
    if (!name.startsWith('imports/'))
        return;
    if (!/\.csv$/i.test(name))
        return;
    if (!contentType.includes('csv') && !contentType.includes('octet-stream')) {
        // still allow generic uploads; many tools set octet-stream
    }
    const parts = name.split('/'); // imports/{uid}/file.csv
    if (parts.length < 3)
        return;
    const uid = parts[1];
    const bucket = storage.bucket(event.data.bucket);
    const file = bucket.file(name);
    const [buf] = await file.download();
    const rows = parseCsvTransactions(buf);
    const batchLimit = 450; // stay below hard limit 500/commit
    let batch = db.batch();
    let countInBatch = 0;
    let total = 0;
    const importRunRef = db.collection(`users/${uid}/import_runs`).doc();
    await importRunRef.set({
        startedAt: admin.firestore.FieldValue.serverTimestamp(),
        filename: parts.slice(2).join('/'),
        status: 'running'
    }, { merge: true });
    try {
        for (const row of rows) {
            const txnId = deterministicId(row);
            const ref = db.doc(`users/${uid}/transactions/${txnId}`);
            const dateVal = new Date(row.date);
            const doc = {
                userId: uid,
                date: admin.firestore.Timestamp.fromDate(isNaN(dateVal.getTime()) ? new Date() : dateVal),
                type: row.type,
                category: row.category || 'other',
                amountRp: typeof row.amountRp === 'number' ? Math.trunc(row.amountRp) : parseInt(String(row.amountRp).replace(/[^\d-]/g, ''), 10) || 0,
                notes: row.notes || null,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            };
            batch.set(ref, doc, { merge: true });
            countInBatch++;
            total++;
            if (countInBatch >= batchLimit) {
                await batch.commit();
                batch = db.batch();
                countInBatch = 0;
            }
        }
        if (countInBatch > 0) {
            await batch.commit();
        }
        await importRunRef.set({
            finishedAt: admin.firestore.FieldValue.serverTimestamp(),
            status: 'succeeded',
            totalRows: rows.length,
            totalImported: total
        }, { merge: true });
        // Recompute all months present in CSV
        const monthIds = new Set();
        for (const r of rows) {
            const d = new Date(r.date);
            const mid = isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (mid)
                monthIds.add(mid);
        }
        for (const m of monthIds) {
            await recomputeMonthForUser(uid, m);
        }
        await recomputeLast12m(uid);
    }
    catch (err) {
        await importRunRef.set({
            finishedAt: admin.firestore.FieldValue.serverTimestamp(),
            status: 'failed',
            error: String(err)
        }, { merge: true });
        throw err;
    }
});
/**
 * HTTPS callable: recompute metrics for a specific month (admin/dev use)
 * data: { monthId: 'YYYY-MM', uid?: '...' } — if uid omitted, use caller's uid
 */
export const recomputeMonthCallable = functions
    .region(REGION)
    .https.onCall(async (data, context) => {
    const auth = context.auth;
    if (!auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Login dibutuhkan.');
    }
    const uid = (data && data.uid) || auth.uid;
    const monthId = (data && data.monthId);
    if (!monthId || !/^\d{4}-\d{2}$/.test(monthId)) {
        throw new functions.https.HttpsError('invalid-argument', 'monthId wajib (YYYY-MM).');
    }
    await recomputeMonthForUser(uid, monthId);
    await recomputeLast12m(uid);
    return { ok: true };
});
