const task = await taskSpace(2);
const page = task.page("p1");
await page.goto("http://localhost:8082/san-pham/ao-polo-dong-phuc");
console.log(await page.snapshot({ scope: "full_page" }));
