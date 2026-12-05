import fs from "node:fs";
const file="C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/src/app/page.tsx";
let text=fs.readFileSync(file,"utf8");
text=text.replace(/<a href="(\/danh-muc\/[^"#]+)">([^<]+)<\/a>/g,'<Link href="$1">$2</Link>');
text=text.replace('<a href={guide.href} aria-label=', '<Link href={guide.href} aria-label=').replace('Xem lĩnh vực <span aria-hidden="true">→</span></a>', 'Xem danh mục <span aria-hidden="true">→</span></Link>');
fs.writeFileSync(file,text);
