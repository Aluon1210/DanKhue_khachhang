import {audit} from './audit.mjs';
const task=await taskSpace(14),page=task.page('p1');
await page.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
await page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const results=[];
for(const route of ['/','/san-pham/trang-bi-an-toan-tren-cao','/giao-dien-goc']){
 await page.goto('http://localhost:3000'+route);
 const result={route,width:1440,...await audit(page)};results.push(result);console.log(result);
}
await page.goto('http://localhost:3000');
await page.hover('.dk-header-actions .dk-button');
console.log({state:'hover-primary',...await audit(page)});
await page.hover('.dk-category-row > a[href="/#danh-muc"]');
console.log({state:'desktop-menu',...await audit(page)});
await page.mouse.move(10,600);
console.log(await page.screenshot({path:'C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/final-desktop.png'}));
await page.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await page.click('summary[aria-label="Menu điều hướng"]');
const menu={state:'mobile-menu',width:390,...await audit(page)};results.push(menu);console.log(menu);
console.log(await page.screenshot({path:'C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/final-menu-mobile.png'}));
const fs=await import('node:fs/promises');
await fs.writeFile('C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/runtime-final.json',JSON.stringify(results,null,2));
