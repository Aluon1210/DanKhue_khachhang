"use client";

import Link from "next/link";
import { useYeuCau } from "./kho-yeu-cau";

// Đưa tìm kiếm và số nhóm đã chọn đến mọi loại trang, đồng bộ với danh sách trên thiết bị.
export default function LoiTatMuaSam() {
  const { items } = useYeuCau();
  return <nav className="loi-tat-mua-sam" aria-label="Công cụ mua sắm">
    <Link href="/tim-kiem">Tìm hàng</Link>
    <Link href="/yeu-cau-bao-gia" aria-label={`Danh sách báo giá, ${items.length} nhóm đã chọn`}>Báo giá <span aria-hidden="true">{items.length}</span></Link>
  </nav>;
}
