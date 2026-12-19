import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { layBaiVietDaXuatBan, layLuotXemNhieuBaiViet } from "@/models/bai-viet";
import { categoryTree } from "@/models/cay-danh-muc";
import { listPostCategories } from "@/models/danh-muc-bai-viet";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { AnhDaiDien, chuDeTuVan, KhungBaiViet, type AnhBaiViet } from "./khung-bai-viet";

export const dynamic = "force-dynamic";

const duongDan = "/bai-viet";

type ThamSo = { searchParams: Promise<{ "danh-muc"?: string | string[]; "chu-de"?: string | string[]; q?: string | string[] }> };

// Trang tìm kiếm và trang lọc không vào chỉ mục; chỉ danh sách đầy đủ là địa chỉ chính.
export async function generateMetadata({ searchParams }: ThamSo): Promise<Metadata> {
  const { "danh-muc": slug, "chu-de": topicSlug, q } = await searchParams;
  const daLoc = [slug, topicSlug, q].some((value) => value !== undefined);
  return {
    ...await taoSieuDuLieu({
      title: "Bài viết hướng dẫn mua sắm cho doanh nghiệp | Đan Khuê",
      description: "Các bài hướng dẫn chuẩn bị nhu cầu mua sắm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm.",
      duongDan,
      robots: daLoc ? { index: false, follow: true } : undefined,
    }),
    ...(daLoc ? { alternates: undefined } : {}),
  };
}
const danhSachId = "bai-viet-moi";

type BaiVietTomTat = {
  href: string;
  title: string;
  description: string | null;
  field: string | null;
  image?: AnhBaiViet;
  optimize: boolean;
  publishedAt?: Date | null;
  viewCount: number;
  tags?: string[];
};

