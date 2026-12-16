import {CATALOG, categoryNames, matchesCategory, quoteOptions, categoryUrl, categoryFromPath} from '../src/catalog';
import {upgradeCatalog,importedProducts} from '../src/catalog-content';
import {galleryEntries} from '../src/galleries';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import App from '../src/App';
import {SiteProvider} from '../src/site';
import {defaults,PRODUCTS} from '../src/defaults';
import texts from '../src/texts.json';
const render=(data,path='/',search='')=>renderToStaticMarkup(<SiteProvider initialData={data}><App pathname={path} search={search}/></SiteProvider>);
const html=render(defaults);
const heroIds = data => galleryEntries(data, 'hero').map(entry => entry.productId);
assert.deepEqual(heroIds(defaults), [34, 1102, 1609, 1201]);
const legacyHero = [1, 25, 18, 4].map(productId => ({ id: `product-${productId}`, productId }));
assert.deepEqual(heroIds({...defaults, galleries:{hero:legacyHero}}), heroIds(defaults));
const editedHero = [{...legacyHero[0], name:'รูปที่เลือกเอง'}, ...legacyHero.slice(1)];
assert.deepEqual(galleryEntries({...defaults, galleries:{hero:editedHero}}, 'hero'), editedHero);
const shirt = {id:30002, category:'เสื้อโปโล', name:'เสื้อโปโลตัวอย่าง', image:'/images/shirt.jpg'};
assert.deepEqual(heroIds({...defaults, products:[...defaults.products, shirt]}), [34, 30002, 1609, 1201]);
const lineLink='href="https://lin.ee/N5QwwjA"';
assert.equal(html.split(lineLink).length-1,3);
assert.equal(render({...defaults,contact:{...defaults.contact,line:'https://line.me/'}},'/quote').split(lineLink).length-1,4);
const facebookLink='href="https://www.facebook.com/share/19qiKTfKkv/"';
assert.ok(html.includes(facebookLink));
assert.ok(render({...defaults,contact:{...defaults.contact,facebook:'https://facebook.com/'}}).includes(facebookLink));
const customFacebook='https://www.facebook.com/example';
assert.ok(render({...defaults,contact:{...defaults.contact,facebook:customFacebook}}).includes(`href="${customFacebook}"`));
assert.ok(html.includes('href="/quote"'));
assert.ok(!html.includes('id="quote"'));
const selectedProduct = 'หมวก แบบที่ 02';
const quoteSearch = new URLSearchParams({product:selectedProduct}).toString();
const quotePage = render(defaults,'/quote',quoteSearch);
assert.ok(quotePage.includes('id="quote"'));
assert.ok(!quotePage.includes('id="products"'));
assert.ok(quotePage.includes(`selected="">${selectedProduct}</option>`));
const invalidQuotePage = render(defaults,'/quote','product=unknown');
assert.ok(invalidQuotePage.includes('value="" selected=""'));
const hatsPage = render(defaults,'/products/hats');
assert.ok(!hatsPage.includes('id="quote"'));
assert.ok(hatsPage.includes(`href="/quote?${quoteSearch}"`));

assert.equal(defaults.products.length,157);
assert.equal(new Set(defaults.products.map(p=>p.id)).size,157);
for(const product of defaults.products){assert.ok(existsSync('public'+product.image));assert.ok(existsSync(product.source));}
assert.ok(!html.match(/<section id="products"[\s\S]*?<\/section>/)[0].includes('<article'));
assert.equal(CATALOG.length,9);
assert.ok(!html.includes('กระเป๋าผ้าแคนวาส'));
const umbrellaNames = importedProducts.filter(p=>p.category==='ร่ม').map(p=>p.name);
assert.equal(umbrellaNames.length,20);
assert.equal(new Set(umbrellaNames).size,20);
assert.equal(umbrellaNames[0],'ร่มพับมือเปิด สีฟ้า');
assert.ok(umbrellaNames.includes('ร่มพับขนาดเล็กพร้อมเคส สีม่วงอ่อน'));
assert.deepEqual(quoteOptions('ร่ม',defaults.products), umbrellaNames);
for(const family of CATALOG){
 assert.equal(html.includes(categoryUrl(family.name)),family.slug!=='apparel');
 assert.equal(categoryFromPath(categoryUrl(family.name)),family.name);
 const page=render(defaults,categoryUrl(family.name));
 const expected=defaults.products.filter(p=>matchesCategory(p,family.name));
 const articles=[...page.matchAll(/<article\b/g)];
 assert.equal(articles.length,expected.length);
 for(const product of defaults.products){
  assert.equal(page.includes(`src="${product.image}"`),expected.includes(product),`${family.name}: ${product.name}`);
 }
 assert.deepEqual(quoteOptions(family.name,defaults.products), [...new Set(expected.map(p=>p.name))]);
 const section=page.match(/<section id="products"[\s\S]*?<\/section>/)[0];
 for(const type of family.types){assert.ok(!section.includes(`>${type} <`));}
 assert.ok(page.includes('กลับไปเลือกหมวดสินค้า'));
}
const edited=structuredClone(defaults);
edited.products.forEach(p=>p.visible=false);
edited.products.push({id:30000,name:'ขวดน้ำทดสอบ',category:'ขวดน้ำ',image:'/images/bottle.jpg',features:['รายละเอียดทดสอบ'],visible:true});
edited.categories=['ขวดน้ำ'];edited.contact.phone='0812345678';edited.texts.text_2='หัวข้อแก้ไขจากหลังบ้าน';
const changed=render(edited,'/products/drinkware');
assert.ok(changed.includes('ขวดน้ำทดสอบ'));assert.ok(changed.includes('รายละเอียดทดสอบ'));assert.ok(changed.includes('0812345678'));
assert.ok(!changed.includes('src="/images/catalog/bags/1.jpg"'));
assert.ok(render(edited).includes('หัวข้อแก้ไขจากหลังบ้าน'));
const apparelProduct = {id:30001,name:'เสื้อยืดทดสอบ',category:'เสื้อยืด',image:'/images/shirt.jpg',features:[],visible:true};
assert.ok(render({...edited,products:[...edited.products,apparelProduct]}).includes('href="/products/apparel"'));
assert.ok(!render({...edited,products:[...edited.products,{...apparelProduct,visible:false}]}).includes('href="/products/apparel"'));

