import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DauTrangDanhMuc, ChanTrangDanhMuc } from "../../khung-danh-muc";
import BinhLuanSanPham from "../../binh-luan-san-pham";
import { laySanPhamChiTiet } from "@/models/san-pham-chi-tiet";
import ChiTietSanPham from "./product-detail";
import "../../danh-muc.css";
import "./chi-tiet-san-pham.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await laySanPhamChiTiet((await params).slug);
  return product
    ? { title: `${product.name} | Đan Khuê`, description: product.short_description || `Thông tin và yêu cầu báo giá cho ${product.name}.` }
    : { title: "Không tìm thấy sản phẩm | Đan Khuê" };
}

export default async function TrangChiTietSanPham({ params }: { params: Promise<{ slug: string }> }) {
  const product = await laySanPhamChiTiet((await params).slug);
  if (!product) notFound();

  return <div className="catalog-page product-detail-surface">
    <a className="skip" href="#noi-dung-san-pham">Đến nội dung chính</a>
    <DauTrangDanhMuc showMobileShoppingLinks/>
    <main id="noi-dung-san-pham" className="container product-detail-page">
      <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/bao-gia-san-pham">Sản phẩm</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <ChiTietSanPham key={product.id} product={product}>
        <BinhLuanSanPham key={product.id} productKey={`san-pham/${product.id}`}/>
      </ChiTietSanPham>
    </main>
    <ChanTrangDanhMuc/>
  </div>;
}
