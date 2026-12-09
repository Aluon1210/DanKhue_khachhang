import Image from "next/image";
import Link from "next/link";
import { NhomHangTieuBieu, BatDauBaoGia, TuVanMuaSam } from "../noi-dung-trang-chu";
import ChuyenDongTrangChu from "../chuyen-dong-trang-chu";
import KhongGianMoDau from "../khong-gian-mo-dau";
import DieuHuongChung from "../dieu-huong-chung";
import "../trang-chu.css";
import "./trang-mau.css";

const fields = [
  { id: "bao-ho", href: "/danh-muc/bao-ho-lao-dong", name: "Bảo hộ lao động", image: "/khong-gian-bao-ho.jpg", alt: "Khu trưng bày quần áo bảo hộ tại Đan Khuê", description: "Trang bị cho con người trong từng môi trường làm việc.", examples: ["Quần áo bảo hộ", "Giày bảo hộ", "Găng tay", "Mũ bảo hộ"], guidance: "Khi tìm hàng, hãy chuẩn bị môi trường làm việc, kích cỡ, số lượng và yêu cầu kỹ thuật cần đối chiếu." },
  { id: "thiet-bi", href: "/danh-muc/thiet-bi-vat-tu", name: "Thiết bị vật tư", image: "/khong-gian-thiet-bi.jpg", alt: "Thiết bị được trưng bày tại cửa hàng Đan Khuê", description: "Tìm thiết bị và vật tư theo nhu cầu vận hành thực tế.", examples: ["Thiết bị", "Dụng cụ", "Vật tư"], guidance: "Cung cấp tên hàng, mã, thông số hoặc hình ảnh sản phẩm đang sử dụng để trao đổi phương án phù hợp." },
  { id: "van-phong", href: "/danh-muc/van-phong-pham", name: "Văn phòng phẩm trọn gói", image: "/khong-gian-van-phong-pham.jpg", alt: "Kệ văn phòng phẩm tại cửa hàng Đan Khuê", description: "Tập hợp những vật dụng cần thiết cho công việc mỗi ngày.", examples: ["Giấy in", "Bút viết", "Bìa hồ sơ", "Đồ dùng văn phòng"], guidance: "Tổng hợp danh sách, quy cách và số lượng theo từng nhóm để dễ đối chiếu khi yêu cầu báo giá." },
];

const questions = [
  { question: "Tôi cần chuẩn bị gì khi hỏi mua hàng?", answer: "Bạn có thể chuẩn bị tên hoặc hình ảnh sản phẩm, mã hàng nếu có, quy cách, số lượng và thời điểm cần dùng. Với sản phẩm bảo hộ hoặc thiết bị, hãy kèm theo yêu cầu kỹ thuật cần đối chiếu." },
  { question: "Nếu cần nhiều nhóm hàng thì sao?", answer: "Bạn có thể tổng hợp các nhóm hàng trong cùng một danh sách để trao đổi với Đan Khuê, từ bảo hộ lao động, thiết bị vật tư đến văn phòng phẩm." },
  { question: "Có thể xem hồ sơ năng lực ở đâu?", answer: "Bạn có thể mở hồ sơ năng lực của Đan Khuê bằng nút ở cuối trang để tìm hiểu thêm về doanh nghiệp." },
  { question: "Tôi chưa biết chính xác mã hàng thì cần làm gì?", answer: "Hãy chuẩn bị hình ảnh, tên gọi hoặc mô tả công dụng của hàng cần tìm. Với thiết bị và vật tư, thông số hoặc hình ảnh sản phẩm đang sử dụng sẽ giúp việc đối chiếu rõ ràng hơn." },
  { question: "Có thể yêu cầu báo giá theo danh sách không?", answer: "Có. Chọn “Gửi danh sách qua email” tại phần yêu cầu báo giá, điền tên hàng, quy cách, đơn vị và số lượng rồi đính kèm bảng tính nếu có. Bạn cũng có thể gửi danh sách qua Zalo theo số liên hệ trong hồ sơ." },
  { question: "Giá và tình trạng sản phẩm được xác nhận thế nào?", answer: "Giá, tình trạng hàng và điều kiện giao nhận cần được xác nhận khi trao đổi về nhu cầu cụ thể. Trang chủ chưa hiển thị bảng giá hoặc tồn kho." },
];

