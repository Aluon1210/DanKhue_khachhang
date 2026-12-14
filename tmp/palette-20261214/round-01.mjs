const task = await taskSpace('Kiem tra bang mau Dan Khue 030382');
const page = task.page('p1');
await page.goto('http://localhost:3000');
console.log({ spaceId: task.spaceId, title: await page.title() });
console.log(await page.evaluate(() => ({title:document.title, main:document.querySelector('main')?.className, links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter((x,i,a)=>a.indexOf(x)===i).slice(0,65)})));
