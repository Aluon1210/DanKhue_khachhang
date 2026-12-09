import type { Metadata } from "next";
import Link from "next/link";
import BangYeuCau from "../bang-yeu-cau";
import { DauTrangDanhMuc, ChanTrangDanhMuc } from "../khung-danh-muc";
import "../danh-muc.css";

export const metadata: Metadata = { title: "Danh sách yêu cầu báo giá | Đan Khuê", description: "Tập hợp các nhóm hàng, quy cách và số lượng để gửi yêu cầu báo giá cho Đan Khuê." };

// Trang tập hợp nhu cầu từ các danh mục, giữ dữ liệu khi chỉnh sửa và chuẩn bị gửi qua email/Zalo.
export default async function TrangYeuCauBaoGia({ searchParams }: {
  searchParams: Promise<{ nguon?: string | string[] }>;
}) {
  const tuGioHang = (await searchParams).nguon === "gio-hang";
  return (
    <div className="catalog-page">
      <a className="skip" href="#noi-dung-yeu-cau">Đến nội dung chính</a>
      <DauTrangDanhMuc/>
      <main id="noi-dung-yeu-cau" className="container request-page">
        <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Yêu cầu báo giá</span>
        </nav>
        <div className="request-page-heading">
          <h1>{tuGioHang ? "Yêu cầu báo giá từ giỏ hàng" : "Yêu cầu báo giá của bạn"}</h1>
          {tuGioHang ? <p>Kiểm tra sản phẩm, số lượng và điền thông tin liên hệ để Đan Khuê gửi báo giá.</p> : <>
            <p>Một danh sách cho nhiều nhu cầu. Kiểm tra nhóm hàng, bổ sung quy cách và số lượng trước khi trao đổi với Đan Khuê.</p>
            <p className="request-pricing-link">Đã chọn sản phẩm có giá nền? <Link href="/bao-gia-san-pham">Lập báo giá theo số lượng và tải tệp CSV hoặc PDF</Link>.</p>
          </>}
        </div>
        <BangYeuCau key={tuGioHang ? "gio-hang" : "danh-muc"} tuGioHang={tuGioHang}/>
      </main>
      <ChanTrangDanhMuc/>
    </div>
  );
}
