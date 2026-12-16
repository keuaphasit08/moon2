import {CATALOG, categoryNames, matchesCategory, quoteOptions, categoryUrl, categoryFromPath} from './catalog';
import {createQuoteAttempt,submitQuote} from './quotes-api';
import {errorMessage} from './content-api';
import {useSite, SiteText} from './site.jsx';
import {galleryImages} from './galleries';
import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, ArrowUpRight, ArrowRight, Check, CheckCircle, Palette, Truck, Menu, X, Building2, Factory, Hotel, Coffee, CalendarDays, GraduationCap, Tags, Gift, ChevronDown, Star, Phone, MessageCircle, Facebook, Upload, Package, ClipboardList, FileCheck, LoaderCircle } from 'lucide-react';
// Editable sample data. Replace contacts, statistics and testimonials before launch.


// Real brand images; names describe visible appearance. Materials and MOQ require confirmation.

const AUDIENCES = [[Building2, 'บริษัท / องค์กรธุรกิจ'], [Factory, 'โรงงานอุตสาหกรรม'], [Hotel, 'โรงแรม / รีสอร์ท'], [Coffee, 'ร้านอาหาร / คาเฟ่'], [CalendarDays, 'Event Organizer'], [GraduationCap, 'โรงเรียน / มหาวิทยาลัย'], [Tags, 'แบรนด์สินค้า'], [Gift, 'บริษัทรับทำของพรีเมียม']];
const STEPS = [[Send, 'ส่งแบบ / โลโก้', 'บอกไอเดียที่คุณต้องการ'], [ClipboardList, 'แจ้งสินค้าและจำนวน', 'เลือกให้เหมาะกับงบประมาณ'], [FileCheck, 'รับใบเสนอราคา', 'รายละเอียดชัดเจน ครบถ้วน'], [Palette, 'ทำ Mockup ให้ Confirm', 'เห็นภาพก่อนเริ่มผลิตจริง'], [Package, 'ผลิตสินค้า', 'ใส่ใจคุณภาพทุกขั้นตอน'], [Truck, 'ตรวจสอบและจัดส่ง', 'พร้อมส่งถึงมือคุณ']];


const brandLogo = '/images/moonvera-logo.jpg';
const NAV = [['home', 'หน้าแรก'], ['products', 'สินค้า'], ['services', 'บริการรับผลิต'], ['portfolio', 'ผลงาน'], ['contact', 'ติดต่อเรา']];
const QUOTE_PATH = '/quote';
const OTHER_PRODUCT = 'อื่น ๆ / ต้องการคำแนะนำ';
const quoteLink = product => product
  ? `${QUOTE_PATH}?${new URLSearchParams({product})}`
  : QUOTE_PATH;
