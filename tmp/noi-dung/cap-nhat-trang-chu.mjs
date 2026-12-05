import fs from "node:fs";
const file = "C:/xampp/htdocs/DanKhue_khachhang/brand-web/frontend/src/app/page.tsx";
let text = fs.readFileSync(file,"utf8");
// Chỉ thay các đoạn mục tiêu, giữ nguyên mọi chỉnh sửa sẵn có của trang.
function replace(before, after) { if(!text.includes(before)) throw new Error(`Không tìm thấy đoạn: ${before.slice(0,80)}`); text=text.replace(before,after); }
replace('import NutLucian from "./nut-lucian";', 'import NutLucian from "./nut-lucian";\nimport { NhomHangTieuBieu, BatDauBaoGia, TuVanMuaSam } from "./noi-dung-trang-chu";');
replace('// Trang chủ giới thiệu ba lĩnh vực và hướng khách xem hồ sơ doanh nghiệp.', '// Trang chủ dẫn vào báo giá, giới thiệu nhóm hàng và năng lực có nguồn, kèm hướng dẫn mua sắm.');
replace('Từ bảo hộ lao động, thiết bị vật tư đến văn phòng phẩm, Đan Khuê giúp bạn tập hợp nhu cầu mua sắm cho công việc mỗi ngày.', 'Tập hợp nhu cầu bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trong một yêu cầu báo giá.');
replace('<p className="hero-label">ĐAN KHUÊ / ĐỒNG HÀNH CÙNG DOANH NGHIỆP</p>', '');
replace('<a className="text-link light" href="#ve-dan-khue">Tìm hiểu về Đan Khuê', '<a className="text-link light" href="#danh-muc">Khám phá danh mục');
replace('<a href="#cach-ho-tro">Cách hỗ trợ</a>', '<a href="#bao-gia">Yêu cầu báo giá</a>');
replace('<a href="#cau-hoi">Câu hỏi thường gặp</a></nav>', '<a href="#tu-van">Tư vấn mua sắm</a></nav>');
replace('      <section className="fields section"', '      <NhomHangTieuBieu />\n      <BatDauBaoGia />\n      <section className="fields section"');
replace('Những gợi ý dưới đây giúp bạn chọn lĩnh vực cần tìm và chuẩn bị thông tin trước khi trao đổi.', 'Các tình huống tham khảo giúp bạn chọn lĩnh vực và chuẩn bị yêu cầu, không đại diện cho dự án hay khách hàng đã được xác nhận.');
replace('Tìm vật tư cho vận hành', 'Tìm vật tư thay thế theo mã, thông số');
replace('Bổ sung đồ dùng văn phòng', 'Lập danh sách văn phòng phẩm định kỳ');
replace('Lập danh sách theo nhóm hàng và số lượng để việc kiểm tra quy cách được thuận tiện.', 'Tổng hợp nhu cầu định kỳ theo nhóm hàng, quy cách, đơn vị và số lượng để dễ đối chiếu báo giá.');
replace('<a className="text-link" href="#cach-ho-tro">Cách trao đổi nhu cầu', '<a className="text-link" href="#bao-gia">Gửi nhu cầu về nhóm hàng');
replace('<h2>Hiểu công việc.<br/>Hiểu nhu cầu.</h2>', '<h2>Năng lực từ<br/>hồ sơ Đan Khuê.</h2>');
replace('<p>Chúng tôi xây dựng một điểm kết nối để việc tổng hợp nhu cầu và trao đổi mua sắm trở nên thuận tiện hơn.</p>', '<p>Thông tin dưới đây được trích từ hồ sơ doanh nghiệp đang công khai. Bạn có thể mở từng trang để đối chiếu.</p>');
replace('<div className="about-points"><div><strong>Một danh sách</strong><span>Tập hợp nhu cầu từ nhiều nhóm hàng.</span></div><div><strong>Thông tin rõ ràng</strong><span>Trao đổi quy cách, số lượng và yêu cầu trước khi chốt.</span></div><div><strong>Hồ sơ doanh nghiệp</strong><span>Tìm hiểu thêm về Đan Khuê qua tài liệu giới thiệu.</span></div></div>', '<div className="about-points"><div><strong>Thông tin doanh nghiệp</strong><span>Công ty cổ phần · MST 4001342275.<br/><a href="/ho-so-dan-khue.pdf#page=2" target="_blank" rel="noreferrer">Hồ sơ, trang 2</a></span></div><div><strong>May đo và in thêu</strong><span>Đồng phục công nhân, kỹ sư, áo phản quang; nhận in/thêu logo doanh nghiệp.<br/><a href="/ho-so-dan-khue.pdf#page=4" target="_blank" rel="noreferrer">Hồ sơ, trang 4</a></span></div><div><strong>Nhóm hàng cung ứng</strong><span>Bảo hộ lao động; nội thất văn phòng và thiết bị điện tử; văn phòng phẩm.<br/><a href="/ho-so-dan-khue.pdf#page=4" target="_blank" rel="noreferrer">Hồ sơ, trang 4</a> · <a href="/ho-so-dan-khue.pdf#page=14" target="_blank" rel="noreferrer">trang 14–15</a></span></div></div>');
replace('      <section className="faq section"', '      <TuVanMuaSam />\n      <section className="faq section"');
replace('Bạn có thể chuẩn bị một danh sách gồm tên hàng, quy cách, đơn vị tính và số lượng. Nếu có yêu cầu kỹ thuật hoặc thời điểm cần hàng, hãy ghi kèm để trao đổi.', 'Có. Chọn “Gửi danh sách qua email” tại phần yêu cầu báo giá, điền tên hàng, quy cách, đơn vị và số lượng rồi đính kèm bảng tính nếu có. Bạn cũng có thể gửi danh sách qua Zalo theo số liên hệ trong hồ sơ.');
replace('<p>TÌM HIỂU THÊM VỀ ĐAN KHUÊ</p>', '');
replace('<a className="button button-light" href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer">Xem hồ sơ năng lực', '<a className="button button-light" href="#bao-gia">Gửi yêu cầu báo giá');
fs.writeFileSync(file,text,"utf8");
