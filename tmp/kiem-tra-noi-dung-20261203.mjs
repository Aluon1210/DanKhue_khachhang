const task = await taskSpace("Kiểm tra nội dung trang chủ");
const page = task.page("p1");
console.log({ space: task.spaceId });
await page.goto("http://127.0.0.1:3000/#nhu-cau-mua-sam");
console.log(await page.snapshot());
console.log(await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/noi-dung-trang-chu.png" }));
