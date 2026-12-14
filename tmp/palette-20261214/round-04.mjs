import {audit} from './audit.mjs';
const task=await taskSpace(14),page=task.page('p1');
await page.goto('http://localhost:3000/san-pham/trang-bi-an-toan-tren-cao');
console.log(await page.snapshot());
await page.click('.product-primary-action');
console.log({state:'quote-dialog',...await audit(page)});
console.log(await page.snapshot());