const navLink = id => `/#${id}`;
const wrap = 'mx-auto max-w-7xl px-5 md:px-8 lg:px-12';
const section = 'py-16 md:py-24';
const storefrontCategoryOrder = new Map([
  'hats', 'apparel', 'kitchen-uniforms',
  'bags', 'drinkware', 'umbrellas',
  'stationery', 'promotional-gifts', 'gift-sets',
].map((slug, index) => [`/products/${slug}`, index]));
function storefrontCategories(categories, products) {
  return categoryNames(categories).filter(category =>
    categoryUrl(category) !== '/products/apparel' || products.some(product => matchesCategory(product, category))
  );
}
const btn = 'brand-button inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60';
const outline = 'secondary-button inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white px-6 py-3 text-sm font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]';
function Title({
  eyebrow,
  children,
  subtitle
}) {
  return <div className="section-title mx-auto mb-10 max-w-2xl text-center"><p className="mb-3 text-xs font-semibold tracking-wider text-[var(--accent)]">{eyebrow}</p><h2 className="text-2xl font-bold leading-relaxed md:text-3xl">{children}</h2>{subtitle && <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{subtitle}</p>}</div>;
}
function Navbar({isQuote, hasPortfolio}) {
  const links = hasPortfolio ? NAV : NAV.filter(([id]) => id !== 'portfolio');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(isQuote ? null : 'home');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) setActive(e.target.id);
    }), {
      rootMargin: '-15% 0px -65% 0px'
    });
    NAV.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return <header className="site-header sticky top-0 z-40 border-b border-[var(--line)]/70 bg-white/90 backdrop-blur-xl"><div className={`${wrap} flex h-20 items-center justify-between gap-3`}><a href="/#home" className="site-brand text-xl font-bold tracking-tight"><img className="brand-mark" src={brandLogo} alt="" width={38} height={38} /><span>Moonvera <span className="font-medium">Plus<strong>+</strong></span></span></a><nav aria-label="เมนูหลัก" className="hidden gap-7 lg:flex">{links.map(([id, name]) => <a key={id} href={navLink(id)} aria-current={active === id ? 'location' : undefined} className={`border-b-2 py-7 text-xs ${active === id ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--muted)]'}`}>{name}</a>)}</nav><div className="flex gap-2">{!isQuote && <a href={QUOTE_PATH} className={`${btn} header-quote`}><SiteText id="text_43" fallback="ขอใบเสนอราคา " /><Send size={15} /></a>}<button aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className="rounded-xl p-2 text-[var(--accent)] lg:hidden">{open ? <X /> : <Menu />}</button></div></div>{open && <nav id="mobile-menu" aria-label="เมนูมือถือ" className="border-t border-[var(--line)] px-5 pb-4 lg:hidden">{links.map(([id, name]) => <a key={id} href={navLink(id)} onClick={() => setOpen(false)} className="block py-3 text-sm text-[var(--accent)]">{name}</a>)}</nav>}</header>;
}
function Hero() {
  const {data: site} = useSite();
  const products = galleryImages(site, 'hero');

  return (
    <section id="home" className="hero-section">
      <div className={`${wrap} hero-layout`}>
        <div className="hero-intro">
          <p className="hero-label"><SiteText id="text_1" fallback="รับผลิตสินค้าพรีเมียมสำหรับองค์กร" /></p>
          <h1>
            <span><SiteText id="text_44" fallback="ตอบโจทย์ทุกธุรกิจ" /> <SiteText id="text_45" fallback="ทุกกิจกรรม" /></span>
            <span className="hero-highlight"><SiteText id="text_2" fallback="โซลูชันสินค้าพรีเมียม" /> <SiteText id="text_3" fallback="สำหรับองค์กร" /></span>
          </h1>
          <div className="hero-details">
            <p className="hero-description"><SiteText id="text_4" fallback="สร้างภาพลักษณ์ที่ดีให้แบรนด์ของคุณ ด้วยสินค้าคุณภาพ ดีไซน์ทันสมัย ผลิตตามแบบ พร้อมบริการครบวงจร" /></p>
            <div className="flex flex-wrap gap-3">
              <a href={QUOTE_PATH} className={btn}><SiteText id="text_46" fallback="ขอใบเสนอราคาฟรี " /><ArrowUpRight size={17} /></a>
              <a href="#products" className={outline}><SiteText id="text_47" fallback="ดูสินค้า " /><ArrowRight size={16} /></a>
            </div>
          </div>
        </div>
        {products.length > 0 && (
          <div className="hero-showcase">
            {products.map(product => (
              <figure key={product.id} className={matchesCategory(product, 'กระเป๋า') ? 'hero-feature hero-feature-bag' : 'hero-feature'}>
                <img src={product.image} alt={product.name} fetchPriority={product === products[0] ? 'high' : undefined} />
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
function Audience() {
  return <section className={`audience-section ${section}`}><div className={wrap}><Title eyebrow={<SiteText id="text_57" fallback="ทุกธุรกิจ มีไอเดียที่เป็นไปได้" />} subtitle={<SiteText id="text_58" fallback="เราพร้อมดูแลทุกความต้องการของธุรกิจคุณ" />}><SiteText id="text_8" fallback="เหมาะสำหรับทุกองค์กร" /></Title><div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">{AUDIENCES.map(([Icon, name]) => <div key={name} className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--accent)]"><Icon size={20} /></span><span className="text-xs font-medium">{name}</span></div>)}</div></div></section>;
}
function HatCategoryIntro({featured}) {
  return (
    <>
      <div className="hat-intro">
        <div className="hat-intro-copy">
          <h1>รับผลิตหมวก<br />สำหรับองค์กรและแบรนด์</h1>
          <p>เลือกแบบหมวกสำหรับทีม งานอีเวนต์ หรือของพรีเมียม แล้วส่งโลโก้และรายละเอียดให้ทีมงานช่วยประเมินราคา</p>
          <div className="hat-intro-actions">
            <a className={btn} href="#hat-examples">ดูตัวอย่างหมวก <ArrowRight size={16} /></a>
            <a className={outline} href={quoteLink(OTHER_PRODUCT)}>ปรึกษาและขอราคา <ArrowUpRight size={16} /></a>
          </div>
        </div>
        {featured && (
          <figure className="hat-intro-image">
            <img src={featured.image} alt={featured.name} fetchPriority="high" />
            <figcaption>{featured.name}</figcaption>
          </figure>
        )}
      </div>
      <div className="hat-order-guide">
        <h2>ข้อมูลสำหรับขอใบเสนอราคา</h2>
        <dl>
          <div><dt>แบบหมวก</dt><dd>เลือกจากภาพตัวอย่าง หรือแนบแบบที่ต้องการ</dd></div>
          <div><dt>สีและโลโก้</dt><dd>ระบุสีและตำแหน่งโลโก้ที่อยากได้</dd></div>
          <div><dt>จำนวนและวันที่ใช้งาน</dt><dd>แจ้งจำนวนโดยประมาณและวันที่ต้องการใช้</dd></div>
        </dl>
      </div>
      <h2 id="hat-examples" className="hat-examples-heading">ตัวอย่างหมวก</h2>
    </>
  );
}
function Products({category=null}) {
 const {data:site}=useSite();
 const [search,setSearch]=useState('');
 const products=site.products.filter(p=>p.visible!==false);
 const categories = storefrontCategories(site.categories, products).sort((first, second) =>
   (storefrontCategoryOrder.get(categoryUrl(first)) ?? storefrontCategoryOrder.size)
   - (storefrontCategoryOrder.get(categoryUrl(second)) ?? storefrontCategoryOrder.size)
 );
 const family=CATALOG.find(c=>c.name===category);
 const isHats = family?.slug === 'hats';
 const categoryProducts = category ? products.filter(p => matchesCategory(p, category)) : [];
 const query = search.trim().toLocaleLowerCase();
 const visible = categoryProducts.filter(p => `${p.name} ${p.features.join(' ')}`.toLocaleLowerCase().includes(query));
 return <section id="products" className={`catalog-section ${isHats ? 'hat-category' : section} scroll-mt-20 bg-white`}><div className={wrap}>
 {category ? <><nav aria-label="เส้นทางหน้าเว็บ" className="mb-7 flex flex-wrap gap-2 text-sm text-[var(--muted)]"><a href="/">หน้าแรก</a><span>/</span><a href="/#products">หมวดสินค้า</a><span>/</span><span aria-current="page">{category}</span></nav>{isHats ? <HatCategoryIntro featured={categoryProducts[0]} /> : <><Title eyebrow={family?.english || 'Products'} subtitle="เลือกแบบที่คุณสนใจ แล้วให้เราช่วยปรับแต่งสำหรับแบรนด์ของคุณ">{category}</Title></>}<a href="/#products" className={`${outline} mb-8`}>← กลับไปเลือกหมวดสินค้า</a><p className="mb-6 text-sm text-[var(--muted)]">ตัวอย่างสินค้าในหมวดนี้ {visible.length} แบบ</p>
 <label className="catalog-search"><Search size={20}/><input aria-label="ค้นหาสินค้าในหมวดนี้" placeholder="ค้นหาสินค้าในหมวดนี้…" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button type="button" aria-label="ล้างคำค้นหา" onClick={()=>setSearch('')}><X size={18}/></button>}</label><div role="status" className="sr-only">พบ {visible.length} แบบสินค้า</div>{search&&!visible.length&&<div className="search-empty"><Search size={28}/><h3>ไม่พบสินค้าที่ค้นหา</h3><p>ลองใช้คำอื่น หรือดูสินค้าทั้งหมดในหมวดนี้</p><button className={outline} onClick={()=>setSearch('')}>ดูสินค้าทั้งหมด</button></div>}<div className={isHats ? "hat-product-grid" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>{visible.map(p=><article key={p.id} className="product-card overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm"><div className="bg-[var(--paper)]"><img src={p.image} alt={p.name} loading="lazy" width="1000" height="1000" className="block h-auto w-full"/></div><div className="product-card-details p-5"><p className="text-xs text-[var(--accent)]">{category}</p><h3 className="mt-2 font-semibold">{p.name}</h3><ul className="mt-3 space-y-2 text-xs leading-6 text-[var(--muted)]">{p.features.map(f=><li key={f}>{f}</li>)}</ul><a href={quoteLink(p.name)} className={`${btn} mt-5 w-full`}>ขอราคาสินค้านี้ <ArrowUpRight size={16}/></a></div></article>)}</div>
 {!search&&!visible.length&&<div className="rounded-2xl border border-[var(--line)] bg-[var(--lavender)] p-8 text-center"><Package size={36} className="mx-auto text-[var(--accent)]"/><h3 className="mt-4 font-semibold">สอบถามสินค้าในหมวด{category}</h3><p className="mt-2 text-sm text-[var(--muted)]">กำลังเตรียมภาพตัวอย่าง แจ้งรูปแบบที่ต้องการเพื่อให้ทีมงานแนะนำได้</p><a href={quoteLink(OTHER_PRODUCT)} className={`${btn} mt-5`}>สอบถาม / ขอใบเสนอราคา</a></div>}</> : <><Title eyebrow="PRODUCT CATEGORIES" subtitle="เลือกหมวดที่สนใจ เพื่อดูภาพตัวอย่างและสินค้าในหมวดนั้น">หมวดหมู่สินค้า</Title><div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">{categories.map(name=>{
 const items = products.filter(product => matchesCategory(product, name));
 return <a key={name} href={categoryUrl(name)} className="category-card group overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm transition hover:-translate-y-1 hover:border-[var(--edge)] hover:shadow-lg"><div className="category-stage">
   {items.length ? (
     <img src={items[0].image} alt="" width="1000" height="750" loading="lazy" />
   ) : (
     <div className="category-placeholder flex h-full items-center justify-center">
       <Package size={32} strokeWidth={1.5} aria-hidden="true" />
     </div>
   )}
 </div><div className="category-card-details">
   <h3 className="mt-2 text-lg font-semibold">{name}</h3>
   <div className="category-card-footer">
     <span>{items.length ? `${items.length} แบบสินค้า` : 'สอบถามรายละเอียดสินค้า'}</span>
     <ArrowUpRight size={16} aria-hidden="true" />
   </div>
 </div></a>;
 })}</div></>}
 </div></section>;
}
function Steps() {
  return <section id="services" className={`steps-section ${section} scroll-mt-20`}><div className={wrap}><Title eyebrow={<SiteText id="text_61" fallback="จากไอเดีย สู่สินค้าจริง" />} subtitle={<SiteText id="text_62" fallback="พร้อมดูตัวอย่างก่อนผลิต มั่นใจได้ในทุกขั้นตอน" />}><SiteText id="text_12" fallback="6 ขั้นตอนการสั่งผลิต ง่าย สะดวก รวดเร็ว" /></Title><div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">{STEPS.map(([Icon, title, sub], i) => <div key={title} className="relative flex gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 md:block"><span className="text-3xl font-semibold text-[var(--accent)]/25">0{i + 1}</span><div><Icon size={23} className="my-4 hidden text-[var(--accent)] md:block" /><h3 className="text-xs font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{sub}</p></div>{i < 5 && <><ArrowRight size={16} className="absolute -right-3 top-1/2 z-10 hidden bg-[var(--paper)] text-[var(--accent)] lg:block" /><span className="absolute -bottom-5 left-8 h-5 border-l-2 border-[var(--line)] md:hidden" /></>}</div>)}</div></div></section>;
}
function Portfolio({products}) {
  const [preview, setPreview] = useState(null);
  const dialog = useRef(null);

  useEffect(() => {
    if (preview) dialog.current.showModal();
  }, [preview]);

  if (!products.length) return null;

  return (
    <section id="portfolio" className={`${section} scroll-mt-20 bg-white`}>
      <div className={wrap}>
        <Title eyebrow={<SiteText id="text_63" fallback="ใส่ใจในทุกรายละเอียด" />} subtitle={<SiteText id="text_64" fallback="ตัวอย่างแนวทางสินค้า เพื่อเป็นแรงบันดาลใจให้โปรเจกต์ถัดไป" />}>
          <SiteText id="text_13" fallback="ผลงานของเรา" />
        </Title>
        <div className="portfolio-grid">
          {products.map(product => (
            <figure key={product.id} className="portfolio-item">
              <button type="button" className="portfolio-image block w-full focus-visible:ring-inset" onClick={() => setPreview(product)} aria-label={`ดูภาพ ${product.name}`} aria-haspopup="dialog">
                <img src={product.image} alt={product.name} loading="lazy" />
              </button>
              <figcaption>
                  {product.category && <p className="text-xs text-[var(--accent)]">{product.category}</p>}
                <h3 className="mt-1 text-xs font-semibold md:text-sm">{product.name}</h3>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-[var(--muted)]"><SiteText id="text_14" fallback="ภาพสินค้าของ Moonvera Plus+ ไม่ใช่ผลงานอ้างอิงจากลูกค้าองค์กร" /></p>
      </div>
      {preview && (
        <dialog ref={dialog} aria-labelledby="portfolio-preview-title" onClose={() => setPreview(null)} className="m-auto max-h-[92dvh] w-[min(92vw,56rem)] rounded-2xl bg-white p-4 text-[var(--ink)] backdrop:bg-black/70">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="portfolio-preview-title" className="font-semibold">{preview.name}</h2>
            <button type="button" onClick={() => dialog.current.close()} aria-label="ปิดภาพ" className="shrink-0 rounded-full p-2 text-[var(--accent)]"><X size={22} aria-hidden="true" /></button>
          </div>
          <img src={preview.image} alt={preview.name} className="mx-auto max-h-[76dvh] max-w-full object-contain" />
        </dialog>
      )}
    </section>
  );
}
function Testimonials() {
  const {data: site} = useSite();
  const TESTIMONIALS=site.testimonials;
  return <section className={section}><div className={wrap}><Title eyebrow={<SiteText id="text_65" fallback="ความไว้วางใจที่เราตั้งใจดูแล" />} subtitle={<SiteText id="text_66" fallback="ข้อมูลรีวิวตัวอย่าง สำหรับแทนที่ด้วยเสียงจากลูกค้าจริง" />}><SiteText id="text_15" fallback="รีวิวจากลูกค้า" /></Title><div className="grid gap-5 md:grid-cols-3">{TESTIMONIALS.map(([text, name, role]) => <article key={name} className="flex flex-col rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm"><div aria-label="5 จาก 5 ดาว" className="flex gap-1 text-[var(--accent)]">{Array.from({
              length: 5
            }, (_, i) => <Star key={i} size={14} fill="currentColor" />)}</div><blockquote className="mb-7 mt-5 flex-1 text-sm leading-7 text-[var(--muted)]">“{text}”</blockquote><div className="border-t border-[var(--line)] pt-5"><p className="text-xs font-semibold">{name}</p><p className="mt-1 text-xs text-[var(--muted)]">{role}</p></div></article>)}</div></div></section>;
}
function FAQ() {
  const {data: site} = useSite();
  const FAQS=site.faqs;
  const [opened, setOpened] = useState(null);
  return <section className={`faq-section ${section}`}><div className={`${wrap} max-w-3xl`}><Title eyebrow={<SiteText id="text_67" fallback="เราพร้อมตอบทุกข้อสงสัย" />}><SiteText id="text_16" fallback="คำถามที่พบบ่อย" /></Title><div className="space-y-3">{FAQS.map(([q, a], i) => <div key={q} className="rounded-2xl border border-[var(--line)]"><h3><button id={`faq-${i}`} aria-expanded={opened === i} aria-controls={`answer-${i}`} onClick={() => setOpened(opened === i ? null : i)} className="flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left text-sm font-medium"><span>{q}</span><ChevronDown size={18} className={`shrink-0 text-[var(--accent)] transition ${opened === i ? 'rotate-180' : ''}`} /></button></h3><div id={`answer-${i}`} role="region" aria-labelledby={`faq-${i}`} hidden={opened !== i} className="px-5 pb-5 text-sm leading-7 text-[var(--muted)]">{a}</div></div>)}</div></div></section>;
}
const INITIAL = {
  name: '',
  phone: '',
  line: '',
  quantity: '',
  date: '',
  details: '',
  consent: false,
  website: ''
};
function QuoteForm({requestedProduct, openPolicy}) {
  const {data: site} = useSite();
  const CONTACT=site.contact;
  const PRODUCTS=site.products.filter(p=>p.visible!==false);
  const CATEGORIES = storefrontCategories(site.categories, PRODUCTS);
  const [productChoice, setProduct] = useState(null);
  const selectedProduct = productChoice ?? requestedProduct;
  const isAvailable = selectedProduct === OTHER_PRODUCT || CATEGORIES.some(category => quoteOptions(category, PRODUCTS).includes(selectedProduct));
  const product = isAvailable ? selectedProduct : '';
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [receipt,setReceipt]=useState(null);
  const attempt=useRef(null);
  const sending=useRef(false);
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const update = e => setForm({
    ...form,
    [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
  });
  async function handleSubmit(e) {
    e.preventDefault();
    if(sending.current)return;
    const issues = {};
    if (!form.name.trim()||form.name.trim().length>200) issues.name = 'กรุณากรอกชื่อและบริษัทไม่เกิน 200 ตัวอักษร';
    if (!/^\d{9,10}$/.test(form.phone)) issues.phone = 'กรุณากรอกเบอร์โทรเป็นตัวเลข 9–10 หลัก';
    if (!product) issues.product = 'กรุณาเลือกสินค้าที่สนใจ';
    if (!form.consent) issues.consent = 'กรุณายินยอมให้ติดต่อกลับ';
    if (form.quantity && (!Number.isInteger(+form.quantity) || +form.quantity < 1 || +form.quantity > 10000000)) issues.quantity = 'กรุณาระบุจำนวนเต็ม 1–10,000,000 ชิ้น';
    if (form.date && form.date < today()) issues.date = 'กรุณาเลือกวันที่ตั้งแต่วันนี้';
    if (file && !['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) issues.file = 'รองรับเฉพาะ JPG, PNG และ PDF';
    if(form.details.length>5000)issues.details='รายละเอียดต้องไม่เกิน 5,000 ตัวอักษร';
    if(form.line.length>100)issues.line='LINE ID ต้องไม่เกิน 100 ตัวอักษร';
    if (file && (file.size<1||file.size > 10 * 1024 * 1024)) issues.file = 'ขนาดไฟล์ต้องไม่เกิน 10 MB';
    setErrors(issues);
    if (Object.keys(issues).length) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    sending.current=true;
    setStatus('sending');
    try {
      const fingerprint=JSON.stringify([form,product,file&&[file.name,file.type,file.size,file.lastModified]]);
      if(attempt.current?.fingerprint!==fingerprint)attempt.current={fingerprint,...createQuoteAttempt(form,product,file)};
      const result=await submitQuote(attempt.current,file);
      setReceipt(result);
      setStatus('success');
    } catch(e) {
      setErrors({submit:errorMessage(e)});
      setStatus('idle');
    } finally { sending.current=false; }
  }
  const field = 'mt-2 w-full min-w-0 rounded-xl border border-[var(--line)] bg-white px-3.5 py-3 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10';
  const error = k => errors[k] && <p id={`error-${k}`} className="mt-1 text-xs text-red-600">{errors[k]}</p>;
  const attrs = k => ({
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `error-${k}` : undefined
  });
  const input = (key, label, type = 'text', required = false, placeholder = '') => <div className="min-w-0"><label htmlFor={key} className="text-xs font-medium">{label}{required && <span className="text-[var(--accent)]"> *</span>}</label><input id={key} name={key} type={type} required={required} value={form[key]} onChange={update} placeholder={placeholder} min={type === 'number' ? '1' : type === 'date' ? today() : undefined} step={type === 'number' ? '1' : undefined} autoComplete={key === 'phone' ? 'tel' : key === 'name' ? 'organization' : undefined} inputMode={type === 'tel' ? 'numeric' : undefined} {...attrs(key)} className={field} />{error(key)}</div>;
  return <section id="quote" className={`quote-section ${section} scroll-mt-20 bg-[var(--ink)]`}><div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}><div className="quote-intro"><span className="text-xs tracking-wider text-[var(--accent)]"><SiteText id="text_17" fallback="เริ่มต้นโปรเจกต์ใหม่ไปด้วยกัน" /></span><h1 className="mt-5 text-3xl font-bold leading-relaxed md:text-4xl"><SiteText id="text_49" fallback="สั่งผลิตกับ" /><br />Moonvera Plus+<br /><SiteText id="text_50" fallback="เพื่อสร้างเอกลักษณ์" /><br /><SiteText id="text_18" fallback="ให้แบรนด์ของคุณ" /></h1><p className="mt-5 max-w-sm text-sm leading-7 text-[var(--muted)]"><SiteText id="text_19" fallback="เล่าไอเดียของคุณให้เราฟัง ทีมงานพร้อมช่วยเลือกสินค้าและแนะนำรายละเอียดที่เหมาะกับธุรกิจคุณ" /></p><ul className="mt-8 grid grid-cols-2 gap-5">{['สินค้าคุณภาพสูง', 'บริการครบวงจร', 'ดูแลโดยทีมงานมืออาชีพ', 'ราคาคุ้มค่า'].map(t => <li key={t} className="flex items-center gap-2 text-xs"><CheckCircle size={17} className="shrink-0" />{t}</li>)}</ul><div className="mt-9 inline-flex items-center gap-2 rounded-full border border-[var(--edge)] px-4 py-2.5 text-xs"><Gift size={16} /><SiteText id="text_20" fallback="ขอใบเสนอราคาฟรี ไม่มีค่าใช้จ่าย!" /></div><div className="mt-8"><a href={CONTACT.line} target="_blank" rel="noreferrer" className={outline}><MessageCircle size={18} /><SiteText id="text_51" fallback="หรือทักไลน์เลย " /><ArrowUpRight size={16} /></a></div></div><div className="quote-panel rounded-2xl bg-white p-6 shadow-xl md:p-8">{status === 'success' ? <div role="status" className="py-20 text-center"><CheckCircle size={60} className="mx-auto text-[var(--accent)]" /><h3 className="mt-6 text-2xl font-bold"><SiteText id="text_22" fallback="ขอบคุณที่ไว้วางใจเรา" /></h3><p className="mt-4 text-sm leading-7 text-[var(--muted)]">ส่งคำขอถึงทีมงานแล้ว<br />รหัสคำขอ: <span className="break-all">{receipt?.id}</span></p>{receipt?.attachmentError&&<p role="alert" className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">คำขอถูกบันทึกแล้ว แต่ไฟล์แนบยังส่งไม่สำเร็จ กรุณาติดต่อทางโทรศัพท์หรือ LINE พร้อมแจ้งรหัสคำขอเพื่อส่งไฟล์เพิ่มเติม</p>}<button onClick={() => {
            attempt.current=null;setReceipt(null);
            setStatus('idle');
            setForm(INITIAL);
            setFile(null);
            setProduct('');
          }} className={`${outline} mt-7`}><SiteText id="text_24" fallback="ส่งคำขอใหม่" /></button></div> : <><h3 className="text-xl font-bold"><SiteText id="text_25" fallback="ขอใบเสนอราคาฟรี" /></h3><p className="mt-2 text-xs text-[var(--muted)]"><SiteText id="text_26" fallback="กรอกรายละเอียด แล้วให้เราช่วยดูแลส่วนที่เหลือ" /></p><form onSubmit={handleSubmit} noValidate className="mt-7"><fieldset disabled={status==='sending'} className="space-y-4"><div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update}/></label></div>{input('name', 'ชื่อ-บริษัท', 'text', true, 'ชื่อผู้ติดต่อ / ชื่อบริษัท')}<div className="grid gap-4 sm:grid-cols-2">{input('phone', 'เบอร์โทรศัพท์', 'tel', true, 'กรอกเบอร์โทรศัพท์')}{input('line', 'LINE ID', 'text', false, 'LINE ID ของคุณ')}</div><div><label htmlFor="product" className="text-xs font-medium"><SiteText id="text_53" fallback="เลือกสินค้าที่สนใจ " /><span className="text-[var(--accent)]">*</span></label><select id="product" name="product" required value={product} onChange={e => setProduct(e.target.value)} {...attrs('product')} className={field}><option value=""><SiteText id="text_27" fallback="เลือกสินค้าที่ต้องการ" /></option>{CATEGORIES.map(c => <optgroup key={c} label={c}>{quoteOptions(c, PRODUCTS).map(name => <option key={name}>{name}</option>)}</optgroup>)}<option value={OTHER_PRODUCT}><SiteText id="text_28" fallback="อื่น ๆ / ต้องการคำแนะนำ" /></option></select>{error('product')}</div><div className="grid gap-4 sm:grid-cols-2">{input('quantity', 'จำนวนที่ต้องการ', 'number', false, 'จำนวน (ชิ้น)')}{input('date', 'วันที่ต้องการใช้สินค้า', 'date')}</div><div><label htmlFor="logo" className="text-xs font-medium"><SiteText id="text_29" fallback="แนบไฟล์โลโก้ / แบบ" /></label><div className="relative mt-2 rounded-xl border border-dashed border-[var(--line)] p-4 text-center focus-within:ring-4 focus-within:ring-[var(--accent)]/20"><Upload size={19} className="mx-auto text-[var(--accent)]" /><p className="mt-2 break-all text-xs text-[var(--muted)]">{file ? file.name : 'คลิกเพื่อแนบไฟล์ JPG, PNG หรือ PDF'}</p><p className="mt-1 text-xs text-[var(--muted)]"><SiteText id="text_30" fallback="ขนาดไม่เกิน 10 MB" /></p><input id="logo" name="logo" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} {...attrs('file')} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></div>{error('file')}</div><div><label htmlFor="details" className="text-xs font-medium"><SiteText id="text_31" fallback="รายละเอียดเพิ่มเติม" /></label><textarea id="details" name="details" rows={3} value={form.details} maxLength={5000} onChange={update} {...attrs('details')} placeholder="สี รูปแบบ งบประมาณ หรือรายละเอียดที่ต้องการ" className={`${field} resize-y`} />{error('details')}</div><div><div className="flex items-start gap-2.5"><input id="consent" name="consent" type="checkbox" required checked={form.consent} onChange={update} {...attrs('consent')} className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" /><div className="text-xs leading-5 text-[var(--muted)]"><label htmlFor="consent"><SiteText id="text_32" fallback="ข้าพเจ้ายินยอมให้เก็บและใช้ข้อมูลเพื่อติดต่อกลับตาม" /></label><button type="button" onClick={() => openPolicy('privacy')} className="ml-1 text-[var(--accent)] underline"><SiteText id="text_33" fallback="นโยบายความเป็นส่วนตัว" /></button> *</div></div>{error('consent')}</div><p className="text-xs text-[var(--muted)]">ข้อมูลจะส่งถึงทีมงานเพื่อจัดทำใบเสนอราคาและติดต่อกลับ</p>{error('submit')}<button disabled={status === 'sending'} type="submit" className={`${btn} w-full`}>{status === 'sending' ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />} {status === 'sending' ? 'กำลังส่งข้อมูล...' : 'ส่งข้อมูลขอใบเสนอราคา'}</button><p className="text-center text-xs text-[var(--muted)]"><SiteText id="text_35" fallback="ตอบกลับภายใน 24 ชั่วโมง • ข้อมูลของคุณปลอดภัย" /></p></fieldset></form></>}</div></div></section>;
}
function Footer({
  openPolicy
}) {
  const {data: site} = useSite();
  const CONTACT=site.contact;
  return <footer className="site-footer bg-white pb-28 pt-14 md:pb-7"><div className={wrap}><div className="grid gap-8 border-b border-[var(--line)] pb-10 md:grid-cols-[1.5fr_1fr_auto]"><div><a href="/#home" className="text-2xl font-bold">Moonvera <span className="font-medium">Plus<span className="text-[var(--accent)]">+</span></span></a><p className="mt-3 text-xs leading-6 text-[var(--muted)]"><SiteText id="text_54" fallback="สินค้าพรีเมียมที่สะท้อนตัวตนของแบรนด์" /><br /><SiteText id="text_36" fallback="พร้อมดูแลทุกไอเดีย ทุกขั้นตอน" /></p></div><section id="contact" aria-labelledby="contact-title" className="space-y-3 text-xs"><h2 id="contact-title" className="mb-4 font-semibold"><SiteText id="text_37" fallback="ติดต่อเรา" /></h2><p className="flex items-center gap-2 text-[var(--muted)]"><Phone size={15} />{CONTACT.phone}</p><a href={CONTACT.line} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[var(--accent)]"><MessageCircle size={15} />LINE <ArrowUpRight size={12} /></a><a href={CONTACT.facebook} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[var(--accent)]"><Facebook size={15} />Facebook <ArrowUpRight size={12} /></a></section><div><a href={CONTACT.line} target="_blank" rel="noreferrer" className="block w-fit"><img src="/images/qr-line.jpg" alt="QR Code สำหรับเพิ่มเพื่อนทาง LINE ของ Moonvera Plus" width={160} height={160} className="h-auto max-w-full" /></a><p className="mt-2 text-xs text-[var(--muted)]"><SiteText id="text_38" fallback="เพิ่มเพื่อนเพื่อคุยกับเรา" /></p></div></div><div className="flex flex-col justify-between gap-4 pt-6 text-xs text-[var(--muted)] sm:flex-row"><p>© {new Date().getFullYear()} Moonvera Plus. All rights reserved.</p><div className="flex gap-5"><button onClick={() => openPolicy('privacy')} className="text-[var(--accent)]"><SiteText id="text_39" fallback="นโยบายความเป็นส่วนตัว" /></button><button onClick={() => openPolicy('terms')} className="text-[var(--accent)]"><SiteText id="text_40" fallback="เงื่อนไขการให้บริการ" /></button></div></div>
    <address className="mt-5 pr-14 text-sm not-italic leading-6 text-[var(--muted)] md:pr-0">
      <p className="font-semibold text-[var(--ink)]">บริษัท มูนเวร่า พลัสจำกัด</p>
      <p>ที่อยู่ เลขที่ 11/4 หมู่ที่ 3 ตำบลบางน้ำจือ อำเภอเมือง จังหวัดสมุทรสาคร 74000</p>
    </address>
  </div></footer>;
}
function FloatingContact({isQuote}) {
  const {data: {contact}} = useSite();
  const [open, setOpen] = useState(false);
  const widget = useRef(null);
  const trigger = useRef(null);
  const phone = (contact.phone ?? '').trim().replace(/[\s().-]/g, '');
  const phoneLink = /^\+?\d{7,15}$/.test(phone) ? `tel:${phone}` : undefined;
  const messengerLink = contact.messenger || contact.facebook;

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!widget.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setOpen(false);
      if (widget.current?.contains(document.activeElement)) trigger.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return <>
    <div ref={widget} className={`fixed right-4 z-30 md:bottom-7 md:right-6 ${isQuote ? 'bottom-[max(1rem,env(safe-area-inset-bottom))]' : 'bottom-24'}`}>
      <button ref={trigger} type="button" className="contact-trigger grid h-14 w-14 place-items-center rounded-full bg-[var(--ink)] shadow-lg" aria-label="ช่องทางติดต่อ Moonvera Plus" aria-expanded={open} aria-controls="floating-contact-options" onClick={() => setOpen(current => !current)}>
        <img className="brand-mark" src={brandLogo} alt="" width={48} height={48} />
      </button>
      <nav id="floating-contact-options" aria-label="ช่องทางติดต่อ" hidden={!open} className="absolute right-0 bottom-full mb-3">
        <ul className="grid justify-items-end gap-2">
          <li>
            <a href={phoneLink} role={phoneLink ? undefined : 'link'} aria-disabled={!phoneLink || undefined} className="contact-app">
              <span className="contact-app-icon contact-app-phone" aria-hidden="true"><Phone size={23} fill="currentColor" /></span>
              <span className="contact-app-label">โทร{!phoneLink && <span className="contact-app-note">ยังไม่มีเบอร์</span>}</span>
            </a>
          </li>
          <li>
            <a href={contact.line} target="_blank" rel="noreferrer" className="contact-app">
              <span className="contact-app-icon contact-app-line" aria-hidden="true"><span>LINE</span></span>
              <span className="contact-app-label">LINE</span>
            </a>
          </li>
          <li>
            <a href={messengerLink} target="_blank" rel="noreferrer" className="contact-app">
              <span className="contact-app-icon contact-app-messenger" aria-hidden="true"><MessageCircle size={29} fill="currentColor" /></span>
              <span className="contact-app-label">Messenger{!contact.messenger && <span className="contact-app-note">ผ่าน Facebook</span>}</span>
            </a>
          </li>
        </ul>
      </nav>
    </div>
    {!isQuote && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-white/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden"><a href={QUOTE_PATH} className={`${btn} w-full`}><SiteText id="text_56" fallback="ขอใบเสนอราคา " /><Send size={16} /></a></div>}
  </>;
}
function PolicyDialog({
  type,
  onClose
}) {
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.getElementById('policy-close')?.focus();
    const handler = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const buttons = [...document.querySelectorAll('#policy-dialog button')];
        if (e.shiftKey && document.activeElement === buttons[0]) {
          e.preventDefault();
          buttons.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === buttons.at(-1)) {
          e.preventDefault();
          buttons[0].focus();
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', handler);
      previous?.focus();
    };
  }, [onClose]);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/60 p-5" onClick={onClose}><div id="policy-dialog" role="dialog" aria-modal="true" aria-labelledby="policy-title" onClick={e => e.stopPropagation()} className="relative w-full max-w-lg rounded-2xl bg-white p-8"><button id="policy-close" aria-label="ปิดหน้าต่าง" onClick={onClose} className="absolute right-3 top-3 rounded-full p-2 text-[var(--accent)]"><X size={20} /></button><h2 id="policy-title" className="pr-6 text-xl font-bold">{type === 'privacy' ? 'นโยบายความเป็นส่วนตัว' : 'เงื่อนไขการให้บริการ'}</h2><p className="mt-5 text-sm leading-7 text-[var(--muted)]">{type === 'privacy' ? <SiteText id="quote_privacy" fallback="Moonvera Plus+ เก็บชื่อ ข้อมูลติดต่อ รายละเอียดสินค้า และไฟล์ที่คุณส่ง เพื่อจัดทำใบเสนอราคาและติดต่อกลับ ข้อมูลเข้าถึงได้เฉพาะผู้ดูแลที่ได้รับสิทธิ์ หากต้องการสอบถาม แก้ไข หรือขอลบข้อมูล กรุณาติดต่อผ่านช่องทางของบริษัทที่แสดงบนเว็บไซต์" /> : 'เนื้อหา สถิติ รีวิว จำนวนขั้นต่ำ และระยะเวลาบนหน้านี้เป็นตัวอย่าง เงื่อนไขการสั่งผลิตจริงต้องยืนยันตามใบเสนอราคาของบริษัทก่อนชำระเงิน'}</p><button onClick={onClose} className={`${btn} mt-6`}><SiteText id="text_42" fallback="รับทราบ" /></button></div></div>;
}
export default function App({
  pathname = typeof window === 'undefined' ? '/' : window.location.pathname,
  search = typeof window === 'undefined' ? '' : window.location.search
}) {
  const {data: site} = useSite();
  const portfolio = galleryImages(site, 'portfolio');
  const isQuote = pathname.replace(/\/$/, '') === QUOTE_PATH;
  const category=pathname.startsWith('/products/')?categoryFromPath(pathname):null;
  const [policy, setPolicy] = useState(null);
  useEffect(() => {
    if (!isQuote && window.location.hash === '#quote') {
      window.location.replace(QUOTE_PATH);
      return;
    }
    document.title = isQuote ? 'ขอใบเสนอราคา | Moonvera Plus+' : category ? `${category} | Moonvera Plus+` : 'Moonvera Plus+ | รับผลิตสินค้าพรีเมียมและของแจกองค์กร';
    document.documentElement.style.scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (window.location.hash === '#contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [category, isQuote]);
  return <div className="storefront min-h-screen bg-[var(--paper)] font-['Noto_Sans_Thai'] text-[var(--ink)] [&_a]:focus-visible:outline-none [&_a]:focus-visible:ring-4 [&_a]:focus-visible:ring-[var(--accent)]/25 [&_button]:cursor-pointer [&_button]:focus-visible:outline-none [&_button]:focus-visible:ring-4 [&_button]:focus-visible:ring-[var(--accent)]/25 [&_input]:focus-visible:ring-4 [&_input]:focus-visible:ring-[var(--accent)]/25 motion-reduce:[&_*]:transition-none"><a className="skip-link" href="#main-content">ข้ามไปยังเนื้อหา</a><Navbar isQuote={isQuote} hasPortfolio={portfolio.length > 0} /><main id="main-content">{isQuote
    ? <QuoteForm requestedProduct={new URLSearchParams(search).get('product')} openPolicy={setPolicy} />
    : category
      ? <Products category={category} />
      : <><Hero /><Products /><Steps /><Portfolio products={portfolio} /><Audience /><FAQ /><Testimonials /></>
  }</main><Footer openPolicy={setPolicy} /><FloatingContact isQuote={isQuote} />{policy && <PolicyDialog type={policy} onClose={() => setPolicy(null)} />}</div>;
}
