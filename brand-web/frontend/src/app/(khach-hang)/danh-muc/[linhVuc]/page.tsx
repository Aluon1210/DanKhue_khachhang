import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { listCategories } from "@/models/danh-muc-san-pham";
import { duongDanLinhVuc, linhVuc } from "@/app/du-lieu-danh-muc";
import { DuongDanCauTruc } from "@/app/du-lieu-cau-truc";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import BoLocDanhMuc, { type SanPhamNhom } from "@/app/bo-loc-danh-muc";
import { categoryTree } from "@/models/cay-danh-muc";
import { laySanPhamTheoDanhMuc } from "@/models/san-pham-trang-chu";
import { laySanPhamChiTiet, type SanPhamChiTiet } from "@/models/san-pham-chi-tiet";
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

// Dùng quy cách mặc định và cùng mã giỏ hàng với trang chi tiết để không tạo dòng trùng.
function sanPhamChoNhom(product: SanPhamChiTiet): SanPhamNhom {
  const variant = product.variants.find((item) => item.is_default) ?? product.variants[0];
  const pricingMode = variant?.pricing_mode ?? product.pricing_mode;
  const unit = variant?.unit || product.unit || "đơn vị";
  const sku = variant?.sku ?? product.sku;
  const fixedPrice = pricingMode === "fixed" ? variant?.price_vnd ?? product.sale_price_vnd ?? product.price_vnd : null;
  return {
    slug: product.slug,
    description: product.short_description?.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").trim() || null,
    cartItem: {
      id: `san-pham/${product.id}${variant ? `/bien-the/${variant.id}` : ""}`,
      name: product.name,
      href: `/san-pham/${product.slug}`,
      image: product.images[0] ? `/api/anh-san-pham/${product.images[0].id}` : "/nhom-dung-cu-van-phong.png",
      sku,
      unit,
      ...(fixedPrice !== null ? { unitPrice: fixedPrice } : {}),
      ...(variant ? { variantName: variant.name } : {}),
    },
    imageId: product.images[0]?.id,
    sku,
    unit,
    specs: variant?.attributes.map(({ label, value }) => `${label}: ${value}`).join("\n") || product.catalog_attributes || "",
    quoteBase: pricingMode === "quote" && product.pricing_mode === "quote" ? product.quote_base_price_vnd : null,
    fixedPrice,
    tiers: product.quote_tiers,
    canAddToCart: pricingMode === "quote" || fixedPrice !== null,
  };
}

// Đặt tiêu đề và mô tả theo lĩnh vực để phân biệt khi tìm kiếm hoặc chia sẻ.
export async function generateMetadata({ params }: { params: Promise<{ linhVuc: string }> }): Promise<Metadata> {
  const slug = (await params).linhVuc;
  const {categories,field} = await loadCategory(slug);
  if (!field) return { title: "Không tìm thấy danh mục | Đan Khuê" };
  return taoSieuDuLieu({ title: field.seoTitle, description: field.seoDescription, duongDan: duongDanLinhVuc(field, categories), anh: field.image });
}

// Kết hợp giới thiệu, nhóm hàng có tìm/lọc và hướng dẫn chuẩn bị báo giá cho từng lĩnh vực.
export default async function TrangDanhMuc({ params }: { params: Promise<{ linhVuc: string }> }) {
  const slug = (await params).linhVuc;
  const {categories,category,field} = await loadCategory(slug);
  if (!field && !category) notFound();
  if (category && category.slug!==slug) redirect("/danh-muc/"+category.slug);
  if (!field) {
    // Nhóm con chưa có trang riêng nên chuyển tạm về danh mục gốc; tập đã xem tránh lặp khi dữ liệu cha con bị vòng.
    const seen = new Set<number>();
    let root = category;
    while (root?.parent_id && !seen.has(root.id)) {
      seen.add(root.id);
      const parentId: number = root.parent_id;
      root = categories.find((item) => item.id === parentId);
    }
    if (!root?.sector_slug) notFound();
    redirect("/danh-muc/" + encodeURIComponent(root.slug));
  }
  // Nhóm hàng soạn sẵn đứng trước; sau đó là mọi sản phẩm được gán vào danh mục hoặc nhóm con trong trang quản trị.
  const categoryIds = category
    ? categoryTree(categories).filter((item) => item.id === category.id || item.ancestors.includes(category.id)).map((item) => item.id)
    : [];
  const groupSlugs = new Set(field.groups.map((group) => group.productSlug));
  const assigned = category
    ? (await laySanPhamTheoDanhMuc(category.id, categoryIds)).filter((item) => !groupSlugs.has(item.slug))
    : [];
  const products = (await Promise.all([...groupSlugs, ...assigned.map((item) => item.slug)].map(laySanPhamChiTiet)))
    .filter((product) => product !== null).map(sanPhamChoNhom);
  const nhomCon = Object.fromEntries(assigned.map((item) => [item.slug, item.nhomCon ?? "Sản phẩm khác"]));
  return <main className="catalog-page" id="noi-dung" tabIndex={-1}>
    <DuongDanCauTruc muc={[[field.name, duongDanLinhVuc(field, categories)]]} />
    <header className="container catalog-intro">
      <h1>{field.name}</h1>
      <p>{field.description}</p>
    </header>
    <BoLocDanhMuc key={field.slug} field={field} products={products} nhomCon={nhomCon}/>
  </main>;
}
