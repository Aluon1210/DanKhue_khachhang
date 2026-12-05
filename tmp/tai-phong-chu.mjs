import fs from 'node:fs/promises';
const css=await (await fetch('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;700&display=swap',{headers:{'User-Agent':'Mozilla/5.0'}})).text();
const blocks=[...css.matchAll(/\/\* vietnamese \*\/\s*(@font-face\s*\{[^}]+\})/g)];
for(const block of blocks){
 const weight=block[1].match(/font-weight:\s*(\d+)/)[1];
 const url=block[1].match(/url\(([^)]+)\)/)[1];
 const response=await fetch(url);if(!response.ok)throw new Error(response.status);
 await fs.writeFile(`C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/public/phong-chu/be-vietnam-pro-${weight}-vietnamese.woff2`,Buffer.from(await response.arrayBuffer()));
 console.log('Đã tải bộ ký tự tiếng Việt',weight);
}
if(blocks.length!==2)throw new Error('Thiếu bộ ký tự tiếng Việt');
