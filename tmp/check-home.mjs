const task = await taskSpace('Kiểm tra quy trình trang chủ');
const page = task.page('p1');
await page.goto('http://localhost:3000');
await page.evaluate(() => document.querySelector('.dk-process').scrollIntoView());
console.log({id: task.spaceId, screenshot: await page.screenshot()});
