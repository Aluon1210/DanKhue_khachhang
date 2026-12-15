const task = await taskSpace(1);
const page = task.page("p1");
await page.click('button[aria-label="Lọc nhóm hàng, đang chọn Tất cả"]', { label: "Mở bộ lọc nhóm hàng" });
await page.waitForSelector('.catalog-filter[data-expanded="true"]');
console.log(await page.snapshot());
