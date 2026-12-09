import type { Metadata } from "next";
import Link from "next/link";
import { baiTuVan } from "../noi-dung-tu-van";
import DieuHuongChung from "../dieu-huong-chung";
import "./bai-viet.css";

export const metadata: Metadata = {
  title: "Bài viết | Đan Khuê",
  description: "Các bài hướng dẫn chuẩn bị nhu cầu mua sắm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm.",
};

export default function DanhSachBaiViet() {
  return <>
    <a className="skip" href="#danh-sach-bai-viet">Đến danh sách bài viết</a>
    <DieuHuongChung />
    <main className="article-page articles-index container" id="danh-sach-bai-viet">
      <nav aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Bài viết</span></nav>
      <h1>Bài viết</h1>
      <p className="article-intro">Hướng dẫn chuẩn bị thông tin để trao đổi rõ hơn khi tìm mua hàng cho doanh nghiệp. Mỗi bài đều nêu nguồn tham khảo để bạn đối chiếu.</p>
      <div className="articles-index-list">
        {baiTuVan.map((bai) => <article key={bai.slug}>
          <p className="articles-index-field">{bai.field}</p>
          <h2><Link href={`/tu-van/${bai.slug}`}>{bai.title}</Link></h2>
          <p>{bai.description}</p>
          <Link className="articles-index-link" href={`/tu-van/${bai.slug}`} aria-label={`Đọc bài: ${bai.title}`}>Đọc bài viết <span aria-hidden="true">→</span></Link>
        </article>)}
      </div>
    </main>
    <footer><div className="container">Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</div></footer>
  </>;
}
