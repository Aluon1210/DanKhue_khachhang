import type { Metadata } from "next";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import Link from "next/link";
import BangYeuCau from "@/app/bang-yeu-cau";
import "@/app/danh-muc.css";

export function generateMetadata(): Promise<Metadata> {
  return taoSieuDuLieu({ title: "Yêu cầu báo giá cho doanh nghiệp | Đan Khuê", description: "Tập hợp các nhóm hàng, quy cách và số lượng để gửi yêu cầu báo giá cho Đan Khuê.", duongDan: "/yeu-cau-bao-gia" });
}

// Trang tập hợp nhu cầu từ các danh mục, giữ dữ liệu khi chỉnh sửa và chuẩn bị gửi qua email/Zalo.
export default async function TrangYeuCauBaoGia({ searchParams }: {
  searchParams: Promise<{ nguon?: string | string[] }>;
}) {
  const tuGioHang = (await searchParams).nguon === "gio-hang";
  return (
    <div className="catalog-page">
      <main id="noi-dung" tabIndex={-1} className="container request-page">
        <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Yêu cầu báo giá</span>
        </nav>
        <div className="request-page-heading">
          <h1>{tuGioHang ? "Yêu cầu báo giá từ giỏ hàng" : "Yêu cầu báo giá của bạn"}</h1>
          {tuGioHang ? <p>Kiểm tra sản phẩm, số lượng và điền thông tin liên hệ để Đan Khuê gửi báo giá.</p> : <>
            <p>Một danh sách cho nhiều nhu cầu. Kiểm tra nhóm hàng, bổ sung quy cách và số lượng trước khi trao đổi với Đan Khuê.</p>
          </>}
        </div>
        <BangYeuCau key={tuGioHang ? "gio-hang" : "danh-muc"} tuGioHang={tuGioHang}/>
      </main>
    </div>
  );
}
