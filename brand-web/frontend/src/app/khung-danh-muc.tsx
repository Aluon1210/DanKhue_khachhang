"use client";

import Link from "next/link";
import DieuHuongChung from "./dieu-huong-chung";

// Dùng cùng nhận diện và điều hướng cho bốn danh mục; hiển thị số nhóm đang cần báo giá.
export function DauTrangDanhMuc({ current, showMobileShoppingLinks }: { current?: string; showMobileShoppingLinks?: boolean }) {
  void current;
  return <DieuHuongChung showMobileShoppingLinks={showMobileShoppingLinks} />;
}

// Chân trang chung với lối quay lại trang chủ, hồ sơ và các kênh liên hệ đã đối chiếu.
export function ChanTrangDanhMuc() {
  return <footer className="catalog-footer"><div className="container footer-inner"><div><Link href="/"><strong>ĐAN KHUÊ</strong></Link><p>Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</p></div><div><a href="tel:0989062212">0989 062 212</a><p><a href="mailto:baoholaodongdankhue@gmail.com">baoholaodongdankhue@gmail.com</a></p></div><a href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer">Hồ sơ năng lực</a></div></footer>;
}
