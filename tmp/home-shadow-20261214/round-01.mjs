const task = await taskSpace('Kiem tra bong the trang chu');
const page = task.page('p1');
console.log({spaceId: task.spaceId});
await page.goto('http://localhost:3000');
await page.cdp('Emulation.setDeviceMetricsOverride', {width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false});
await page.waitForSelector('.home-category');
console.log(await page.evaluate(() => ({
  viewport: innerWidth, width: document.documentElement.scrollWidth,
  cards: ['.home-category', '.u339-cd', '.u039-row', '.home-partner-list li', '.dk-faq-item', '.dk-needs-table-wrap', '.dk-visit-grid'].map(selector => ({selector, shadow: getComputedStyle(document.querySelector(selector)).boxShadow}))
})));
await page.evaluate(() => document.querySelector('#danh-muc').scrollIntoView());
console.log({desktop: await page.screenshot({path: 'C:/xampp/htdocs/DanKhue_khachhang/tmp/home-shadow-20261214/desktop.png'})});
await page.cdp('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
console.log(await page.evaluate(() => ({viewport: innerWidth, width: document.documentElement.scrollWidth, mobileShadow: getComputedStyle(document.querySelector('.dk-needs-list > li')).boxShadow})));
console.log({mobile: await page.screenshot({path: 'C:/xampp/htdocs/DanKhue_khachhang/tmp/home-shadow-20261214/mobile.png'})});
