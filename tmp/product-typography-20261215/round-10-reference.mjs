const entry = (await listTaskSpaces()).find(space => space.id === 2);
const task = !entry ? await taskSpace("Dong bo chu theo Thuoc tinh san pham") : entry.ownership === "user" ? await claimTaskSpace(2) : entry.ownership === "agentDelegatedToUser" ? await takeOverTaskSpace(2) : await taskSpace(2);
const page = (await task.pages())[0] ?? await task.adopt((await task.tabs())[0].page);
await page.goto("http://localhost:8082/san-pham/ao-polo-dong-phuc");
console.log({ taskSpaceId: task.spaceId, page: page.label });
console.log(await page.evaluate(async () => {
  await document.fonts.ready;
  const selectors = ['.product-quick-specs h2', '.product-quick-specs dt', '.product-quick-specs dd', '.product-quick-spec-header button', '.product-heading h1', '.product-support h2', '.product-info-panel > h2', '.product-detail-tabs button'];
  return selectors.map(selector => {
    const node = document.querySelector(selector), style = getComputedStyle(node);
    return { selector, fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight, color: style.color };
  });
}));
console.log(await page.snapshot({ scope: "full_page" }));
