import React, { useState } from 'react';
import Papa, { ParseResult } from 'papaparse';
import { getFirestore, writeBatch, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../lib/firebase';
import { aggregateUserTransactions } from '../lib/aggregateTransactions';

type Row = {
  date: string;
  type: 'income'|'expense'|'cogs';
  category: string;
  amountRp: string | number;
  notes?: string;
};

const CHUNK = 400; // safety under Firestore 500/commit

export default function ImportCsvDialog() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<string>('');
  const [user] = useAuthState(auth);

  const handleParse = async () => {
    if (!file || !user) return;
    setProgress('Parsing CSV ...');

    const rows: Row[] = await new Promise((resolve, reject) => {
      Papa.parse<Row>(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (res: Papa.ParseResult<Row>) => resolve(res.data as Row[]),
        error: reject
      });
    });

    const cleaned = rows.map(r => ({
      date: r.date,
      type: String(r.type || '').toLowerCase() as any,
      category: r.category || 'other',
      amountRp: typeof r.amountRp === 'number' ? Math.trunc(r.amountRp) : parseInt(String(r.amountRp).replace(/[^\d-]/g,''), 10) || 0,
      notes: r.notes || undefined
    }));

    const db = getFirestore();
    let done = 0;
    for (let i = 0; i < cleaned.length; i += CHUNK) {
      const batch = writeBatch(db);
      const chunk = cleaned.slice(i, i + CHUNK);
      for (const row of chunk) {
        const dateVal = new Date(row.date);
        const idBase = `${row.date}|${row.type}|${row.category}|${row.amountRp}|${row.notes || ''}`;
        const id = window.crypto ? Array.from(new Uint8Array(await window.crypto.subtle.digest('SHA-1', new TextEncoder().encode(idBase)))).map(b=>b.toString(16).padStart(2,'0')).join('') : String(Math.random()).slice(2);
        const ref = doc(db, `users/${user.uid}/transactions/${id}`);
        batch.set(ref, {
          userId: user.uid,
          date: isNaN(dateVal.getTime()) ? Timestamp.fromDate(new Date()) : Timestamp.fromDate(dateVal),
          type: row.type,
          category: row.category,
          amountRp: row.amountRp,
          notes: row.notes || null,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
      await batch.commit();
      done += chunk.length;
      setProgress(`Imported ${done} / ${cleaned.length}`);
    }

    setProgress('Selesai. Membuat ringkasan bulanan...');
    
    // Aggregate transactions into monthly metrics
    try {
      await aggregateUserTransactions(user.uid);
      setProgress('Selesai. Data siap untuk analisis AI!');
    } catch (error) {
      console.error('Error aggregating transactions:', error);
      setProgress('Import selesai, tapi ada masalah dengan ringkasan. Silakan refresh halaman.');
    }
    
    setTimeout(() => { 
      setOpen(false); 
      setProgress(''); 
      setFile(null); 
      // Trigger page refresh to show new data
      window.location.reload();
    }, 2000);
  };

  return (
    <div>
      <button onClick={() => setOpen(true)}>Import CSV</button>
      {open && (
        <div style={{border:'1px solid #ddd', padding:16, borderRadius:8, maxWidth:420}}>
          <h3>Import CSV</h3>
          <p>Kolom wajib: <code>date,type,category,amountRp,notes?</code></p>
          <input type="file" accept=".csv,text/csv" onChange={e => setFile(e.target.files?.[0] || null)} />
          <div style={{display:'flex', gap:8, marginTop:12}}>
            <button onClick={handleParse} disabled={!file}>Mulai Import</button>
            <button onClick={() => setOpen(false)}>Batal</button>
          </div>
          {progress && <p style={{marginTop:8}}>{progress}</p>}
        </div>
      )}
    </div>
  );
}