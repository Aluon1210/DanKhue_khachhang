const task = await taskSpace(3);
const page = task.page("p1");
console.log(await page.snapshot());
console.log(await page.screenshot({path:"C:/xampp/htdocs/DanKhue_khachhang/tmp/noi-dung/truoc.png"}));
