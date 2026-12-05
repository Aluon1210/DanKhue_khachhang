const task = await taskSpace(19);
const page = task.page("p1");
await page.goto("https://s2-corporate.myharavan.com", {timeout: 30000});
console.log({url:await page.url()});
console.log(await page.snapshot({scope:"full_page"}));
