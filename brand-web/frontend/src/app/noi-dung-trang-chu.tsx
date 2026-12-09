import Image from "next/image";
import Link from "next/link";
import { baiTuVan } from "./noi-dung-tu-van";

// Nhóm hàng trích từ hồ sơ, không dùng SKU, giá hoặc tồn kho từ dữ liệu minh họa.
const nhomHang = [
  { name: "Mũ bảo hộ", image: "/nhom-mu-bao-ho.png", alt: "Mũ bảo hộ trong hồ sơ Đan Khuê", href: "/danh-muc/bao-ho-lao-dong#dau-mat", description: "Đối chiếu loại mũ, màu sắc và yêu cầu sử dụng.", page: 8 },
  { name: "Áo phản quang", image: "/nhom-ao-phan-quang.png", alt: "Áo phản quang trong hồ sơ Đan Khuê", href: "/danh-muc/bao-ho-lao-dong#trang-phuc", description: "Trao đổi kiểu áo, kích cỡ và số lượng cần mua.", page: 8 },
  { name: "Giày bảo hộ", image: "/nhom-giay-bao-ho.png", alt: "Giày bảo hộ trong hồ sơ Đan Khuê", href: "/danh-muc/bao-ho-lao-dong#giay-ung", description: "Chuẩn bị cỡ giày và yêu cầu bảo vệ cần đối chiếu.", page: 8 },
  { name: "Thiết bị PCCC", image: "/khong-gian-thiet-bi.jpg", alt: "Bình chữa cháy tại khu trưng bày Đan Khuê", href: "/danh-muc/thiet-bi-vat-tu#pccc", description: "Gửi loại thiết bị, mã và thông số cần đối chiếu.", page: 4 },
  { name: "Giấy văn phòng", image: "/nhom-giay-van-phong.png", alt: "Các kiện giấy trong hồ sơ Đan Khuê", href: "/danh-muc/van-phong-pham#giay", description: "Ghi khổ giấy, định lượng và cách đóng gói cần tìm.", page: 15 },
  { name: "Bìa và đồ dùng lưu trữ", image: "/nhom-bia-ho-so.png", alt: "Bìa hồ sơ và đồ dùng lưu trữ tại Đan Khuê", href: "/danh-muc/van-phong-pham#bia", description: "Chọn theo khổ hồ sơ, kiểu bìa và số lượng.", page: 15 },
];

// Mở thư nháp có mẫu thông tin; khách kiểm tra và tự gửi trong ứng dụng email.
const thuBaoGia = (subject: string, body: string) => `mailto:baoholaodongdankhue@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const mauDanhSach = thuBaoGia("Yêu cầu báo giá theo danh sách", "Kính gửi Đan Khuê,\nTôi cần báo giá các mặt hàng sau:\nTên hàng / mã nếu có | Quy cách | Đơn vị | Số lượng\n\nThời điểm cần:\nNơi nhận:\nTên người liên hệ / đơn vị:\nThông tin liên hệ phản hồi:\n\nTôi sẽ đính kèm danh sách nếu có.");
const mauMoTa = thuBaoGia("Nhờ đối chiếu sản phẩm cần tìm", "Kính gửi Đan Khuê,\nTôi chưa rõ mã hàng và cần trao đổi về:\nTên gọi / công dụng:\nMô tả / thông số đang có:\nSố lượng dự kiến:\nThời điểm cần / nơi nhận:\nTên người liên hệ / đơn vị:\nThông tin liên hệ phản hồi:\n\nTôi sẽ đính kèm ảnh nhãn, sản phẩm hoặc tài liệu để đối chiếu.");

// Giới thiệu sáu nhóm hàng có nguồn và dẫn thẳng đến lĩnh vực tương ứng.
export function NhomHangTieuBieu() {
  return <section className="featured-groups section" id="danh-muc"><div className="container">
    <div className="section-heading"><h2>Nhóm hàng<br/>tiêu biểu.</h2><p>Từ danh mục trong hồ sơ Đan Khuê. Chọn nhóm phù hợp để tìm hiểu và trao đổi quy cách cụ thể.</p></div>
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">{nhomHang.map((nhom) => <div className="col" key={nhom.name}><article className="card h-100 featured-item">
      <Link href={nhom.href} className="featured-image" aria-label={`Khám phá danh mục ${nhom.name}`}><Image src={nhom.image} alt={nhom.alt} fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 30vw" /></Link>
      <div className="card-body featured-copy d-flex flex-column"><h3 className="card-title"><Link href={nhom.href}>{nhom.name}</Link></h3><p className="card-text">{nhom.description}</p><div className="featured-links mt-auto"><a href="#bao-gia" className="btn btn-outline-primary">Liên hệ nhận giá</a><a className="source-link" href={`/ho-so-dan-khue.pdf#page=${nhom.page}`} target="_blank" rel="noreferrer" aria-label={`Nguồn nhóm ${nhom.name}, hồ sơ trang ${nhom.page}`}>Hồ sơ tr. {nhom.page}</a></div></div>
    </article></div>)}</div>
    <p className="catalog-note">Các mục trên là nhóm hàng, không phải từng mã sản phẩm. Quy cách, đơn vị tính và tình trạng hàng được xác nhận khi báo giá.</p>
  </div></section>;
}

