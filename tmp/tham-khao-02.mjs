const task = await taskSpace(5);
const page = task.page('p1');
console.log(await page.info());
await page.goto('https://www.themodernhouse.com/');
console.log(await page.screenshot({path:'C:/xampp/htdocs/DanKhue_khachhang/tmp/modern-house.png'}));
console.log(await page.evaluate(()=>({title:document.title,headings:[...document.querySelectorAll('h1,h2')].slice(0,12).map(x=>x.textContent)})));
