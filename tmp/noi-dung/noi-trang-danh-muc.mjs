import fs from "node:fs";
const base="C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/src/app/";
let text=fs.readFileSync(base+"page.tsx","utf8");
// Đưa liên kết các lĩnh vực sang trang riêng, giữ nguyên id cũ để các liên kết đã chia sẻ vẫn dùng được.
text=text.replace('import Image from "next/image";', 'import Image from "next/image";\nimport Link from "next/link";');
for(const [id,slug] of [["bao-ho","bao-ho-lao-dong"],["thiet-bi","thiet-bi-vat-tu"],["van-phong","van-phong-pham"]]) {
  text=text.replace(`{ id: "${id}",`, `{ id: "${id}", href: "/danh-muc/${slug}",`);
  text=text.replaceAll(`href: "#${id}"`, `href: "/danh-muc/${slug}"`);
  text=text.replaceAll(`href="#${id}"`, `href="/danh-muc/${slug}"`);
}
text=text.replace('const fields = [','const fields = [');
const end=text.indexOf('\n];');
text=text.slice(0,end)+'\n  { id: "dong-phuc", href: "/danh-muc/trang-phuc-dong-phuc", name: "Trang phục/Đồng phục", image: "/xuong-dong-phuc.png", alt: "Khu may và thêu trong hồ sơ Đan Khuê", description: "Chuẩn bị trang phục cho công việc, thể thao và hội nhóm.", examples: ["Đồng phục lao động", "Áo polo", "Trang phục thể thao", "Áo hội nhóm"], guidance: "Gửi mẫu, bảng cỡ, số lượng và nội dung in/thêu để trao đổi theo nhu cầu của bạn." },'+text.slice(end);
text=text.replace('<a href="#linh-vuc">Lĩnh vực</a>', '<a href="#linh-vuc">Danh mục</a>');
text=text.replace('<a href="#tu-van">Tư vấn mua sắm</a></nav>', '<a href="#tu-van">Tư vấn mua sắm</a><Link href="/yeu-cau-bao-gia">Danh sách đã chọn</Link></nav>');
text=text.replace('<a href={`#${field.id}`} key={field.id}>{field.name}<span aria-hidden="true">↗</span></a>', '<Link href={field.href} key={field.id}>{field.name}<span aria-hidden="true">↗</span></Link>');
text=text.replace('Ba lĩnh vực, một điểm bắt đầu. Tìm hiểu từng nhóm hàng và chuẩn bị thông tin cần thiết cho nhu cầu mua sắm của bạn.', 'Khám phá từng danh mục, chọn nhóm hàng và tập hợp nhu cầu của bạn trong một danh sách báo giá.');
text=text.replace('<a className="text-link" href="#bao-gia">Gửi nhu cầu về nhóm hàng <span aria-hidden="true">→</span></a>', '<Link className="text-link" href={field.href}>Xem danh mục <span aria-hidden="true">→</span></Link>');
text=text.replace('<a href="/danh-muc/van-phong-pham">Văn phòng phẩm trọn gói</a></p>', '<a href="/danh-muc/van-phong-pham">Văn phòng phẩm trọn gói</a> · <Link href="/danh-muc/trang-phuc-dong-phuc">Trang phục/Đồng phục</Link></p>');
fs.writeFileSync(base+"page.tsx",text);
let groups=fs.readFileSync(base+"noi-dung-trang-chu.tsx","utf8");
const targets=["/danh-muc/bao-ho-lao-dong#dau-mat","/danh-muc/bao-ho-lao-dong#trang-phuc","/danh-muc/bao-ho-lao-dong#giay-ung","/danh-muc/thiet-bi-vat-tu#pccc","/danh-muc/van-phong-pham#giay","/danh-muc/van-phong-pham#bia"];
let i=0;
groups=groups.replace(/href: "#(?:bao-ho|thiet-bi|van-phong)"/g,()=>`href: "${targets[i++]}"`);
if(i!==6) throw new Error("Số nhóm hàng trang chủ không đúng dự kiến");
groups=groups.replace('<a href={nhom.href} className="featured-image"', '<Link href={nhom.href} className="featured-image"').replace('30vw" /></a>', '30vw" /></Link>');
groups=groups.replace('<h3><a href={nhom.href}>{nhom.name}</a></h3>', '<h3><Link href={nhom.href}>{nhom.name}</Link></h3>');
fs.writeFileSync(base+"noi-dung-trang-chu.tsx",groups);
