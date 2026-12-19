import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DuongDanCauTruc } from "@/app/du-lieu-cau-truc";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { layLuotXemNhieuBaiViet } from "@/models/bai-viet";
import LuotXemBaiViet from "@/app/luot-xem-bai-viet";
import { layGoiYBaiViet } from "../../bai-viet/goi-y-bai-viet";
import TrinhBayChiTiet from "../../bai-viet/trinh-bay-chi-tiet";

export const dynamic = "force-dynamic";

// Tạo sẵn đường dẫn cho các bài tư vấn đã có nội dung và nguồn tham khảo.
export function generateStaticParams() {
  return baiTuVan.map((bai) => ({ slug: bai.slug }));
}

// Cung cấp tiêu đề và mô tả riêng để nhận diện từng bài khi tìm kiếm hoặc chia sẻ.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const bai = baiTuVan.find((item) => item.slug === slug);
  if (!bai) return { title: "Không tìm thấy bài viết | Đan Khuê" };
  return taoSieuDuLieu({ title: `${bai.title.replace(/\.$/, "")} | Đan Khuê`, description: bai.description, duongDan: `/tu-van/${bai.slug}`, anh: bai.image.src });
}

// Hiển thị hướng dẫn theo mã bài; mỗi bài giữ nguồn, phạm vi và lối gửi yêu cầu báo giá.
export default async function BaiTuVan({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bai = baiTuVan.find((item) => item.slug === slug);
  if (!bai) notFound();
  const luotXem = await layLuotXemNhieuBaiViet("guide", [bai.slug]);
  const sections = bai.sections.map((section, index) => ({ ...section, id: `muc-${index + 1}` }));
  const mucLuc = [...sections, { id: "nguon-tham-khao", title: "Nguồn tham khảo" }];

  return <>
  <DuongDanCauTruc muc={[["Bài viết", "/bai-viet"], [bai.title, `/tu-van/${bai.slug}`]]} />
  <TrinhBayChiTiet
    title={bai.title}
    intro={bai.description}
    cover={bai.image}
    optimizeCover
    meta={<>
      <span>{bai.field}</span>
      <span>Đan Khuê biên soạn</span>
      <span>Đối chiếu nguồn ngày <time dateTime="2026-11-30">30/11/2026</time></span>
      <LuotXemBaiViet type="guide" slug={bai.slug} initialCount={luotXem[bai.slug] ?? 0} />
    </>}
    mucLuc={mucLuc}
    goiY={await layGoiYBaiViet("guide", bai.slug)}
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
  </TrinhBayChiTiet>
  </>;
}
