const task = await taskSpace("kiem tra FAQ");
const page = task.page("p1");
console.log({spaceId: task.spaceId});
await page.goto("http://localhost:3010/#cau-hoi", {timeout: 30000});
console.log(await page.evaluate(() => {
  const image = document.querySelector('.dk-faq-image');
  const list = document.querySelector('.dk-faq-list');
  const item = document.querySelector('.dk-faq-item');
  return { imageTop: image?.getBoundingClientRect().top, listTop: list?.getBoundingClientRect().top, itemTop: item?.getBoundingClientRect().top, listAlign: list && getComputedStyle(list).alignSelf, shadow: item && getComputedStyle(item).boxShadow };
}));
console.log({screenshot: await page.screenshot()});
