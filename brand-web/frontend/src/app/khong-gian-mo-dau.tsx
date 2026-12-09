"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const khungHinh = [
  { anh: "/khong-gian-trung-bay.jpg", ten: "Không gian Đan Khuê", alt: "Không gian trưng bày bảo hộ, thiết bị và văn phòng phẩm tại Đan Khuê", viTri: "center 55%" },
  { anh: "/khong-gian-bao-ho.jpg", ten: "Bảo hộ lao động", alt: "Trang phục bảo hộ tại khu trưng bày Đan Khuê", viTri: "center 52%" },
  { anh: "/khong-gian-van-phong-pham.jpg", ten: "Văn phòng phẩm", alt: "Kệ văn phòng phẩm tại Đan Khuê", viTri: "center 55%" },
];

// Biểu tượng cùng nét vẽ cho các thao tác điều hướng, không thay nhãn văn bản.
export function BieuTuong({ loai }: { loai: "menu" | "dong" | "goi" | "xuong" | "len" | "kiem" | "them" }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {loai === "menu" && <><path d="M3 7h18M3 12h18M3 17h18" /></>}
    {loai === "dong" && <path d="m6 6 12 12M18 6 6 18" />}
    {loai === "xuong" && <path d="m6 9 6 6 6-6" />}
    {loai === "len" && <path d="M12 20V4m-6 6 6-6 6 6" />}
    {loai === "kiem" && <path d="m5 12 4 4L19 6" />}
    {loai === "them" && <path d="M12 5v14M5 12h14" />}
    {loai === "goi" && <path d="m8 3 3 5-3 3a15 15 0 0 0 5 5l3-3 5 3c0 3-2 5-5 5C9 20 4 15 3 8c0-3 2-5 5-5Z" />}
  </svg>;
}

// Trưng bày ảnh thật bằng bộ chọn chủ động, không tự chuyển ảnh hoặc video.
export default function KhongGianMoDau() {
  const [hienTai, datHienTai] = useState(0);
  return <section className="khong-gian-mo-dau" id="dau-trang" aria-labelledby="tieu-de-trang-chu">
    <div className="anh-khong-gian" aria-hidden="true">{khungHinh.map((khung, viTri) => <Image key={khung.anh} src={khung.anh} alt="" fill priority={viTri === 0} sizes="100vw" className={viTri === hienTai ? "dang-hien" : ""} style={{ objectPosition: khung.viTri }} />)}</div>
    <div className="lop-phu-anh" />
    <div className="container noi-dung-mo-dau">
      <h1 id="tieu-de-trang-chu">Một đầu mối cho<br /><span>nhu cầu vận hành.</span></h1>
      <p>Bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trọn gói cho doanh nghiệp của bạn.</p>
      <div className="hanh-dong-mo-dau"><a className="btn nut-chinh" href="#bao-gia">Nhận báo giá</a><a className="btn nut-tren-anh" href="#linh-vuc">Khám phá danh mục</a></div>
    </div>
    <div className="container chan-anh">
      <a className="goi-y-cuon" href="#linh-vuc"><BieuTuong loai="xuong" /><span>Khám phá Đan Khuê</span></a>
      <div className="bo-chon-anh"><p aria-live="polite">{khungHinh[hienTai].ten}</p><div role="group" aria-label="Chọn ảnh không gian Đan Khuê">{khungHinh.map((khung, viTri) => <button key={khung.anh} aria-label={`Xem ảnh: ${khung.ten}`} aria-pressed={hienTai === viTri} onClick={() => datHienTai(viTri)}><span /></button>)}</div></div>
    </div>
    <nav className="loi-vao-linh-vuc" aria-label="Ba lĩnh vực cung ứng"><div className="container"><Link href="/danh-muc/bao-ho-lao-dong">Bảo hộ lao động</Link><Link href="/danh-muc/thiet-bi-vat-tu">Thiết bị vật tư</Link><Link href="/danh-muc/van-phong-pham">Văn phòng phẩm trọn gói</Link></div></nav>
  </section>;
}
