import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import TrinhBayChiTiet from "../../bai-viet/trinh-bay-chi-tiet";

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
  const sections = bai.sections.map((section, index) => ({ ...section, id: `muc-${index + 1}` }));
  const mucLuc = [...sections, { id: "nguon-tham-khao", title: "Nguồn tham khảo" }];

  return <TrinhBayChiTiet
    title={bai.title}
    intro={bai.description}
    field={bai.field}
    cover={bai.image}
    optimizeCover
    meta={<>
      <span>Đan Khuê biên soạn</span>
      <span>Đối chiếu nguồn ngày <time dateTime="2026-11-30">30/11/2026</time></span>
    </>}
    mucLuc={mucLuc}
    slugTuVan={bai.slug}
  >
    <div className="bv-prose">
      {sections.map((section) => <section key={section.id} id={section.id}>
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
  </TrinhBayChiTiet>;
}
