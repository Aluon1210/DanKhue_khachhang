import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { AnhBiaBaiViet, KhungBaiViet, LienKetBaiViet } from "../../bai-viet/khung-bai-viet";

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
  return <KhungBaiViet detail>
    <article className="bv-wrap bv-detail">
      <header className="bv-detail-header">
        <p className="bv-field">{bai.field}</p>
        <h1>{bai.title}</h1>
        <p className="bv-intro">{bai.description}</p>
        <p className="bv-meta">Biên soạn: Đan Khuê · Đối chiếu nguồn: <time dateTime="2026-11-30">30/11/2026</time></p>
      </header>
      <AnhBiaBaiViet image={bai.image} detail optimize />
      <div className="bv-detail-grid">
        <nav className="bv-toc" aria-label="Mục lục">
          <p>Mục lục</p>
          <ul>
            {bai.sections.map((section, index) => <li key={section.title}>
              <a href={`#muc-${index + 1}`}>{section.title}</a>
            </li>)}
            <li><a href="#nguon-tham-khao">Nguồn tham khảo</a></li>
          </ul>
        </nav>
        <div className="bv-reading">
          <div className="bv-prose">
            {bai.sections.map((section, index) => <section key={section.title} id={`muc-${index + 1}`}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((text) => <p key={text}>{text}</p>)}
            </section>)}
            <aside className="bv-sources" id="nguon-tham-khao" aria-labelledby="tieu-de-nguon">
              <h2 id="tieu-de-nguon">Nguồn tham khảo</h2>
              <p><a href={bai.source.url} target="_blank" rel="noreferrer">{bai.source.name}</a></p>
              <p>{bai.source.note}</p>
              {bai.extraSource && <p><a href={bai.extraSource.url} target="_blank" rel="noreferrer">{bai.extraSource.name}</a></p>}
              <p>{bai.note}</p>
            </aside>
          </div>
          <LienKetBaiViet />
        </div>
      </div>
    </article>
  </KhungBaiViet>;
}
