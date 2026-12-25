import type { Metadata } from "next";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import { laySanPhamChiTiet, type SanPhamChiTiet } from "@/models/san-pham-chi-tiet";
import { layTatCaSanPham } from "@/models/san-pham-trang-chu";
import BoLocDanhMuc, { type SanPhamNhom } from "@/app/bo-loc-danh-muc";
import { giaTheoQuyCach } from "@/models/bao-gia";
import { DuongDanCauTruc } from "@/app/du-lieu-cau-truc";
import "@/app/danh-muc.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return taoSieuDuLieu({
    title: "Tất cả sản phẩm | Đan Khuê",
    description: "Xem toàn bộ sản phẩm bảo hộ lao động, đồng phục, thiết bị vật tư và văn phòng phẩm của Đan Khuê.",
    duongDan: "/danh-muc",
  });
}

function sanPhamChoNhom(product: SanPhamChiTiet): SanPhamNhom {
  const variant = product.variants.find((item) => item.is_default) ?? product.variants[0];
  const unit = variant?.unit || product.unit || "đơn vị";
  const sku = variant?.sku ?? product.sku;
  const { basePrice, confirmed, tiers } = giaTheoQuyCach(product, variant);
  return {
    slug: product.slug,
    description: product.short_description?.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").trim() || null,
    pricing_mode: product.pricing_mode,
    price_vnd: product.price_vnd,
    sale_price_vnd: product.sale_price_vnd,
    card_unit: product.unit,
    cartItem: {
      id: `san-pham/${product.id}${variant ? `/bien-the/${variant.id}` : ""}`,
      name: product.name,
      href: `/san-pham/${product.slug}`,
      image: product.images[0] ? `/api/anh-san-pham/${product.images[0].id}` : "/nhom-dung-cu-van-phong.png",
      sku,
      unit,
      ...(confirmed && basePrice !== null ? { basePrice, priceTiers: tiers } : {}),
      ...(variant ? { variantName: variant.name } : {}),
    },
    imageId: product.images[0]?.id,
    sku,
    unit,
    specs: variant?.attributes.map(({ label, value }) => `${label}: ${value}`).join("\n") || product.catalog_attributes || "",
    basePrice,
    tiers,
  };
}

export default async function TrangTatCaSanPham() {
  const rows = await layTatCaSanPham();
  const products = (await Promise.all(rows.map(({ slug }) => laySanPhamChiTiet(slug))))
    .filter((product): product is SanPhamChiTiet => product !== null)
    .map(sanPhamChoNhom);
  const nhomCon = Object.fromEntries(rows.map(({ slug, nhomCon }) => [slug, nhomCon]));

  return <main className="catalog-page" id="noi-dung" tabIndex={-1}>
    <DuongDanCauTruc muc={[["Sản phẩm", "/danh-muc"]]} />
    <header className="container catalog-intro">
      <h1>Tất cả sản phẩm</h1>
      <p>Khám phá các sản phẩm bảo hộ lao động, đồng phục, thiết bị vật tư và văn phòng phẩm của Đan Khuê.</p>
    </header>
    <BoLocDanhMuc field={{ groups: [] }} products={products} nhomCon={nhomCon} />
  </main>;
}
