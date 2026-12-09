import type { Metadata } from "next";
import Link from "next/link";
import { DauTrangDanhMuc, ChanTrangDanhMuc } from "../khung-danh-muc";
import { laySanPhamBaoGia } from "@/models/san-pham-bao-gia";
import QuoteProductCatalog from "./quote-product-catalog";
import "../danh-muc.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Báo giá theo số lượng | Đan Khuê",
  description: "Chọn sản phẩm, nhập số lượng và xem báo giá tham khảo theo bậc số lượng đã được Đan Khuê cấu hình.",
};

export default async function TrangBaoGiaSanPham() {
  const products = await laySanPhamBaoGia();
  return <div className="catalog-page">
    <a className="skip" href="#noi-dung-bao-gia">Đến nội dung chính</a>
    <DauTrangDanhMuc/>
    <main id="noi-dung-bao-gia" className="container quote-product-page">
      <nav className="catalog-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Báo giá theo số lượng</span></nav>
      <header className="quote-product-heading"><h1>Lập bảng báo giá theo số lượng</h1><p>Chọn sản phẩm và nhập số lượng để xem đơn giá cụ thể theo bậc giảm, sau đó thêm vào bảng báo giá. Giá chưa bao gồm điều kiện thuế, vận chuyển hoặc giao nhận chưa được xác nhận.</p></header>
      <QuoteProductCatalog products={products}/>
    </main>
    <ChanTrangDanhMuc/>
  </div>;
}
