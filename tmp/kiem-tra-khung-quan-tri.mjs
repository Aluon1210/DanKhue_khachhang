const task = await taskSpace("Kiểm tra khung quản trị");
const page = task.page("p1");
await page.goto("http://localhost:3000/quan-tri");
console.log("ban dau", await page.evaluate(() => ({url: location.href, top: document.querySelector('.admin-main')?.getBoundingClientRect().top})));
for (const name of ["Sản phẩm", "Biến thể sản phẩm", "Banner trang chủ"]) {
  await page.click(`loc=role:button[name="${name}"]`);
  console.log(name, await page.evaluate(() => ({url: location.href, heading: document.querySelector('.admin-main h1')?.textContent, top: document.querySelector('.admin-main')?.getBoundingClientRect().top})));
}
console.log("ảnh", await page.screenshot());
await task.finish({keep: []});
