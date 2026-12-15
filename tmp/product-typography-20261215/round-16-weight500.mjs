const entry = (await listTaskSpaces()).find(space => space.id === 4);
const task = !entry ? await taskSpace("Tang net chu noi dung san pham len 500") : entry.ownership === "user" ? await claimTaskSpace(4) : entry.ownership === "agentDelegatedToUser" ? await takeOverTaskSpace(4) : await taskSpace(4);
const page = (await task.pages())[0] ?? await task.adopt((await task.tabs())[0].page);
await page.goto("http://localhost:8082/san-pham/ao-polo-dong-phuc");
console.log({ taskSpaceId: task.spaceId, page: page.label });
console.log(await page.snapshot({ scope: "full_page" }));
