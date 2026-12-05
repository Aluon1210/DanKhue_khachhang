const task = await taskSpace("Review S2 Corporate reference");
const page = task.page("p1");
await page.goto("https://themes.haravan.com/pages/demo?id=s2-corporate.myharavan.com&pro=s2-corporate-doanh-nghiep", {timeout: 30000});
console.log({space:task.spaceId, url:await page.url(), tabs:await task.tabs()});
console.log(await page.snapshot({scope:"full_page"}));
