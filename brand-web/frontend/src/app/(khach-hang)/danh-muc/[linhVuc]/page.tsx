import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { listCategories } from "@/models/danh-muc-san-pham";
import { linhVuc } from "@/app/du-lieu-danh-muc";
import BoLocDanhMuc from "@/app/bo-loc-danh-muc";
import "@/app/danh-muc.css";

export const dynamic = "force-dynamic";

// Giữ liên kết và nội dung hồ sơ cũ khi quản trị viên thay đổi slug của lĩnh vực.
async function loadCategory(slug:string) {
  const categories = await listCategories();
  const sector = slug === "van-phong-pham" ? "van-phong-pham-tron-goi" : slug;
  const category = categories.find(c=>c.slug===slug) ?? categories.find(c=>c.sector_slug===sector);
  const fieldSlug = category?.sector_slug ?? slug;
  const field = linhVuc.find(f=>f.slug===(fieldSlug==="van-phong-pham-tron-goi"?"van-phong-pham":fieldSlug));
  return {categories,category,field};
}

// Đặt tiêu đề và mô tả theo lĩnh vực để phân biệt khi tìm kiếm hoặc chia sẻ.
export async function generateMetadata({ params }: { params: Promise<{ linhVuc: string }> }): Promise<Metadata> {
  const slug = (await params).linhVuc;
  const {category,field} = await loadCategory(slug);
  const name = category?.name ?? field?.name;
  return { title: name ? `${name} | Đan Khuê` : "Không tìm thấy danh mục | Đan Khuê", description: category?.description ?? field?.description };
}

// Kết hợp giới thiệu, nhóm hàng có tìm/lọc và hướng dẫn chuẩn bị báo giá cho từng lĩnh vực.
export default async function TrangDanhMuc({ params }: { params: Promise<{ linhVuc: string }> }) {
  const slug = (await params).linhVuc;
  const {categories,category,field} = await loadCategory(slug);
  if (!field && !category) notFound();
  if (category && category.slug!==slug) redirect("/danh-muc/"+category.slug);
  if (!field) notFound();
  return <main className="catalog-page" id="noi-dung" tabIndex={-1}>
    <BoLocDanhMuc field={field}/>
  </main>;
}