// Tách hai điểm bắt đầu, cung cấp email/Zalo từ trang 2 và 16 của hồ sơ đã được phép công khai.
export function BatDauBaoGia() {
  return <section className="quote-start section" id="bao-gia"><div className="container">
    <div className="section-heading"><h2>Hai cách bắt đầu.<br/>Một nơi tiếp nhận.</h2><p>Tập hợp các nhóm hàng trong cùng một yêu cầu. Chọn cách phù hợp với thông tin bạn đang có.</p></div>
    <div className="quote-list-callout"><div><h3>Tập hợp nhiều nhóm hàng vào một danh sách</h3><p>Chọn nhóm hàng trong danh mục, bổ sung quy cách và số lượng, sau đó chuẩn bị yêu cầu báo giá.</p></div><Link className="button button-orange" href="/yeu-cau-bao-gia">Mở danh sách báo giá</Link></div>
    <div className="quote-options">
      <article><h3>Đã có mã hoặc danh sách hàng</h3><p>Gửi tên hàng, mã nếu có, quy cách, đơn vị và số lượng. Kèm thời điểm cần và nơi nhận để trao đổi báo giá.</p><p className="quote-example">Tên hàng / mã · Quy cách · Đơn vị · Số lượng</p><a className="button button-orange" href={mauDanhSach}>Gửi danh sách qua email</a><p className="quote-hint">Có thể đính kèm bảng tính trong email.</p></article>
      <article><h3>Chưa biết mã hàng</h3><p>Gửi mô tả, ảnh sản phẩm hoặc nhãn máy và thông số đang có. Ghi rõ công dụng, số lượng dự kiến và phần cần đối chiếu.</p><p className="quote-example">Mô tả · Ảnh hoặc tài liệu · Số lượng dự kiến</p><a className="button button-outline" href={mauMoTa}>Gửi mô tả qua email</a><p className="quote-hint">Đính kèm ảnh hoặc tài liệu trong email trước khi gửi.</p></article>
    </div>
    <div className="quote-contact"><div><p>Cần gửi ảnh hoặc trao đổi trực tiếp?</p><a className="text-link" href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Trao đổi qua Zalo</a><a className="text-link" href="tel:0989062212">Gọi 0989 062 212</a></div><div><p>Nút email mở thư nháp; bạn kiểm tra và bấm gửi trong ứng dụng email.</p><p>Nếu thiết bị chưa có ứng dụng email, gửi danh sách đến <a href="mailto:baoholaodongdankhue@gmail.com">baoholaodongdankhue@gmail.com</a> hoặc dùng Zalo.</p><p>Thông tin liên hệ và nhu cầu bạn gửi được dùng để trao đổi, xử lý yêu cầu báo giá.</p></div></div>
  </div></section>;
}

// Đưa ba chủ đề tư vấn lên trang chủ, mỗi chủ đề có trang đọc và nguồn riêng.
export function TuVanMuaSam() {
  const anhTuVan: Record<string, string> = {
    "chuan-bi-thong-tin-thiet-bi-vat-tu": "/khong-gian-thiet-bi.jpg",
    "lap-danh-sach-van-phong-pham": "/khong-gian-van-phong-pham.jpg",
    "doi-chieu-thong-so-bao-ho": "/khong-gian-bao-ho.jpg",
  };
  return <section className="advice section" id="tu-van"><div className="container"><div className="section-heading"><h2>Chuẩn bị tốt hơn.<br/>Trao đổi rõ hơn.</h2><p>Ba hướng dẫn ngắn giúp bạn mô tả nhu cầu. Mỗi bài có nguồn tham khảo để đối chiếu.</p></div><div className="advice-list">{baiTuVan.map((bai) => <article key={bai.slug}><Link className="advice-image" href={`/tu-van/${bai.slug}`} tabIndex={-1} aria-hidden="true"><Image src={anhTuVan[bai.slug]} alt="" fill sizes="(max-width: 700px) 100vw, 240px" /></Link><span className="advice-field">{bai.field}</span><div><h3><Link href={`/tu-van/${bai.slug}`}>{bai.title}</Link></h3><p>{bai.description}</p><Link className="text-link" href={`/tu-van/${bai.slug}`} aria-label={`Đọc bài: ${bai.title}`}>Đọc hướng dẫn</Link></div></article>)}</div></div></section>;
}
