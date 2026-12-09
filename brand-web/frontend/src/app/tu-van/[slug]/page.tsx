import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DieuHuongChung from "../../dieu-huong-chung";
import { baiTuVan } from "../../noi-dung-tu-van";

// Tạo sẵn đường dẫn cho ba bài tư vấn đã có nội dung và nguồn tham khảo.
export function generateStaticParams() {
  return baiTuVan.map((bai) => ({ slug: bai.slug }));
}

// Cung cấp tiêu đề và mô tả riêng để nhận diện từng bài khi tìm kiếm hoặc chia sẻ.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const bai = baiTuVan.find((item) => item.slug === slug);
  return bai ? { title: `${bai.title} | Đan Khuê`, description: bai.description } : { title: "Không tìm thấy bài viết | Đan Khuê" };
}

// Hiển thị hướng dẫn theo mã bài; mỗi bài giữ nguồn, phạm vi và lối gửi yêu cầu báo giá.
export default async function BaiTuVan({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bai = baiTuVan.find((item) => item.slug === slug);
  if (!bai) notFound();
  return <>
    <a className="skip" href="#bai-viet">Đến nội dung bài viết</a>
    <DieuHuongChung />
    <main id="bai-viet" className="article-page container">
      <nav aria-label="Đường dẫn bài viết"><Link href="/">Trang chủ</Link><span aria-hidden="true"> / </span><Link href="/bai-viet">Bài viết</Link></nav>
      <article>
        <h1>{bai.title}</h1>
        <p className="article-intro">{bai.description}</p>
        <p className="article-meta">{bai.field} · Biên soạn: Đan Khuê · Đối chiếu nguồn: <time dateTime="2026-11-30">30/11/2026</time></p>
        {bai.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((text) => <p key={text}>{text}</p>)}</section>)}
        <aside className="article-sources" aria-label="Nguồn tham khảo"><h2>Nguồn tham khảo</h2><p><a href={bai.source.url} target="_blank" rel="noreferrer">{bai.source.name}</a></p><p>{bai.source.note}</p>{bai.extraSource && <p><a href={bai.extraSource.url} target="_blank" rel="noreferrer">{bai.extraSource.name}</a></p>}<p>{bai.note}</p></aside>
      </article>
      <div className="article-next"><Link className="button button-orange" href="/yeu-cau-bao-gia">Trao đổi nhu cầu mua sắm</Link><Link className="text-link" href="/bai-viet">Xem các bài viết khác</Link></div>
    </main>
    <footer><div className="container">Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</div></footer>
  </>;
}