const shoppingGuides = [
  { title: "Chuẩn bị cho công việc tại hiện trường", description: "Bắt đầu từ môi trường làm việc và những trang bị cần đối chiếu cho từng vị trí.", details: "Quần áo bảo hộ · Giày bảo hộ · Mũ bảo hộ · Găng tay", href: "/danh-muc/bao-ho-lao-dong" },
  { title: "Tìm vật tư thay thế theo mã, thông số", description: "Ghi lại mã, thông số hoặc hình ảnh hàng đang sử dụng để trao đổi về sản phẩm cần tìm.", details: "Thiết bị · Dụng cụ · Vật tư", href: "/danh-muc/thiet-bi-vat-tu" },
  { title: "Lập danh sách văn phòng phẩm định kỳ", description: "Tổng hợp nhu cầu định kỳ theo nhóm hàng, quy cách, đơn vị và số lượng để dễ đối chiếu báo giá.", details: "Giấy in · Bút viết · Bìa hồ sơ · Đồ dùng văn phòng", href: "/danh-muc/van-phong-pham" },
];

const checklist = [
  { title: "Tên hàng hoặc hình ảnh", description: "Ghi tên sản phẩm, mã hàng nếu có hoặc kèm ảnh để dễ nhận diện." },
  { title: "Quy cách và thông số", description: "Nêu kích cỡ, chất liệu hoặc thông số cần đối chiếu theo từng mặt hàng." },
  { title: "Số lượng và đơn vị", description: "Ghi số lượng dự kiến cùng đơn vị tính, ví dụ đôi, cái hoặc ram." },
  { title: "Thời điểm và nơi nhận", description: "Chuẩn bị thời điểm cần dùng và địa điểm nhận hàng để trao đổi điều kiện phù hợp." },
];

