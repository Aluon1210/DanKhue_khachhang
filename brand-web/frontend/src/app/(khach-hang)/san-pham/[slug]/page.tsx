import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BinhLuanSanPham from "@/app/binh-luan-san-pham";
import TheSanPham, { LuoiSanPham } from "@/app/the-san-pham";
import { laySanPhamChiTiet, laySanPhamCungDanhMuc } from "@/models/san-pham-chi-tiet";
import ChiTietSanPham from "./product-detail";
import "@/app/danh-muc.css";
import "./chi-tiet-san-pham.css";
import "./kieu-chu-san-pham.css";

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
  const relatedProducts = await laySanPhamCungDanhMuc(product.id);

  return <div className="catalog-page product-detail-surface">
    <main id="noi-dung" tabIndex={-1} className="container product-detail-page">
      <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/bao-gia-san-pham">Sản phẩm</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <ChiTietSanPham key={product.id} product={product}>
        <BinhLuanSanPham key={product.id} productKey={`san-pham/${product.id}`}/>
      </ChiTietSanPham>
      {relatedProducts.length > 0 && <section className="product-related" aria-labelledby="product-related-title">
        <h2 id="product-related-title">Sản phẩm cùng danh mục</h2>
        <LuoiSanPham>
          {relatedProducts.map((item) => <TheSanPham
            key={item.id}
            href={`/san-pham/${item.slug}`}
            name={item.name}
            image={item.image_id ? `/api/anh-san-pham/${item.image_id}` : null}
            description={item.short_description}
            action="Xem chi tiết"
          />)}
        </LuoiSanPham>
      </section>}
    </main>
  </div>;
}
