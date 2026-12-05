const task = await taskSpace(13);
const page = task.page("p1");
console.log(await page.evaluate(() => Object.fromEntries(['.dk-faq-layout','.dk-faq-image','.dk-faq-list','.dk-faq-item'].map(s => { const e=document.querySelector(s), r=e.getBoundingClientRect(), c=getComputedStyle(e); return [s,{x:r.x,y:r.y,width:r.width,height:r.height,grid:c.gridTemplateColumns,margin:c.margin,shadow:c.boxShadow}]; }))));
