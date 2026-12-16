import {test,expect} from '@playwright/test';
import {defaults} from '../../src/defaults.js';
const owner='00000000-0000-0000-0000-000000000001';
const version='2026-10-16T08:14:30.498449+00:00';
async function setup(page,patch,{ readContent = () => structuredClone(defaults), handleRequest = () => {}, editContact = true } = {}){
 const base64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
 const token=[base64({alg:'HS256',typ:'JWT'}),base64({sub:owner,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'}),'signature'].join('.');
 await page.addInitScript(session=>localStorage.setItem('sb-bkynqkvjorgxozmfrpnp-auth-token',JSON.stringify(session)),{access_token:token,refresh_token:'test-refresh',token_type:'bearer',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,user:{id:owner,aud:'authenticated',role:'authenticated',email:'owner@example.com'}});
 await page.route('https://bkynqkvjorgxozmfrpnp.supabase.co/**',async route=>{
  const req=route.request(),url=req.url();
  if(req.method()==='OPTIONS')return route.fulfill({status:204});
  if(url.includes('/rpc/is_site_admin'))return route.fulfill({json:true});
  if(url.includes('/site_content')){
   if(req.method()==='PATCH')return patch(route);
   return route.fulfill({json:{id:1,content:readContent(),updated_at:version}});
  }
  return handleRequest(route) ?? route.fulfill({json:{}});
 });
 await page.goto('/admin');
 await expect(page.getByRole('heading',{name:'จัดการ Moonvera'})).toBeVisible();
 if (editContact) {
  await page.getByRole('button',{name:'ข้อมูลติดต่อ',exact:true}).click();
  await page.getByLabel('เบอร์โทร').fill('0812345678');
 }
}
test('edits are sent and successful save is visible',async({page})=>{
 let sent;
 await setup(page,async route=>{sent=route.request().postDataJSON();return route.fulfill({json:[{id:1,...sent}]});});
 await page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('บันทึกและเผยแพร่แล้ว');
 expect(sent.content.contact.phone).toBe('0812345678');
});

test('pending and server errors are visible without discarding edits',async({page})=>{
 let finish;
 const waiting=new Promise(resolve=>{finish=resolve;});
 await setup(page,async route=>{await waiting;return route.fulfill({status:403,json:{message:'permission denied for table site_content'}});});
 await page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('กำลังบันทึกข้อมูล');
 finish();
 await expect(page.getByRole('status')).toContainText('permission denied');
 await expect(page.getByLabel('เบอร์โทร')).toHaveValue('0812345678');
 await expect(page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true})).toBeEnabled();
});

test('conflict does not report success or clear edits',async({page})=>{
 await setup(page,route=>route.fulfill({json:[]}));
 await page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('บันทึกไม่ได้');
 await expect(page.getByLabel('เบอร์โทร')).toHaveValue('0812345678');
});

test('stalled request times out visibly and keeps the draft',async({page})=>{
 await setup(page,()=>{});
 await page.clock.install();
 await page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('กำลังบันทึกข้อมูล');
 await page.clock.fastForward(16000);
 await expect(page.getByRole('status')).toContainText('รอการบันทึกเกิน 15 วินาที');
 await expect(page.getByLabel('เบอร์โทร')).toHaveValue('0812345678');
 await expect(page.getByRole('button',{name:'บันทึกและเผยแพร่',exact:true})).toBeEnabled();
});

test('new products and categories are announced and editable at the top of their lists', async ({page}) => {
 await setup(page, () => {}, { editContact: false });
 await page.getByRole('button', { name: 'สินค้า', exact: true }).click();
 await page.getByRole('button', { name: 'เพิ่มสินค้า', exact: true }).click();
 const firstProduct = page.getByRole('region', { name: 'รายการสินค้า' }).getByRole('article').first();
 await expect(firstProduct.getByText('สินค้าใหม่ · ฉบับร่าง')).toBeVisible();
 await expect(firstProduct.getByLabel('ชื่อสินค้า')).toBeFocused();
 await expect(page.getByRole('status')).toContainText('เพิ่มสินค้าในฉบับร่างแล้ว');
 await page.getByRole('button', { name: 'หมวดหมู่', exact: true }).click();
 await page.getByLabel('ชื่อหมวดใหม่').fill('หมวดทดลอง');
 await page.getByRole('button', { name: 'เพิ่มหมวดหมู่', exact: true }).click();
 await expect(page.getByRole('textbox', { name: 'ชื่อหมวด', exact: true }).first()).toHaveValue('หมวดทดลอง');
 await expect(page.getByRole('status')).toContainText('เพิ่มหมวด «หมวดทดลอง» ในฉบับร่างแล้ว');
});

test('published galleries use the saved order, visibility and uploaded image on the storefront', async ({page}) => {
 let content = structuredClone(defaults);
 let uploads = 0;
 const portraitImage = 'public/images/catalog/bags/17.jpg';
 await setup(page, route => {
  const saved = route.request().postDataJSON();
  content = saved.content;
  return route.fulfill({json:[{id:1,...saved}]});
 }, {
  readContent: () => content,
  editContact: false,
  handleRequest: route => {
   const request = route.request();
   if (!request.url().includes('/storage/v1/object/')) return;
   if (request.method() === 'POST') {
    uploads += 1;
    return route.fulfill({json:{}});
   }
   return route.fulfill({path:portraitImage,contentType:'image/jpeg'});
  },
 });
 await page.getByRole('button',{name:'รูปหน้าแรกและผลงาน',exact:true}).click();
 const hero = page.getByRole('region',{name:'ภาพเด่นหน้าแรก'});
 const firstHeroImage = defaults.products.find(product => product.id === 34).name;
 const secondHeroImage = defaults.products.find(product => product.id === 1102).name;
 await hero.getByRole('button',{name:`เลื่อนลง ${firstHeroImage}`}).click();
 await hero.getByRole('listitem').first().getByLabel('อัปโหลดรูป').setInputFiles(portraitImage);
 await expect(page.getByRole('status')).toContainText('อัปโหลดแล้ว');
 const portfolio = page.getByRole('region',{name:'ผลงาน',exact:true});
 const hiddenName = defaults.products.find(product => product.id === 3).name;
 await portfolio.getByRole('listitem').first().getByLabel('แสดงบนเว็บ').uncheck();
 await portfolio.getByRole('button',{name:'เพิ่มรูปใหม่'}).click();
 const newItem = portfolio.getByRole('listitem').first();
 await expect(newItem.getByText('รูปใหม่ · ฉบับร่าง')).toBeVisible();
 await expect(newItem.getByLabel('ชื่อรูป')).toBeFocused();
 await expect(page.getByRole('status')).toContainText('เพิ่มรูปในฉบับร่างแล้ว');
 await newItem.getByLabel('ชื่อรูป').fill('ภาพผลงานใหม่');
 await newItem.getByLabel('อัปโหลดรูป').setInputFiles(portraitImage);
 await expect(page.getByRole('status')).toContainText('อัปโหลดแล้ว');
 expect(uploads).toBe(2);
 await expect(newItem.getByRole('img',{name:'ภาพผลงานใหม่'})).toHaveCSS('object-fit','cover');
 await page.getByRole('button',{name:'บันทึกและเผยแพร่'}).click();
 await expect(page.getByRole('status')).toContainText('บันทึกและเผยแพร่แล้ว');
 await page.goto('/');
 const heroSection = page.locator('#home');
 await expect(heroSection.getByRole('heading',{level:1})).toContainText('ตอบโจทย์ทุกธุรกิจ');
 const heroImage = heroSection.locator('.hero-showcase img').first();
 await expect(heroImage).toHaveAttribute('alt',secondHeroImage);
 await expect.poll(() => heroImage.evaluate(img => img.naturalHeight - img.naturalWidth)).toBeGreaterThan(0);
 await expect(heroImage).toHaveCSS('object-fit','cover');
 await expect(page.getByRole('button',{name:`ดูภาพ ${hiddenName}`,exact:true})).toHaveCount(0);
 const thumbnail = page.getByRole('button',{name:'ดูภาพ ภาพผลงานใหม่',exact:true});
 const image = thumbnail.getByRole('img');
 await image.scrollIntoViewIfNeeded();
 await expect.poll(() => image.evaluate(img => img.naturalHeight - img.naturalWidth)).toBeGreaterThan(0);
 await expect(image).toHaveCSS('object-fit','cover');
 for (const width of [1280, 390]) {
  await page.setViewportSize({width,height:720});
  for (const photo of [heroImage, image]) {
   const box = await photo.boundingBox();
   expect(box.width).toBeCloseTo(box.height);
  }
 }
 await thumbnail.click();
 const dialog = page.getByRole('dialog',{name:'ภาพผลงานใหม่'});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('img')).toHaveCSS('object-fit','contain');
});

test('dashboard counts link to the matching inbox filter', async ({page}) => {
 const counts = {new: 3, contacted: 5, quoted: 2, closed: 8};
 await setup(page, () => {}, {
  editContact: false,
  handleRequest: route => {
   const request = route.request();
   const url = new URL(request.url());
   if (!url.pathname.endsWith('/quote_requests')) return;
   const status = url.searchParams.get('status')?.slice(3);
   if (request.method() === 'HEAD') return route.fulfill({headers:{
    'access-control-allow-origin': '*',
    'access-control-expose-headers': 'content-range',
    'content-range': `0-${counts[status] - 1}/${counts[status]}`,
   }});
   return route.fulfill({json:[],headers:{'content-range':'*/0'}});
  },
 });
 const pending = page.getByRole('button',{name:'ติดต่อแล้ว · รอเสนอราคา 5'});
 await expect(pending).toBeVisible();
 await pending.click();
 await expect(page.getByLabel('กรองสถานะ')).toHaveValue('contacted');
});
