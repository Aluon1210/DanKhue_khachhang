import type { Metadata } from "next";
import { DauTrangDanhMuc, ChanTrangDanhMuc } from "../khung-danh-muc";
import TimNhomHang from "../tim-nhom-hang";
import "../danh-muc.css";

export const metadata: Metadata = { title: "Tìm nhóm hàng | Đan Khuê", description: "Tìm nhóm hàng bảo hộ, thiết bị vật tư và văn phòng phẩm trong hồ sơ Đan Khuê." };

// Hiển thị công cụ tìm nhóm hàng và lối đi đến danh mục, báo giá trên cùng một trang.
export default function TrangTimKiem() {
  return <div className="catalog-page"><a className="skip" href="#noi-dung-tim-kiem">Đến nội dung chính</a><DauTrangDanhMuc /><main id="noi-dung-tim-kiem" className="container"><TimNhomHang /></main><ChanTrangDanhMuc /></div>;
}
