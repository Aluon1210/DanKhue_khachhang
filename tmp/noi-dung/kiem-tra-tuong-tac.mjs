const task = await taskSpace(3);
const page = task.page("p1");
await page.goto("http://localhost:3101", {timeout:60000});
console.log(await page.snapshot());
await page.click(".u002-btn");
await page.waitForFunction(() => location.hash === "#bao-gia");
console.log("CTA báo giá:", await page.evaluate(() => location.hash));
await page.click(".hero-actions .text-link");
await page.waitForFunction(() => location.hash === "#danh-muc");
console.log("CTA danh mục:", await page.evaluate(() => location.hash));
console.log("Liên kết và dữ liệu:", await page.evaluate(() => ({
  brokenAnchors:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>!document.getElementById(h.slice(1))),
  groups:document.querySelectorAll('.featured-item').length,
  quoteLinks:[...document.querySelectorAll('.quote-options a')].map(a=>decodeURIComponent(a.href)),
  articles:[...document.querySelectorAll('.advice-list h3 a')].map(a=>a.href)
})));
for(const width of [360,768,1280]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", {width,height:900,deviceScaleFactor:1,mobile:false});
  console.log("Bố cục:", await page.evaluate(() => ({width:innerWidth, scroll:document.documentElement.scrollWidth, overflow:[...document.querySelectorAll('main *')].filter(el=>{const r=el.getBoundingClientRect();return r.width && (r.right>innerWidth+1 || r.left < -1)}).slice(0,8).map(el=>el.className)})));
}
await page.cdp("Emulation.clearDeviceMetricsOverride");
await page.click(".faq details:first-child summary");
console.log("FAQ mở:", await page.evaluate(()=>document.querySelector('.faq details').open));
await page.click(".faq details:first-child summary");
console.log("FAQ đóng:", await page.evaluate(()=>!document.querySelector('.faq details').open));
await page.click(".advice-list article:first-child h3 a");
await page.waitForURL("**/tu-van/chuan-bi-thong-tin-thiet-bi-vat-tu");
console.log(await page.snapshot());
