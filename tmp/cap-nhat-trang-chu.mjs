import fs from 'node:fs';
const tep = 'C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/src/app/page.tsx';
let s = fs.readFileSync(tep, 'utf8').replaceAll('\r\n','\n');
s = s.replace('import NutLucian from "./nut-lucian";\nimport MoHinhMuBaoHo from "./mo-hinh-mu-bao-ho";', 'import KhongGianMoDau, { DieuHuongTrangChu } from "./khong-gian-mo-dau";\nimport "./trang-chu.css";');
s = s.replace('return <>','return <div className="trang-chu">');
let a = s.indexOf('    <div className="utility">'), b = s.indexOf('    <main id="noi-dung">',a);
s=s.slice(0,a)+'    <DieuHuongTrangChu />\n'+s.slice(b);
a=s.indexOf('      <section className="hero"');b=s.indexOf('      <section className="fields section"',a);
s=s.slice(0,a)+`      <KhongGianMoDau />
      <section className="gioi-thieu-moi section"><div className="container gioi-thieu-luoi"><h2>Đồng hành trong<br />công việc mỗi ngày.</h2><div><p>Tập hợp nhu cầu bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trong một yêu cầu báo giá.</p><a className="text-link" href="#ve-dan-khue">Tìm hiểu về Đan Khuê</a></div></div></section>
`+s.slice(b);
s=s.replace('      <section className="shopping-scenarios','      <NhomHangTieuBieu />\n      <BatDauBaoGia />\n      <section className="shopping-scenarios');
s=s.replace('  </>;','  </div>;').replaceAll('<span aria-hidden="true">→</span>','').replaceAll('<span aria-hidden="true">↗</span>','');
fs.writeFileSync(tep,s);
const css='C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/src/app/trang-chu.css';
let c=fs.readFileSync(css,'utf8').replace('Navigation superposée: le menu mobile reste dans le flux et se ferme avec Escape.','Điều hướng trên ảnh; menu di động đóng khi chọn mục hoặc nhấn Escape.').replace('Les images changent seulement après une action; aucun carrousel automatique.','Bộ ảnh chuyển theo lựa chọn chủ động của khách, không tự chạy.').replace('Alternance entre présentation, collections photographiques et contenus utiles.','Nhịp bố cục xen kẽ phần giới thiệu, danh mục ảnh và hướng dẫn mua sắm.');
fs.writeFileSync(css,c);
