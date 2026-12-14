import {audit} from './audit.mjs';
const task=await taskSpace(14),page=task.page('p1');
const routes=['/','/danh-muc/bao-ho-lao-dong','/danh-muc/trang-phuc-dong-phuc','/danh-muc/van-phong-pham-tron-goi','/danh-muc/thiet-bi-vat-tu','/san-pham/trang-bi-an-toan-tren-cao','/bai-viet','/tim-kiem','/gio-hang','/yeu-cau-bao-gia','/bao-gia-san-pham','/tai-khoan','/lich-su-don-hang','/quan-tri','/giao-dien-goc'];
const results=[];
for(const route of routes){
 await page.goto('http://localhost:3000'+route);
 const result={route,...await audit(page)};results.push(result);console.log(result);
}
const fs=await import('node:fs/promises');
await fs.writeFile('C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/runtime-desktop.json',JSON.stringify(results,null,2));
