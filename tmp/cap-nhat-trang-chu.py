from pathlib import Path

goc = Path('C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend')
tep = goc / 'src/app/page.tsx'
noi_dung = tep.read_text(encoding='utf-8')
noi_dung = noi_dung.replace('import NutLucian from "./nut-lucian";\nimport MoHinhMuBaoHo from "./mo-hinh-mu-bao-ho";', 'import KhongGianMoDau, { DieuHuongTrangChu } from "./khong-gian-mo-dau";\nimport "./trang-chu.css";')
noi_dung = noi_dung.replace('return <>', 'return <div className="trang-chu">', 1)
dau = noi_dung.index('    <div className="utility">')
cuoi = noi_dung.index('    <main id="noi-dung">', dau)
noi_dung = noi_dung[:dau] + '    <DieuHuongTrangChu />\n' + noi_dung[cuoi:]
dau = noi_dung.index('      <section className="hero"')
cuoi = noi_dung.index('      <section className="fields section"', dau)
noi_dung = noi_dung[:dau] + '''      <KhongGianMoDau />
      <section className="gioi-thieu-moi section"><div className="container gioi-thieu-luoi"><h2>Đồng hành trong<br />công việc mỗi ngày.</h2><div><p>Tập hợp nhu cầu bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trong một yêu cầu báo giá.</p><a className="text-link" href="#ve-dan-khue">Tìm hiểu về Đan Khuê</a></div></div></section>
''' + noi_dung[cuoi:]
noi_dung = noi_dung.replace('      <section className="shopping-scenarios', '      <NhomHangTieuBieu />\n      <BatDauBaoGia />\n      <section className="shopping-scenarios')
noi_dung = noi_dung.replace('    </>;','    </div>;').replace('  </>;','  </div>;')
noi_dung = noi_dung.replace('<span aria-hidden="true">→</span>', '').replace('<span aria-hidden="true">↗</span>', '')
tep.write_text(noi_dung, encoding='utf-8')
