import { baiTuVan } from "@/app/noi-dung-tu-van";
import { diaChiGoc } from "@/lib/dia-chi-goc";
import { layBaiVietKhac, layLuotXemNhieuBaiViet } from "@/models/bai-viet";
import { listPostCategories } from "@/models/danh-muc-bai-viet";
import { chuDeTuVan } from "./khung-bai-viet";
import type { BaiKhac, GoiYBaiViet } from "./trinh-bay-chi-tiet";

// Gộp bài đã đăng với bài tư vấn, bỏ bài đang đọc, để dựng cột bên và lưới bài cuối trang chi tiết.
export async function layGoiYBaiViet(type: "post" | "guide", slug: string): Promise<GoiYBaiViet> {
  const boQua = type === "post" ? slug : "";
  const [moi, xemNhieu, luotXem, danhMuc, goc] = await Promise.all([
    layBaiVietKhac(boQua, "moi", 4),
    layBaiVietKhac(boQua, "xem-nhieu", 3),
    layLuotXemNhieuBaiViet("guide", baiTuVan.map((bai) => bai.slug)),
    listPostCategories(),
    diaChiGoc(),
  ]);
  const tuBaiDang = (bai: (typeof moi)[number]): BaiKhac => ({
    href: `/bai-viet/${encodeURIComponent(bai.slug)}`,
    title: bai.title,
    description: bai.excerpt,
    image: bai.image,
    optimize: false,
    publishedAt: bai.publishedAt,
    viewCount: bai.viewCount,
  });
  const tuVan: BaiKhac[] = baiTuVan.filter((bai) => type !== "guide" || bai.slug !== slug).map((bai) => ({
    href: `/tu-van/${bai.slug}`,
    title: bai.title,
    description: bai.description,
    image: bai.image,
    optimize: true,
    viewCount: luotXem[bai.slug] ?? 0,
  }));
  const danhMucGoc = danhMuc.filter((item) => item.parent_id === null);

  return {
    lienKet: `${goc}/${type === "post" ? "bai-viet" : "tu-van"}/${encodeURIComponent(slug)}`,
    xemNhieu: [...xemNhieu.map(tuBaiDang), ...tuVan].sort((a, b) => b.viewCount - a.viewCount).slice(0, 3),
    tuongTu: [...moi.map(tuBaiDang), ...tuVan].slice(0, 4),
    chuDe: danhMucGoc.length
      ? danhMucGoc.map((item) => ({ name: item.name, href: `/bai-viet?danh-muc=${encodeURIComponent(item.slug)}` }))
      : chuDeTuVan.map((item) => ({ name: item.name, href: `/bai-viet?chu-de=${encodeURIComponent(item.slug)}` })),
  };
}