// Trang chủ dẫn vào báo giá, giới thiệu nhóm hàng và năng lực có nguồn, kèm hướng dẫn mua sắm.
export default function Home() {
  return <div className="trang-mau">
    <ChuyenDongTrangChu />
    <a className="skip" href="#noi-dung">Đến nội dung chính</a>
    <div className="trang-chu trang-banner"><DieuHuongChung /><KhongGianMoDau /></div>
    <main id="noi-dung">
      <nav className="quick-links" aria-label="Đi nhanh đến lĩnh vực"><div className="container quick-inner"><span>Khám phá theo nhu cầu</span>{fields.map(field => <Link href={field.href} key={field.id}>{field.name}<span aria-hidden="true">↗</span></Link>)}</div></nav>
      <NhomHangTieuBieu />
      <BatDauBaoGia />
      <section className="fields section" id="linh-vuc"><div className="container"><div className="section-heading"><div><h2>Hôm nay, bạn cần<br/>tìm gì?</h2></div><p>Khám phá từng danh mục, chọn nhóm hàng và tập hợp nhu cầu của bạn trong một danh sách báo giá.</p></div>
        <div className="field-list">{fields.map((field) => <article className="field-feature" id={field.id} key={field.id}><div className="field-feature-image"><Image src={field.image} alt={field.alt} fill sizes="(max-width: 800px) 100vw, 40vw" /></div><div className="field-feature-copy"><h3>{field.name}</h3><p>{field.description}</p><ul className="field-tags">{field.examples.map(item => <li key={item}>{item}</li>)}</ul><p className="field-guidance">{field.guidance}</p><Link className="text-link" href={field.href}>Xem danh mục <span aria-hidden="true">→</span></Link></div></article>)}</div>
      </div></section>
      <section className="shopping-scenarios section" id="nhu-cau-mua-sam"><div className="container"><div className="section-heading"><div><h2>Bắt đầu từ<br/>công việc của bạn.</h2></div><p>Các tình huống tham khảo giúp bạn chọn lĩnh vực và chuẩn bị yêu cầu, không đại diện cho dự án hay khách hàng đã được xác nhận.</p></div><div className="scenario-list">{shoppingGuides.map((guide) => <article className="scenario" key={guide.title}><div><h3>{guide.title}</h3><p>{guide.description}</p><span>{guide.details}</span></div><Link href={guide.href} aria-label={`Xem lĩnh vực cho nhu cầu ${guide.title}`}>Xem danh mục <span aria-hidden="true">→</span></Link></article>)}</div></div></section>
      <section className="support section" id="cach-ho-tro"><div className="container support-grid row gy-5 gx-lg-5"><div className="col-lg-6"><h2>Mua sắm rõ ràng,<br/>dễ bắt đầu.</h2><p>Cho dù bạn đã có danh sách hàng hay đang cần tìm sản phẩm phù hợp, hãy chuẩn bị nhu cầu để cùng Đan Khuê trao đổi.</p><a className="text-link" href="#cau-hoi">Xem câu hỏi thường gặp <span aria-hidden="true">→</span></a></div><div className="steps col-lg-6"><div><span>01</span><div><h3>Chia sẻ nhu cầu</h3><p>Chuẩn bị danh mục, số lượng hoặc thông tin sản phẩm bạn đang tìm.</p></div></div><div><span>02</span><div><h3>Trao đổi và báo giá</h3><p>Cùng xác nhận quy cách và phương án phù hợp với nhu cầu.</p></div></div><div><span>03</span><div><h3>Thống nhất đơn hàng</h3><p>Hoàn tất thông tin mua hàng và các điều kiện giao nhận.</p></div></div></div></div></section>
      <section className="request-guide section" id="chuan-bi-yeu-cau"><div className="container"><div className="request-heading"><div><h2>Một danh sách rõ ràng,<br/>một cuộc trao đổi thuận tiện.</h2><p>Chưa cần có đầy đủ mọi thông tin. Những mục sau sẽ giúp mô tả nhu cầu cụ thể hơn, đặc biệt khi bạn cần nhiều nhóm hàng.</p></div><a className="text-link" href="#cau-hoi">Xem thêm câu hỏi <span aria-hidden="true">→</span></a></div><div className="checklist">{checklist.map((item) => <div className="checklist-item" key={item.title}><span aria-hidden="true">✓</span><div><h3>{item.title}</h3><p>{item.description}</p></div></div>)}</div><div className="request-note"><strong>Lưu ý với hàng bảo hộ và thiết bị:</strong> Hãy đối chiếu thông số và tài liệu kỹ thuật phù hợp với công việc trước khi lựa chọn. Thông tin trên trang không thay thế tư vấn chuyên môn.</div></div></section>
      <section className="about section" id="ve-dan-khue"><div className="container about-grid row gy-5 gx-lg-5"><div className="col-lg-6"><h2>Năng lực từ<br/>hồ sơ Đan Khuê.</h2><div className="about-photo"><Image src="/khong-gian-trung-bay.jpg" alt="Không gian trưng bày tại Đan Khuê" fill sizes="(max-width: 992px) 100vw, 50vw" /></div></div><div className="col-lg-6 about-content"><p className="about-lead">Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê đồng hành cùng khách hàng trong việc tìm kiếm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm.</p><p>Thông tin dưới đây được trích từ hồ sơ doanh nghiệp đang công khai. Bạn có thể mở từng trang để đối chiếu.</p><div className="about-points"><div><strong>Thông tin doanh nghiệp</strong><span>Công ty cổ phần · MST 4001342275.<br/><a href="/ho-so-dan-khue.pdf#page=2" target="_blank" rel="noreferrer">Hồ sơ, trang 2</a></span></div><div><strong>May đo và in thêu</strong><span>Đồng phục công nhân, kỹ sư, áo phản quang; nhận in/thêu logo doanh nghiệp.<br/><a href="/ho-so-dan-khue.pdf#page=4" target="_blank" rel="noreferrer">Hồ sơ, trang 4</a></span></div><div><strong>Nhóm hàng cung ứng</strong><span>Bảo hộ lao động; nội thất văn phòng và thiết bị điện tử; văn phòng phẩm.<br/><a href="/ho-so-dan-khue.pdf#page=4" target="_blank" rel="noreferrer">Hồ sơ, trang 4</a> · <a href="/ho-so-dan-khue.pdf#page=14" target="_blank" rel="noreferrer">trang 14–15</a></span></div></div><a className="text-link" href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer">Xem hồ sơ năng lực <span aria-hidden="true">↗</span></a></div></div></section>
      <TuVanMuaSam />
      <section className="faq section" id="cau-hoi"><div className="container faq-grid"><div><h2>Thông tin trước<br/>khi bắt đầu.</h2><p>Một vài gợi ý để bạn chuẩn bị nhu cầu mua sắm.</p></div><div>{questions.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div></div></section>
      <section className="contact" id="lien-he"><div className="container contact-inner"><div><h2>Một đầu mối cho<br/>nhu cầu của bạn.</h2></div><a className="button button-light" href="#bao-gia">Gửi yêu cầu báo giá <span aria-hidden="true">↗</span></a></div></section>
    </main><footer><div className="container footer-inner"><div><strong>ĐAN KHUÊ</strong><p>Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</p></div><div><p><Link href="/danh-muc/bao-ho-lao-dong">Bảo hộ lao động</Link> · <Link href="/danh-muc/thiet-bi-vat-tu">Thiết bị vật tư</Link> · <Link href="/danh-muc/van-phong-pham">Văn phòng phẩm trọn gói</Link></p><p><a href="#cau-hoi">Câu hỏi thường gặp</a> · <a href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer">Hồ sơ năng lực</a></p></div><a href="#dau-trang">Về đầu trang ↑</a></div></footer>
  </div>;
}
