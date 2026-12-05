const task = await taskSpace(3);
const page = task.page("p1");
await page.click('loc=role:button[name="Sản phẩm"]');
console.log({url: await page.url(), snapshot: await page.snapshot()});
await page.click('loc=role:button[name="Banner trang chủ"]');
console.log({urlAfter: await page.url(), snapshot: await page.snapshot()});
await task.finish({keep: []});
