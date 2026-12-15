const task = await taskSpace(2);
const page = task.page("p1");
console.log(await page.evaluate(() => [...document.querySelectorAll('a[href^="/san-pham/"]')].slice(0, 8).map(a => ({ text: a.textContent.trim(), href: a.href }))));
