import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BinhLuanSanPham from "@/app/binh-luan-san-pham";
import { laySanPhamChiTiet, laySanPhamCungDanhMuc } from "@/models/san-pham-chi-tiet";
import { DuongDanCauTruc } from "@/app/du-lieu-cau-truc";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import ChiTietSanPham from "./product-detail";
import SanPhamCungDanhMuc from "./san-pham-cung-danh-muc";
import "@/app/danh-muc.css";
import "./chi-tiet-san-pham.css";
import "./kieu-chu-san-pham.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await laySanPhamChiTiet((await params).slug);
  if (!product) return { title: "Không tìm thấy sản phẩm | Đan Khuê" };
  return taoSieuDuLieu({
    title: `${product.name} | Đan Khuê`,
    description: product.short_description || `Thông tin và yêu cầu báo giá cho ${product.name}.`,
    duongDan: `/san-pham/${encodeURIComponent(product.slug)}`,
    anh: product.images[0] && `/api/anh-san-pham/${product.images[0].id}`,
  });
}

export default async function TrangChiTietSanPham({ params }: { params: Promise<{ slug: string }> }) {
  const product = await laySanPhamChiTiet((await params).slug);
  if (!product) notFound();
  const relatedProducts = await laySanPhamCungDanhMuc(product.id);

  return <div className="catalog-page product-detail-surface">
    <main id="noi-dung" tabIndex={-1} className="container product-detail-page">
      <DuongDanCauTruc muc={[[product.name, `/san-pham/${encodeURIComponent(product.slug)}`]]} />
      <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
          <Link href="/#danh-muc">Sản phẩm</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <ChiTietSanPham key={product.id} product={product}>
        <BinhLuanSanPham key={product.id} productKey={`san-pham/${product.id}`}/>
      </ChiTietSanPham>
      {relatedProducts.length > 0 && <section className="product-related" aria-labelledby="product-related-title">
        <h2 id="product-related-title">Sản phẩm cùng danh mục</h2>
        <SanPhamCungDanhMuc products={relatedProducts} />
      </section>}
    </main>
  </div>;
}
