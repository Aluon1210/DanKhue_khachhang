const task = await taskSpace("Bổ sung nội dung trang chủ Đan Khuê");
const page = task.page("p1");
await page.goto("http://localhost:3101");
console.log({ taskSpaceId: task.spaceId });
console.log(await page.screenshot({path:"C:/xampp/htdocs/DanKhue_khachhang/tmp/noi-dung/truoc.png"}));
