import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { layChiTietBaiViet } from "@/models/bai-viet";
import DuLieuCauTruc, { DuongDanCauTruc } from "@/app/du-lieu-cau-truc";
import { diaChiGoc } from "@/lib/dia-chi-goc";
import LuotXemBaiViet from "@/app/luot-xem-bai-viet";
import { layGoiYBaiViet } from "../goi-y-bai-viet";
import TrinhBayChiTiet from "../trinh-bay-chi-tiet";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const layBaiViet = cache(layChiTietBaiViet);
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bai = await layBaiViet((await params).slug);
  if (!bai) notFound();
  const title = bai.seoTitle || `${bai.title} | Đan Khuê`;
  const description = bai.metaDescription || bai.excerpt || undefined;
  const url = `/bai-viet/${encodeURIComponent(bai.slug)}`;
  const images = [bai.shareImage ?? "/anh-bia-chia-se-dan-khue.png"];
  return {
    metadataBase: new URL(await diaChiGoc()),
    title,
    description,
    alternates: { canonical: bai.canonicalUrl || url },
    robots: bai.noindex ? { index: false } : undefined,
    openGraph: {
      type: "article", locale: "vi_VN", siteName: "Đan Khuê", title, description, url, images,
      publishedTime: bai.publishedAt?.toISOString(), modifiedTime: bai.updatedAt.toISOString(), tags: bai.tags,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ChiTietBaiViet({ params }: Props) {
  const bai = await layBaiViet((await params).slug);
  if (!bai) notFound();

  const goc = await diaChiGoc();
  const duLieuCauTruc = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: bai.title,
    description: bai.metaDescription || bai.excerpt || undefined,
    image: bai.shareImage ? new URL(bai.shareImage, goc).href : undefined,
    datePublished: bai.publishedAt?.toISOString(),
    dateModified: bai.updatedAt.toISOString(),
    inLanguage: "vi",
    keywords: bai.tags.join(", ") || undefined,
    mainEntityOfPage: `${goc}/bai-viet/${encodeURIComponent(bai.slug)}`,
    author: { "@type": "Organization", name: "Đan Khuê", url: goc },
    publisher: { "@type": "Organization", name: "Đan Khuê", logo: { "@type": "ImageObject", url: `${goc}/logo-dan-khue-khien.png` } },
  };

  return <>
  <DuLieuCauTruc duLieu={duLieuCauTruc} />
  <DuongDanCauTruc muc={[["Bài viết", "/bai-viet"], [bai.title, `/bai-viet/${encodeURIComponent(bai.slug)}`]]} />
  <TrinhBayChiTiet
    title={bai.title}
    intro={bai.excerpt}
    cover={bai.cover}
    meta={<>
      {bai.publishedAt && <span>
        Đăng ngày <time dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>
      </span>}
      <LuotXemBaiViet type="post" slug={bai.slug} initialCount={bai.viewCount} />
    </>}
    mucLuc={bai.mucLuc}
    goiY={await layGoiYBaiViet("post", bai.slug)}
    tags={bai.tags}
  >
    {bai.isHtml
      ? <div className="bv-prose" dangerouslySetInnerHTML={{ __html: bai.content }} />
      : <div className="bv-prose bv-plain">{bai.content}</div>}
  </TrinhBayChiTiet>
  </>;
}