function boDau(noiDung: string) {
  return noiDung.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

function TheBaiViet({ bai, sizes, noiBat = false }: { bai: BaiVietTomTat; sizes: string; noiBat?: boolean }) {
  return (
    <article className="bv-card">
      <Link href={bai.href} aria-label={bai.title}>
        <AnhDaiDien bai={bai} sizes={sizes} uuTien={noiBat} />
        <div className="bv-card-copy">
          <h2>{bai.title}</h2>
          {bai.description && <p className="bv-summary">{bai.description}</p>}
          {bai.publishedAt
            ? <time className="bv-card-meta" dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>
            : bai.field && <span className="bv-card-meta">{bai.field}</span>}
          <span className="bv-card-meta">{bai.viewCount.toLocaleString("vi-VN")} lượt xem</span>
        </div>
      </Link>
    </article>
  );
}

export default async function DanhSachBaiViet({
  searchParams,
}: ThamSo) {
  const { "danh-muc": slug, "chu-de": topicSlug, q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 120) ?? "";
  const [categories, baiMoi] = await Promise.all([
    listPostCategories(),
    slug === undefined && topicSlug === undefined ? layBaiVietDaXuatBan() : null,
  ]);
  const tree = categoryTree(categories);
  const category = tree.find((item) => item.slug === slug);
  const topic = slug === undefined ? chuDeTuVan.find((item) => item.slug === topicSlug) : undefined;
  if (slug !== undefined ? !category : topicSlug !== undefined && !topic) notFound();

  const categoryIds = category
    ? tree.filter((item) => item.id === category.id || item.ancestors.includes(category.id)).map((item) => item.id)
    : undefined;
  const baiDaDang = categoryIds ? await layBaiVietDaXuatBan(categoryIds) : baiMoi ?? [];
  const guides = category ? [] : baiTuVan.filter((bai) => !topic || bai.field === topic.name);
  const luotXemTuVan = await layLuotXemNhieuBaiViet("guide", guides.map((bai) => bai.slug));
  const articles: BaiVietTomTat[] = [
    ...baiDaDang.map((bai) => ({
      href: `${duongDan}/${encodeURIComponent(bai.slug)}`,
      title: bai.title,
      description: bai.excerpt,
      publishedAt: bai.publishedAt,
      viewCount: bai.viewCount,
      tags: bai.tags,
      field: null,
      image: bai.image,
      optimize: false,
    })),
    ...guides.map((bai) => ({
      href: `/tu-van/${bai.slug}`,
      title: bai.title,
      description: bai.description,
      field: bai.field,
      image: bai.image,
      optimize: true,
      viewCount: luotXemTuVan[bai.slug] ?? 0,
    })),
  ];

  const tabs = [
    { name: "Tất cả bài viết", href: duongDan, active: !category && !topic },
    ...tree.map((item) => ({
      name: item.name,
      href: `${duongDan}?danh-muc=${encodeURIComponent(item.slug)}`,
      active: item.id === category?.id,
    })),
    ...(!tree.length || topic ? chuDeTuVan : []).map((item) => ({
      name: item.name,
      href: `${duongDan}?chu-de=${encodeURIComponent(item.slug)}`,
      active: item.slug === topic?.slug,
    })),
  ];
  const activeHref = tabs.find((tab) => tab.active)?.href ?? duongDan;
  const tuKhoa = boDau(query).split(/\s+/).filter(Boolean);
  const results = tuKhoa.length ? articles.filter((bai) => {
    const noiDung = boDau([bai.title, bai.description, bai.field, ...(bai.tags ?? [])].join(" "));
    return tuKhoa.every((tu) => noiDung.includes(tu));
  }) : articles;
  const trangDau = !category && !topic && !query;
  const [noiBat, ...docKem] = trangDau ? results.slice(0, 4) : [];
  const conLai = trangDau ? results.slice(4) : results;
  const tieuDe = category?.name ?? topic?.name ?? (query ? "Kết quả tìm kiếm" : "Bài viết");

  return (
    <KhungBaiViet>
      <section className="bv-wrap bv-listing" id={danhSachId} aria-labelledby="bv-listing-title">
        <header className="bv-listing-heading">
          <h1 id="bv-listing-title">
            <Image src="/logo-dan-khue-khien.png" alt="" width={36} height={36} />
            {tieuDe}
          </h1>
          <form className="bv-search" role="search" aria-label="Tìm trong bài viết" method="get" action={`${duongDan}#${danhSachId}`}>
            {category && <input type="hidden" name="danh-muc" value={category.slug} />}
            {topic && <input type="hidden" name="chu-de" value={topic.slug} />}
            <label className="visually-hidden" htmlFor="bv-search-input">Tìm bài viết</label>
            <input id="bv-search-input" key={`${activeHref}:${query}`} type="search" name="q" placeholder="Tìm bài viết…" defaultValue={query} maxLength={120} />
            <button type="submit" aria-label="Tìm bài viết">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.75" cy="10.75" r="6.25" />
                <path d="m15.3 15.3 4.5 4.5" />
              </svg>
            </button>
          </form>
        </header>
        <nav className="bv-tabs" aria-label="Chủ đề bài viết">
          {tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} aria-current={tab.active ? "page" : undefined}>{tab.name}</Link>
          ))}
        </nav>
        {category?.description && !query && <p className="bv-category-description">{category.description}</p>}
        {!trangDau && <p className="bv-result-count">
          {results.length} bài viết{query && <> cho “{query}” <Link href={`${activeHref}#${danhSachId}`}>Xóa tìm kiếm</Link></>}
        </p>}
        {noiBat && <div className="bv-spotlight">
          <TheBaiViet bai={noiBat} sizes="(max-width: 959px) 100vw, (max-width: 1460px) 54vw, 760px" noiBat />
          {docKem.length > 0 && <div className="bv-side-cards">
            {docKem.map((bai) => <TheBaiViet key={bai.href} bai={bai} sizes="(max-width: 959px) 34vw, (max-width: 1460px) 20vw, 280px" />)}
          </div>}
        </div>}
        {conLai.length > 0 && <div className="bv-grid">
          {conLai.map((bai) => <TheBaiViet key={bai.href} bai={bai} sizes="(max-width: 600px) 100vw, (max-width: 959px) 48vw, (max-width: 1460px) 33vw, 460px" />)}
        </div>}
        {!results.length && <p className="bv-empty">{query ? "Không tìm thấy bài viết phù hợp." : "Danh mục này chưa có bài viết."}</p>}
      </section>
    </KhungBaiViet>
  );
}
