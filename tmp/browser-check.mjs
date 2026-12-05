const task = await taskSpace("Kiem tra trang chu Dan Khue");
const page = task.page("p1");
await page.goto("http://localhost:3000");
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 1450, height: 900, deviceScaleFactor: 1, mobile: false});
console.log({space:task.spaceId, screenshot:await page.screenshot({path:"C:/xampp/htdocs/DanKhue_khachhang/tmp/dan-khue-desktop.png"}), info:await page.evaluate(() => ({width:document.documentElement.scrollWidth,viewport:innerWidth,heading:document.querySelector('h1')?.innerText,images:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src)}))});
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
console.log({mobile:await page.screenshot({path:"C:/xampp/htdocs/DanKhue_khachhang/tmp/dan-khue-mobile.png"}), info:await page.evaluate(() => ({width:document.documentElement.scrollWidth,viewport:innerWidth}))});
