const task = await taskSpace(3);
const page = task.page("p1");
await page.goto("http://localhost:3101/#cau-hoi");
console.log(await page.snapshot());
await page.evaluate(() => document.documentElement.style.scrollBehavior="auto");
// Kiểm tra hành vi disclosure bằng bàn phím khi vùng FAQ đã được đưa vào khung nhìn.
await page.evaluate(()=>document.querySelector('.faq').scrollIntoView());
await page.focus(".faq details:first-child summary");
await page.press(".faq details:first-child summary", "Enter");
console.log("FAQ mở:", await page.evaluate(()=>document.querySelector('.faq details').open));
await page.press(".faq details:first-child summary", "Enter");
console.log("FAQ đóng:", await page.evaluate(()=>!document.querySelector('.faq details').open));
const paths = ["chuan-bi-thong-tin-thiet-bi-vat-tu","lap-danh-sach-van-phong-pham","doi-chieu-thong-so-bao-ho"];
for (const path of paths) {
  await page.goto(`http://localhost:3101/tu-van/${path}`);
  console.log(await page.evaluate(()=>({url:location.pathname,title:document.querySelector('h1')?.textContent,sections:document.querySelectorAll('article section').length,sources:[...document.querySelectorAll('.article-sources a')].map(a=>a.href),width:innerWidth,scroll:document.documentElement.scrollWidth})));
}
await page.goto("http://localhost:3101");
console.log(await page.snapshot());
