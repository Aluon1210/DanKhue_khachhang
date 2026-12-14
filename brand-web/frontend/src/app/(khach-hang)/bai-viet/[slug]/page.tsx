import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { layBaiVietDocTiep, layChiTietBaiViet } from "@/models/bai-viet";
import TrinhBayChiTiet from "../trinh-bay-chi-tiet";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const layBaiViet = cache(layChiTietBaiViet);
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bai = await layBaiViet((await params).slug);
  if (!bai) notFound();
  return {
    title: `${bai.title} | Đan Khuê`,
    description: bai.excerpt,
    robots: bai.noindex ? { index: false } : undefined,
  };
}

export default async function ChiTietBaiViet({ params }: Props) {
  const bai = await layBaiViet((await params).slug);
  if (!bai) notFound();
  const baiKhac = (await layBaiVietDocTiep(bai.slug)).map((bai) => ({
    href: `/bai-viet/${encodeURIComponent(bai.slug)}`,
    title: bai.title,
    image: bai.image,
  }));

  return <TrinhBayChiTiet
    title={bai.title}
    intro={bai.excerpt}
    cover={bai.cover}
    meta={bai.publishedAt && <span>
      Đăng ngày <time dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>
    </span>}
    mucLuc={bai.mucLuc}
    baiKhac={baiKhac}
  >
    {bai.isHtml
      ? <div className="bv-prose" dangerouslySetInnerHTML={{ __html: bai.content }} />
      : <div className="bv-prose bv-plain">{bai.content}</div>}
  </TrinhBayChiTiet>;
}
