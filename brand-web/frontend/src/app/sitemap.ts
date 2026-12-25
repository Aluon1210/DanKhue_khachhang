import type { MetadataRoute } from "next";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { diaChiGoc } from "@/lib/dia-chi-goc";
import { dangCongKhai } from "@/models/bai-viet";
import { listCategories } from "@/models/danh-muc-san-pham";
import { duongDanLinhVuc, linhVuc } from "./du-lieu-danh-muc";
import { baiTuVan } from "./noi-dung-tu-van";

type Dong = RowDataPacket & { slug: string; updated_at: Date };

// Sơ đồ trang cho công cụ tìm kiếm: danh mục, bài viết và sản phẩm đang công khai.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const goc = await diaChiGoc();
  const [[posts], [products], categories] = await Promise.all([
    db.query<Dong[]>(`SELECT slug, updated_at FROM posts WHERE ${dangCongKhai} AND noindex = 0 ORDER BY published_at DESC`),
    db.query<Dong[]>("SELECT slug, updated_at FROM products WHERE status = 'published' ORDER BY id"),
    listCategories(),
  ]);
  return [
    { url: `${goc}/` },
    { url: `${goc}/danh-muc` },
    ...linhVuc.map((field) => ({ url: goc + duongDanLinhVuc(field, categories) })),
    { url: `${goc}/bai-viet` },
    ...posts.map((row) => ({ url: `${goc}/bai-viet/${encodeURIComponent(row.slug)}`, lastModified: row.updated_at })),
    ...baiTuVan.map((bai) => ({ url: `${goc}/tu-van/${bai.slug}` })),
    ...products.map((row) => ({ url: `${goc}/san-pham/${encodeURIComponent(row.slug)}`, lastModified: row.updated_at })),
  ];
}
