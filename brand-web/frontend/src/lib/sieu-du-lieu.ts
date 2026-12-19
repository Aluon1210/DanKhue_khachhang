import type { Metadata } from "next";
import { diaChiGoc } from "./dia-chi-goc";

const anhChiaSeMacDinh = { url: "/anh-bia-chia-se-dan-khue.png", width: 1200, height: 630, type: "image/png", alt: "Logo Đan Khuê trên nền trắng" };

// Tạo tiêu đề, canonical và thẻ chia sẻ thống nhất cho các trang công khai; đường dẫn tính từ gốc website.
export async function taoSieuDuLieu({ title, description, duongDan, anh, robots }: {
  title: string;
  description?: string;
  duongDan: string;
  anh?: string;
  robots?: Metadata["robots"];
}): Promise<Metadata> {
  const images = [anh ?? anhChiaSeMacDinh];
  return {
    metadataBase: new URL(await diaChiGoc()),
    title,
    description,
    alternates: { canonical: duongDan },
    robots,
    openGraph: { type: "website", locale: "vi_VN", siteName: "Đan Khuê", title, description, url: duongDan, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
