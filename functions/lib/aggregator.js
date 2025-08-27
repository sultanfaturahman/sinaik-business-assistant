import { toDateObj, monthIdFromDate, normalizeIntRp, clamp } from './utils';
export const computeMonthlyMetrics = (txns, monthId) => {
    let sales = 0, cogs = 0, opex = 0;
    const expenseByCat = {};
    for (const t of txns) {
        const amt = normalizeIntRp(t.amountRp ?? t.amount ?? 0);
        if (t.type === 'income')
            sales += amt;
        else if (t.type === 'cogs')
            cogs += amt;
        else if (t.type === 'expense') {
            opex += amt;
            expenseByCat[t.category || 'other'] = (expenseByCat[t.category || 'other'] || 0) + amt;
        }
    }
    const grossProfit = sales - cogs;
    const netProfit = grossProfit - opex;
    const grossMargin = sales > 0 ? clamp(grossProfit / sales, -10, 10) : 0;
    const netMargin = sales > 0 ? clamp(netProfit / sales, -10, 10) : 0;
    const topExpenses = Object.entries(expenseByCat)
        .map(([category, totalRp]) => ({ category, totalRp }))
        .sort((a, b) => b.totalRp - a.totalRp)
        .slice(0, 5);
    // If monthId not provided, derive from first txn (or current month fallback)
    const derivedMonthId = monthId ?? (txns[0] ? monthIdFromDate(toDateObj(txns[0].date)) : monthIdFromDate(new Date()));
    return {
        monthId: derivedMonthId,
        salesRp: sales,
        cogsRp: cogs,
        opexRp: opex,
        grossProfitRp: grossProfit,
        netProfitRp: netProfit,
        grossMargin,
        netMargin,
        topExpenses,
        updatedAtMillis: Date.now()
    };
};
export const classifyUMKMByTurnover = (turnover12mRp) => {
    if (turnover12mRp <= 2000000000)
        return 'mikro';
    if (turnover12mRp <= 15000000000)
        return 'kecil';
    if (turnover12mRp <= 50000000000)
        return 'menengah';
    return 'besar';
};
