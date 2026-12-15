const task = await taskSpace("Chinh do dam chu chi tiet san pham");
const page = task.page("p1");
await page.goto("http://localhost:8082/bao-gia-san-pham", { timeout: 30000 });
console.log({ taskSpaceId: task.spaceId, page: page.label });
console.log(await page.snapshot());
