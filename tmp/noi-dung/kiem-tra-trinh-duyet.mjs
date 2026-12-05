const task = await taskSpace(3);
const page = task.page("p1");
await page.goto("http://localhost:3101/", {timeout:60000});
console.log(await page.evaluate(() => ({ready:document.readyState, width:innerWidth, images:[...document.images].every(i=>i.complete)})));
const shot = await page.cdp("Page.captureScreenshot", {format:"png"});
await (await import("node:fs/promises")).writeFile("C:/xampp/htdocs/DanKhue_khachhang/tmp/noi-dung/truoc.png", Buffer.from(shot.data,"base64"));
