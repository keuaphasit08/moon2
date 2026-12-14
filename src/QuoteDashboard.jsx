import React, { useEffect, useState } from 'react';
import { errorMessage } from './content-api';
import { quoteStatusCounts } from './quotes-api';

const labels = {
  new: 'คำขอใหม่ · รอติดต่อ',
  contacted: 'ติดต่อแล้ว · รอเสนอราคา',
  quoted: 'ส่งราคาแล้ว',
  closed: 'ปิดงานแล้ว',
};

export default function QuoteDashboard({ openQuotes }) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ loading: true });

  useEffect(() => {
    let active = true;
    quoteStatusCounts().then(
      counts => { if (active) setResult({ counts }); },
      error => { if (active) setResult({ error: errorMessage(error) }); },
    );
    return () => { active = false; };
  }, [revision]);

  return <section aria-labelledby="quote-dashboard-title" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="quote-dashboard-title" className="text-2xl font-bold">สรุปคำขอใบเสนอราคา</h2>
      <button type="button" disabled={result.loading} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50" onClick={() => {
        setResult({ loading: true });
        setRevision(value => value + 1);
      }}>อัปเดตยอด</button>
    </div>
    {result.loading && <p role="status">กำลังโหลดสรุปคำขอ…</p>}
    {result.error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">โหลดสรุปคำขอไม่สำเร็จ {result.error}</p>}
    {result.counts && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(labels).map(([status, label]) => (
        <button key={status} type="button" onClick={() => openQuotes(status)} className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-left hover:border-violet-600">
          <span className="block text-sm">{label}</span>
          <span className="mt-2 block text-2xl font-bold text-violet-800">{result.counts[status].toLocaleString('th-TH')}</span>
        </button>
      ))}
    </div>}
    <button type="button" className="text-violet-700 underline" onClick={() => openQuotes('')}>ดูคำขอทั้งหมด</button>
  </section>;
}
