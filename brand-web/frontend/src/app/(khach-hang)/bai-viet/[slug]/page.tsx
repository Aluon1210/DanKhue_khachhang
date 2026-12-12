import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { layChiTietBaiViet } from "@/models/bai-viet";
import { AnhBiaBaiViet, KhungBaiViet, LienKetBaiViet } from "../khung-bai-viet";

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

  return <KhungBaiViet detail>
    <article className="bv-wrap bv-detail">
      <header className="bv-detail-header">
        <h1>{bai.title}</h1>
        {bai.excerpt && <p className="bv-intro">{bai.excerpt}</p>}
        {bai.publishedAt && <p className="bv-meta">
          <time dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>
        </p>}
      </header>
      {bai.cover && <AnhBiaBaiViet image={bai.cover} detail />}
      <div className="bv-reading">
        {bai.isHtml
          ? <div className="bv-prose" dangerouslySetInnerHTML={{ __html: bai.content }} />
          : <div className="bv-prose bv-plain">{bai.content}</div>}
        <LienKetBaiViet />
      </div>
    </article>
  </KhungBaiViet>;
}
