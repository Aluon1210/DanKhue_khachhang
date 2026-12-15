const entry = (await listTaskSpaces()).find(space => space.id === 3);
const task = !entry ? await taskSpace("Kiem tra font Be Vietnam Pro toan trang san pham") : entry.ownership === "user" ? await claimTaskSpace(3) : entry.ownership === "agentDelegatedToUser" ? await takeOverTaskSpace(3) : await taskSpace(3);
const page = (await task.pages())[0] ?? await task.adopt((await task.tabs())[0].page);
await page.goto("http://localhost:8082/san-pham/ao-polo-dong-phuc");
console.log({ taskSpaceId: task.spaceId, page: page.label });
console.log(await page.snapshot({ scope: "full_page" }));
