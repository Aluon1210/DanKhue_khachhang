import type { Metadata } from "next";
import TimNhomHang from "@/app/tim-nhom-hang";
import "@/app/danh-muc.css";

export const metadata: Metadata = { title: "Tìm nhóm hàng | Đan Khuê", description: "Tìm nhóm hàng bảo hộ, thiết bị vật tư và văn phòng phẩm trong hồ sơ Đan Khuê." };

// Hiển thị công cụ tìm nhóm hàng và lối đi đến danh mục, báo giá trên cùng một trang.
export default function TrangTimKiem() {
  return (
    <div className="catalog-page">
      <main id="noi-dung" tabIndex={-1} className="container"><TimNhomHang /></main>
    </div>
  );
}
