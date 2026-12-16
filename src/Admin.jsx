import QuoteInbox from './QuoteInbox';
import QuoteDashboard from './QuoteDashboard';
import GalleryEditor from './GalleryEditor';
import React,{useEffect,useRef,useState} from 'react';
import {supabase} from './supabase';
import {useSite} from './site';
import texts from './texts.json';
import {saveContent,errorMessage} from './content-api';
const input='w-full rounded-lg border border-slate-300 p-3 text-slate-900 bg-white';
const button='rounded-lg bg-violet-600 px-4 py-3 text-white disabled:opacity-50';
const tabs = [
 ['dashboard', 'สรุปงาน'], ['quotes', 'คำขอใบเสนอราคา'], ['galleries', 'รูปหน้าแรกและผลงาน'],
 ['products', 'สินค้า'], ['categories', 'หมวดหมู่'], ['contact', 'ข้อมูลติดต่อ'],
 ['texts', 'ข้อความหน้าเว็บ'], ['extra', 'คำถาม สถิติ รีวิว'],
];
function Field({label,value,onChange,type='text',inputRef}){return <label className="block space-y-1"><span>{label}</span><input ref={inputRef} className={input} type={type} value={value??''} onChange={e=>onChange(e.target.value)}/></label>}
export default function Admin(){
 const site=useSite();
 const [session,setSession]=useState(null),[ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[draft,setDraft]=useState(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[tab,setTab]=useState('dashboard'),[dirty,setDirty]=useState(false);
 const [quoteStatus, setQuoteStatus] = useState('');
 const [recent, setRecent] = useState(null);
 const [categoryName, setCategoryName] = useState('');
 const newProductField = useRef(null);
 useEffect(()=>{if(!supabase){setReady(true);return;}supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true);});const {data}=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);setAllowed(false);});return ()=>data.subscription.unsubscribe();},[]);
 useEffect(()=>{let active=true;if(session)supabase.rpc('is_site_admin').then(({data,error})=>{if(active){setAllowed(data===true);if(error)setMessage(error.message);}});return ()=>{active=false;};},[session]);
 useEffect(()=>{if(!site.loading&&!site.error&&!dirty)setDraft(structuredClone(site.data));},[site.data,site.loading,site.error,dirty]);
 useEffect(()=>{const warn=e=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 useEffect(() => {
  if (recent?.section === 'products') newProductField.current?.focus();
 }, [recent]);
 function edit(fn, notice=''){setDraft(d=>{const next=structuredClone(d);fn(next);return next;});setDirty(true);setMessage(notice);}
 function addProduct() {
  const id = Math.max(0, ...draft.products.map(product => product.id)) + 1;
  edit(d => d.products.push({id, name:'สินค้าใหม่', category:d.categories[0] || '', image:'', features:[], visible:true}),
   'เพิ่มสินค้าในฉบับร่างแล้ว กรอกข้อมูลและรูปก่อนกดบันทึกและเผยแพร่');
  setRecent({section:'products', id});
 }
 function addCategory(event) {
  event.preventDefault();
  const name = categoryName.trim();
  if (!name || name === 'ทั้งหมด' || draft.categories.includes(name)) {
   setMessage('กรุณากรอกชื่อหมวดใหม่ที่ไม่ซ้ำและไม่ใช้ชื่อ «ทั้งหมด»');
   return;
  }
  edit(d => d.categories.push(name), `เพิ่มหมวด «${name}» ในฉบับร่างแล้ว กดบันทึกและเผยแพร่เมื่อพร้อม`);
  setCategoryName('');
  setRecent({section:'categories', id:name});
 }
 function openTab(nextTab, status = '') {
  if (nextTab === tab) return;
  setQuoteStatus(status);
  setTab(nextTab);
 }
 async function run(fn,pending='กำลังดำเนินการ…'){setBusy(true);setMessage(pending);try{await fn();}catch(e){setMessage(errorMessage(e));}finally{setBusy(false);}}
 async function save(){if(!dirty){setMessage('ยังไม่มีการเปลี่ยนแปลง กรุณาแก้ข้อมูลก่อนบันทึก');return;}await run(async()=>{
  if(draft.categories.some(c=>!c.trim()||c!==c.trim()||c==='ทั้งหมด')||new Set(draft.categories).size!==draft.categories.length)throw Error('ชื่อหมวดต้องไม่ว่าง ไม่ซ้ำ ไม่มีช่องว่างหัวท้าย และไม่ใช้ชื่อ ทั้งหมด');
  if(draft.products.some(p=>!p.name.trim()||!draft.categories.includes(p.category)||!p.image))throw Error('กรุณากรอกชื่อ หมวด และรูปให้ครบทุกสินค้า');
  const galleryItems = Object.values(draft.galleries ?? {}).flat();
  if (galleryItems.some(item => item.productId == null && item.visible !== false && (!item.name?.trim() || !item.image))) {
   throw Error('กรุณากรอกชื่อและอัปโหลดรูปให้ครบสำหรับภาพหน้าแรกและผลงานที่เปิดแสดง');
  }
  for(const key of ['line','facebook','messenger']){const u=draft.contact[key];if(u&&!/^https:\/\//i.test(u))throw Error('ลิงก์ติดต่อ ต้องขึ้นต้นด้วย https://');}
  const row=await saveContent(supabase,structuredClone(draft),site.version);
  site.acceptSaved(row);setDraft(structuredClone(row.content));setDirty(false);setRecent(null);
  setMessage('บันทึกและเผยแพร่แล้ว — เปิดหน้าเว็บใหม่หรือรีเฟรชเพื่อดูข้อมูลล่าสุด');
 },'กำลังบันทึกข้อมูล…');}

 async function uploadImage(file, onUploaded) {
  if (!file) return;
  await run(async () => {
   const extension = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'}[file.type];
   if (!extension || file.size === 0 || file.size > 5 * 1024 * 1024) throw Error('ใช้ JPG PNG หรือ WebP ขนาดไม่เกิน 5 MB');
   const path = `${crypto.randomUUID()}.${extension}`;
   const storage = supabase.storage.from('product-images');
   const { error } = await storage.upload(path, file, { contentType: file.type, upsert: false });
   if (error) throw error;
   const { data } = storage.getPublicUrl(path);
   onUploaded(data.publicUrl);
   setMessage('อัปโหลดแล้ว กรุณากดบันทึกเพื่อเผยแพร่');
  }, 'กำลังอัปโหลดรูป…');
 }
 if(!ready)return <p className="p-10">กำลังตรวจสอบบัญชี…</p>;
 if(!supabase)return <p className="p-10">กรุณาตั้งค่า VITE_SUPABASE_URL และ VITE_SUPABASE_PUBLISHABLE_KEY</p>;
 if(!session)return <main className="mx-auto max-w-md space-y-5 p-8"><h1 className="text-2xl font-bold">เข้าสู่ระบบผู้ดูแล</h1><form className="space-y-4" onSubmit={e=>{e.preventDefault();run(async()=>{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;setPassword('');});}}><Field label="อีเมล" type="email" value={email} onChange={setEmail}/><Field label="รหัสผ่าน" type="password" value={password} onChange={setPassword}/><button className={button} disabled={busy}>เข้าสู่ระบบ</button></form><p role="status">{message}</p><a href="/">กลับหน้าเว็บ</a></main>;
 if(!allowed)return <main className="p-10 space-y-4"><p>บัญชีนี้ยังไม่มีสิทธิ์ผู้ดูแล กรุณาตั้งค่าตาม ADMIN-SETUP.md</p><p>{message}</p><button className={button} onClick={()=>supabase.auth.signOut()}>ออกจากระบบ</button></main>;
 if(site.loading)return <p className="p-10">กำลังโหลดข้อมูล…</p>;
 if(site.error||!draft)return <main className="p-10"><p>โหลดข้อมูลไม่สำเร็จ: {site.error}</p><p>กรุณารัน SQL ตาม ADMIN-SETUP.md ก่อนใช้งาน</p><button className={button} onClick={site.reload}>ลองอีกครั้ง</button></main>;
 return <main className="mx-auto max-w-5xl space-y-6 p-5 pb-40 text-slate-800"><header className="flex flex-wrap items-center gap-4"><h1 className="mr-auto text-2xl font-bold">จัดการ Moonvera</h1><a href="/" target="_blank" rel="noreferrer">ดูหน้าเว็บ</a><button disabled={busy} onClick={()=>{if(!dirty||confirm('ออกจากระบบโดยไม่บันทึก?'))supabase.auth.signOut();}}>ออกจากระบบ</button></header><nav aria-label="เมนูผู้ดูแล" className="flex flex-wrap gap-3">{tabs.map(([key,label])=><button type="button" aria-pressed={tab===key} className={tab===key?button:'rounded-lg border p-3'} key={key} onClick={()=>openTab(key)}>{label}</button>)}</nav><fieldset disabled={busy} className="space-y-5">
 {tab==='dashboard'&&<QuoteDashboard openQuotes={status=>openTab('quotes',status)}/>}
 {tab==='quotes'&&<QuoteInbox initialStatus={quoteStatus}/>}
 {tab==='galleries'&&<GalleryEditor draft={draft} edit={edit} uploadImage={uploadImage} recent={recent} setRecent={setRecent}/>}
 {tab==='products' && <section aria-label="รายการสินค้า" className="space-y-4">
  <button type="button" className={button} onClick={addProduct}>เพิ่มสินค้า</button>
  {draft.products.map((product, index) => ({product, index})).reverse().map(({product: p, index: i}) => {
   const isNew = recent?.section === 'products' && recent.id === p.id;
   return <article key={p.id} className={`grid gap-4 rounded-xl border p-5 sm:grid-cols-[130px_1fr] ${isNew ? 'border-violet-400 bg-violet-50' : 'border-slate-200'}`}>
    <div>
     {p.image && <img className="h-32 w-32 rounded-lg object-cover" src={p.image} alt={p.name} loading="lazy" />}
     <label className="block text-sm">เปลี่ยนรูป<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>uploadImage(e.target.files[0],image=>edit(d=>{d.products[i].image=image;}))}/></label>
    </div>
    <div className="space-y-3">
     {isNew && <p className="text-sm font-semibold text-violet-800">สินค้าใหม่ · ฉบับร่าง</p>}
     <Field label="ชื่อสินค้า" value={p.name} inputRef={isNew ? newProductField : undefined} onChange={v=>edit(d=>{d.products[i].name=v;})}/>
     <label className="block">หมวดหมู่<select className={input} value={p.category} onChange={e=>edit(d=>{d.products[i].category=e.target.value;})}><option value="">เลือกหมวด</option>{draft.categories.map(c=><option key={c}>{c}</option>)}</select></label>
     <label className="block">รายละเอียด (หนึ่งบรรทัดต่อรายการ)<textarea className={input} value={p.features.join('\n')} onChange={e=>edit(d=>{d.products[i].features=e.target.value.split('\n');})}/></label>
     <label className="flex gap-2"><input type="checkbox" checked={p.visible!==false} onChange={e=>edit(d=>{d.products[i].visible=e.target.checked;})}/>แสดงบนเว็บ</label>
     <button type="button" className="text-red-700" onClick={()=>{if(confirm('ลบสินค้า '+p.name+' ?'))edit(d=>{d.products.splice(i,1);});}}>ลบสินค้า</button>
    </div>
   </article>;
  })}
 </section>}
 {tab==='categories' && <section aria-label="รายการหมวดหมู่" className="space-y-3">
  <form className="flex flex-wrap items-end gap-3" onSubmit={addCategory}>
   <label className="min-w-44 flex-1">ชื่อหมวดใหม่<input className={input} value={categoryName} onChange={e=>setCategoryName(e.target.value)} required /></label>
   <button type="submit" className={button}>เพิ่มหมวดหมู่</button>
  </form>
  {draft.categories.map((name, index) => ({name, index})).reverse().map(({name: c, index: i})=><div className={`flex items-center gap-3 ${recent?.section === 'categories' && recent.id === c ? 'rounded-lg bg-violet-50 p-2 ring-1 ring-violet-300' : ''}`} key={i}>
   <input aria-label="ชื่อหมวด" className={input} value={c} onChange={e=>{const v=e.target.value;edit(d=>{d.categories[i]=v;d.products.forEach(p=>{if(p.category===c)p.category=v;});});}}/>
   <button type="button" onClick={()=>{if(draft.products.some(p=>p.category===c)){setMessage('ย้ายหรือลบสินค้าในหมวดนี้ก่อน');return;}edit(d=>{d.categories.splice(i,1);});}}>ลบ</button>
  </div>)}
 </section>}
 {tab==='contact'&&Object.entries({phone:'เบอร์โทร',line:'ลิงก์ LINE',facebook:'ลิงก์ Facebook',messenger:'ลิงก์ Messenger'}).map(([key,label])=><Field key={key} label={label} value={draft.contact[key]} onChange={v=>edit(d=>{d.contact[key]=v;})}/>)}
 {tab==='texts'&&<><p>ค้นหาข้อความด้วย Ctrl+F หรือ Command+F แก้แล้วกดบันทึกและเผยแพร่</p>{Object.entries(texts).map(([key,original])=><label className="block space-y-2" key={key}><span className="text-sm text-slate-600">{original}</span><textarea className={input} value={draft.texts[key]??original} onChange={e=>edit(d=>{d.texts[key]=e.target.value;})}/></label>)}</>}
 {tab==='extra'&&[['faqs','คำถามและคำตอบ'],['stats','สถิติ'],['testimonials','รีวิว']].map(([key,label])=><section className="space-y-3" key={key}><h2 className="text-xl">{label}</h2>{draft[key].map((row,i)=><div className="space-y-2 rounded-lg border p-3" key={i}>{row.map((value,j)=><Field key={j} label={key==='faqs'?(j===0?'คำถาม':'คำตอบ'):key==='stats'?(j===0?'ตัวเลข':'คำอธิบาย'):['รีวิว','ชื่อ','ตำแหน่ง'][j]} value={value} onChange={v=>edit(d=>{d[key][i][j]=v;})}/>)}</div>)}</section>)}
 </fieldset>{(!['quotes','dashboard'].includes(tab)||dirty)&&<div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-4 shadow-lg"><div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4"><p role="status" aria-live="polite" aria-atomic="true" className="min-w-0 flex-1 whitespace-pre-wrap text-sm">{message|| (dirty?'มีข้อมูลที่ยังไม่บันทึก':'ข้อมูลล่าสุด')}</p><button type="button" className={button} disabled={busy} onClick={save}>{busy?'กำลังดำเนินการ…':'บันทึกและเผยแพร่'}</button></div></div>}</main>;
}
