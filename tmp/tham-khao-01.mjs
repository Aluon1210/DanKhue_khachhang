const task = await taskSpace('Tham khảo và nâng cấp Đan Khuê');
const page = task.page('p1');
console.log({space:task.spaceId});
await page.goto('https://www.sothebysrealty.com/eng');
console.log(await page.snapshot());
console.log(await page.screenshot({path:'C:/xampp/htdocs/DanKhue_khachhang/tmp/sothebys.png'}));
