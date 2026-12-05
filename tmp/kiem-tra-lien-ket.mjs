const base='http://127.0.0.1:3000';
const html=await (await fetch(base)).text();
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
const links=[...new Set([...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m=>m[1]))];
const missing=links.filter(h=>h.startsWith('#')&&!ids.has(h.slice(1)));
if(missing.length)throw new Error('Liên kết nội trang hỏng: '+missing.join(', '));
const routes = new Set(links.filter(h=>h.startsWith('/')).map(h=>h.split('#')[0]));
for(const route of routes){
 const response=await fetch(base+route);if(!response.ok)throw new Error(`${response.status} ${route}`);
 console.log(response.status,route);
}
const mail=links.filter(h=>h.startsWith('mailto:'));
if(!mail.some(h=>h.includes('subject='))||!links.some(h=>h.startsWith('https://zalo.me/')))throw new Error('Thiếu kênh báo giá');
if(!html.includes('id="menu-di-dong"')||!html.includes('aria-expanded="false"'))throw new Error('Thiếu trạng thái menu');
console.log(JSON.stringify({lienKetNoiTrang:links.filter(h=>h.startsWith('#')).length,lienKetHong:missing.length,kenhEmail:mail.length,menuMacDinh:'đóng'},null,2));
