import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { layBaiVietDaXuatBan } from "@/models/bai-viet";
import { categoryTree } from "@/models/cay-danh-muc";
import { listPostCategories } from "@/models/danh-muc-bai-viet";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { AnhBiaBaiViet, KhungBaiViet } from "./khung-bai-viet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bài viết | Đan Khuê",
  description: "Các bài hướng dẫn chuẩn bị nhu cầu mua sắm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm.",
};

export default async function DanhSachBaiViet({
  searchParams,
}: {
  searchParams: Promise<{ "danh-muc"?: string | string[] }>;
}) {
  const slug = (await searchParams)["danh-muc"];
  const tree = slug === undefined ? [] : categoryTree(await listPostCategories());
  const category = tree.find(item => item.slug === slug);
  if (slug !== undefined && !category) notFound();

  const categoryIds = category
    ? tree.filter(item => item.id === category.id || item.ancestors.includes(category.id)).map(item => item.id)
    : undefined;
  const baiDaDang = await layBaiVietDaXuatBan(categoryIds);
  const articles = [
    ...baiDaDang.map((bai) => ({
      href: `/bai-viet/${encodeURIComponent(bai.slug)}`,
      title: bai.title,
      description: bai.excerpt,
      field: null,
      image: bai.image,
      optimize: false,
    })),
    ...(category ? [] : baiTuVan).map((bai) => ({
      ...bai,
      href: `/tu-van/${bai.slug}`,
      optimize: true,
    })),
  ];

  return <KhungBaiViet>
    <header className="bv-index-header">
      <div className="bv-wrap">
        {category && <Link href="/bai-viet">Tất cả bài viết</Link>}
        <h1>{category?.name ?? "Bài viết"}</h1>
        {category ? category.description && <p>{category.description}</p> :
          <p>Kinh nghiệm chuẩn bị nhu cầu mua sắm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm cho doanh nghiệp.</p>}
      </div>
    </header>
    <div className="bv-wrap bv-grid">
      {!articles.length && <p>Chưa có bài viết đã xuất bản trong danh mục này.</p>}
      {articles.map((bai) => <article className="bv-card" key={bai.href}>
        {bai.image && <AnhBiaBaiViet image={{ ...bai.image, alt: "" }} optimize={bai.optimize} />}
        <div className="bv-card-copy">
          {bai.field && <p className="bv-field">{bai.field}</p>}
          <h2><Link href={bai.href}>{bai.title}</Link></h2>
          {bai.description && <p className="bv-summary">{bai.description}</p>}
          <span className="bv-read" aria-hidden="true">Đọc bài viết <span>→</span></span>
        </div>
      </article>)}
    </div>
  </KhungBaiViet>;
}
