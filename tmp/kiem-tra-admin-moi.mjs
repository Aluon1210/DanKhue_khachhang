const task = await taskSpace("Kiểm tra điều hướng quản trị");
const page = task.page("p1");
await page.goto("http://localhost:3000/quan-tri");
console.log({spaceId: task.spaceId, snapshot: await page.snapshot()});
