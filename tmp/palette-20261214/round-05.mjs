import {audit} from './audit.mjs';
const task=await taskSpace(14),page=task.page('p1');
await page.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
const results=[];
for(const route of ['/','/danh-muc/bao-ho-lao-dong','/san-pham/trang-bi-an-toan-tren-cao','/bai-viet','/tu-van/chuan-bi-thong-tin-thiet-bi-vat-tu','/tai-khoan','/gio-hang','/yeu-cau-bao-gia','/bao-gia-san-pham','/lich-su-don-hang','/quan-tri/san-pham','/quan-tri/bien-the','/quan-tri/binh-luan','/giao-dien-goc','/trang-khong-ton-tai']){
 await page.goto('http://localhost:3000'+route);
 const result={route,...await audit(page)};results.push(result);console.log(result);
}
const fs=await import('node:fs/promises');
await fs.writeFile('C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/runtime-mobile.json',JSON.stringify(results,null,2));
await page.goto('http://localhost:3000');
console.log(await page.snapshot());
