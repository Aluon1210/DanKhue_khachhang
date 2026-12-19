import type { Metadata } from "next";
import type { ReactNode } from "react";

// Khu quản trị không được xuất hiện trong kết quả tìm kiếm.
export const metadata: Metadata = { title: "Quản trị | Đan Khuê", robots: { index: false, follow: false } };

export default function KhungTrangQuanTri({ children }: { children: ReactNode }) {
  return children;
}