assert.doesNotThrow(()=>render({...edited,products:[],categories:[]}));
assert.doesNotThrow(()=>render(defaults,'/products/%invalid'));
const source=readFileSync('src/App.jsx','utf8');
for(const match of source.matchAll(/<SiteText id="([^"]+)"/g))assert.ok(Object.hasOwn(texts,match[1]));
assert.ok(PRODUCTS.every(p=>matchesCategory(p,'กระเป๋า')));
assert.ok(matchesCategory({category:'หมวกแม่ครัว'},'หมวกแม่ครัวและผ้ากันเปื้อน'));
assert.ok(!matchesCategory(PRODUCTS[0],'หมวก'));
assert.ok(categoryNames(['หมวดเพิ่มเติม','กระเป๋าถือ']).includes('หมวดเพิ่มเติม'));
assert.ok(!categoryNames(['กระเป๋าถือ']).includes('กระเป๋าถือ'));
const old={products:PRODUCTS.map(p=>({...p,visible:p.id!==1})),categories:['กระเป๋าถือ']};
old.products[0].name='ชื่อที่แก้ไข';
const upgraded=upgradeCatalog(old);
assert.equal(upgraded.products.length,157);assert.equal(upgraded.products[0].visible,false);assert.equal(upgraded.products[0].name,'ชื่อที่แก้ไข');
assert.deepEqual(upgradeCatalog(upgraded),upgraded);
const deleted={...upgraded,products:upgraded.products.filter(p=>p.id!==1101)};
assert.ok(!upgradeCatalog(deleted).products.some(p=>p.id===1101));
const catalogV2 = {
 ...defaults,
 catalogVersion:2,
 products:defaults.products.filter(p=>p.category!=='ร่ม' && p.id!==1101).map(p=>p.id===1102 ? {...p,visible:false} : p),
};
const withUmbrellas = upgradeCatalog(catalogV2);
assert.equal(withUmbrellas.catalogVersion,4);
assert.deepEqual(quoteOptions('ร่ม',withUmbrellas.products),umbrellaNames);
assert.ok(!withUmbrellas.products.some(p=>p.id===1101));
assert.equal(withUmbrellas.products.find(p=>p.id===1102).visible,false);
const removedUmbrella = {...withUmbrellas,products:withUmbrellas.products.filter(p=>p.id!==1601)};
assert.deepEqual(quoteOptions('ร่ม',upgradeCatalog(removedUmbrella).products),umbrellaNames.slice(1));
const catalogV3 = {
 ...defaults,
 catalogVersion:3,
 products:defaults.products.filter(p=>p.category!=='ร่ม'||p.id===1602)
  .map(p=>p.id===1602 ? {...p,name:'ร่มม่วงที่แก้ชื่อ',visible:false} : p),
};
const refreshed = upgradeCatalog(catalogV3);
assert.ok(!refreshed.products.some(p=>p.id===1601));
assert.deepEqual(refreshed.products.find(p=>p.id===1602),catalogV3.products.find(p=>p.id===1602));
assert.deepEqual(quoteOptions('ร่ม',refreshed.products),['ร่มม่วงที่แก้ชื่อ',...umbrellaNames.slice(2)]);
assert.equal(importedProducts.length,157);
console.log('PASS: 157 image/source paths, unique IDs, 9 separate category pages, no cross-category images, directory links, quotations, hidden/custom products, legacy migration and saved deletions');
