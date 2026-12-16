import React, { useEffect, useRef, useState } from 'react';
import { galleryEntries } from './galleries';

const field = 'w-full rounded-lg border border-slate-300 bg-white p-2';
const button = 'rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-50';

function GallerySection({ section, title, draft, edit, uploadImage, recent, setRecent }) {
  const [productId, setProductId] = useState('');
  const newNameField = useRef(null);
  const entries = galleryEntries(draft, section);
  const products = new Map(draft.products.map(product => [product.id, product]));
  const recentId = recent?.section === section ? recent.id : undefined;

  useEffect(() => {
    if (recentId) newNameField.current?.focus();
  }, [recentId]);

  function editEntries(change, notice) {
    edit(next => {
      const current = galleryEntries(next, section);
      next.galleries = { ...next.galleries, [section]: change(current) };
    }, notice);
  }

  function update(id, fields) {
    editEntries(items => items.map(item => item.id === id ? { ...item, ...fields } : item));
  }

  function add(fields) {
    const id = crypto.randomUUID();
    editEntries(items => [{ id, ...fields }, ...items], 'เพิ่มรูปในฉบับร่างแล้ว กดบันทึกและเผยแพร่เมื่อพร้อม');
    setRecent({ section, id });
  }

  function move(index, offset) {
    editEntries(items => {
      const ordered = [...items];
      [ordered[index], ordered[index + offset]] = [ordered[index + offset], ordered[index]];
      return ordered;
    });
  }

  return <section aria-label={title} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
    <h3 className="text-lg font-semibold">{title}</h3>
    <div className="flex flex-wrap items-end gap-3">
      <label className="min-w-48 flex-1">เลือกสินค้าจากแคตตาล็อก
        <select className={`${field} mt-1`} value={productId} onChange={e => setProductId(e.target.value)}>
          <option value="">เลือกสินค้า</option>
          {draft.products.filter(product => product.visible !== false && product.image).map(product => (
            <option key={product.id} value={product.id} disabled={entries.some(entry => entry.productId === product.id)}>{product.name}</option>
          ))}
        </select>
      </label>
      <button type="button" className={button} disabled={!productId} onClick={() => { add({ productId: Number(productId) }); setProductId(''); }}>เพิ่มจากสินค้า</button>
      <button type="button" className={button} onClick={() => add({ name: '', image: '' })}>เพิ่มรูปใหม่</button>
    </div>
    {entries.length === 0 && <p className="text-sm text-slate-600">ยังไม่มีรูปในส่วนนี้</p>}
    <ol className="space-y-3">
      {entries.map((entry, index) => {
        const product = products.get(entry.productId);
        const image = entry.image || product?.image;
        const label = entry.name?.trim() || product?.name || `รูปที่ ${index + 1}`;
        const isNew = entry.id === recentId;
        return <li key={entry.id} className={`grid gap-4 rounded-lg border p-3 sm:grid-cols-[8rem_1fr] ${isNew ? 'border-violet-400 bg-violet-50' : 'border-slate-200'}`}>
          <div className="flex aspect-square w-32 items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-600">
            {image ? <img src={image} alt={label} loading="lazy" className="h-full w-full rounded-lg object-contain" /> : 'ยังไม่มีรูป'}
          </div>
          <div className="space-y-3">
            {isNew && <p className="text-sm font-semibold text-violet-800">รูปใหม่ · ฉบับร่าง</p>}
            {entry.productId != null && <p className="text-sm text-slate-600">{product ? `สินค้า ${product.name}${product.visible === false ? ' (ซ่อนอยู่ในแคตตาล็อก)' : ''}` : 'สินค้าต้นทางถูกลบแล้ว'}</p>}
            <label className="block text-sm">ชื่อรูป
              <input ref={isNew ? newNameField : undefined} className={`${field} mt-1`} value={entry.name ?? ''} placeholder={product?.name} onChange={e => update(entry.id, { name: e.target.value })} />
            </label>
            {section === 'portfolio' && <label className="block text-sm">หมวดผลงาน
              <input className={`${field} mt-1`} value={entry.category ?? ''} placeholder={product?.category} onChange={e => update(entry.id, { category: e.target.value })} />
            </label>}
            <label className="block text-sm">อัปโหลดรูป
              <input type="file" className="block max-w-full" accept="image/jpeg,image/png,image/webp" onChange={e => {
                uploadImage(e.target.files[0], image => update(entry.id, { image }));
                e.target.value = '';
              }} />
            </label>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={entry.visible !== false} onChange={e => update(entry.id, { visible: e.target.checked })} />แสดงบนเว็บ</label>
              <button type="button" className={button} aria-label={`เลื่อนขึ้น ${label}`} disabled={index === 0} onClick={() => move(index, -1)}>เลื่อนขึ้น</button>
              <button type="button" className={button} aria-label={`เลื่อนลง ${label}`} disabled={index === entries.length - 1} onClick={() => move(index, 1)}>เลื่อนลง</button>
              <button type="button" className="text-red-700" aria-label={`นำออก ${label}`} onClick={() => editEntries(items => items.filter(item => item.id !== entry.id))}>นำออก</button>
            </div>
          </div>
        </li>;
      })}
    </ol>
  </section>;
}

export default function GalleryEditor(props) {
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">รูปหน้าแรกและผลงาน</h2>
    <p className="text-sm text-slate-600">เลือกภาพจากสินค้า หรืออัปโหลด JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB แล้วกดบันทึกและเผยแพร่</p>
    <GallerySection {...props} section="hero" title="ภาพเด่นหน้าแรก" />
    <GallerySection {...props} section="portfolio" title="ผลงาน" />
  </section>;
}
