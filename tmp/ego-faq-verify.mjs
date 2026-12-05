const task = await taskSpace(13);
const page = task.page("p1");
await page.reload();
await page.waitForSelector('.dk-faq-list');
console.log(await page.evaluate(() => Object.fromEntries(['.dk-faq-image','.dk-faq-list','.dk-faq-item'].map(s => {const e=document.querySelector(s), r=e.getBoundingClientRect(); return [s,{x:r.x,y:r.y,right:r.right,width:r.width,height:r.height,shadow:getComputedStyle(e).boxShadow}]}))));
console.log({screenshot: await page.screenshot()});
