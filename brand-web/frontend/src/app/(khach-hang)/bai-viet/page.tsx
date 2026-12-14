import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { layBaiVietDaXuatBan } from "@/models/bai-viet";
import { categorySlug, categoryTree } from "@/models/cay-danh-muc";
import { listPostCategories } from "@/models/danh-muc-bai-viet";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { AnhBiaBaiViet, KhungBaiViet, type AnhBaiViet } from "./khung-bai-viet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bài viết | Đan Khuê",
  description: "Các bài hướng dẫn chuẩn bị nhu cầu mua sắm bảo hộ lao động, thiết bị vật tư và văn phòng phẩm.",
};

const duongDan = "/bai-viet";
const danhSachId = "bai-viet-moi";
const chuDeTuVan = baiTuVan.map(({ field }) => ({ name: field, slug: categorySlug(field) }));

type BaiVietTomTat = {
  href: string;
  title: string;
  description: string | null;
  field: string | null;
  image?: AnhBaiViet;
  optimize: boolean;
};

function boDau(noiDung: string) {
  return noiDung.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

function AnhDaiDien({ bai, sizes, uuTien }: { bai: BaiVietTomTat; sizes: string; uuTien?: boolean }) {
  if (bai.image) {
    return <AnhBiaBaiViet image={{ ...bai.image, alt: "" }} optimize={bai.optimize} sizes={sizes} uuTien={uuTien} />;
  }

  return <div className="bv-photo bv-photo-empty" aria-hidden="true">
    <Image src="/logo-dan-khue-khien.png" alt="" width={40} height={40} />
  </div>;
}

export default async function DanhSachBaiViet({
  searchParams,
}: {
  searchParams: Promise<{ "danh-muc"?: string | string[]; "chu-de"?: string | string[]; q?: string | string[] }>;
}) {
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
  const articles: BaiVietTomTat[] = [
    ...baiDaDang.map((bai) => ({
      href: `${duongDan}/${encodeURIComponent(bai.slug)}`,
      title: bai.title,
      description: bai.excerpt,
      field: null,
      image: bai.image,
      optimize: false,
    })),
    ...(category ? [] : baiTuVan.filter((bai) => !topic || bai.field === topic.name)).map((bai) => ({
      href: `/tu-van/${bai.slug}`,
      title: bai.title,
      description: bai.description,
      field: bai.field,
      image: bai.image,
      optimize: true,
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
    const noiDung = boDau([bai.title, bai.description, bai.field].join(" "));
    return tuKhoa.every((tu) => noiDung.includes(tu));
  }) : articles;
  const featured = !category && !topic && !query ? articles.find((bai) => bai.image) ?? articles[0] : undefined;
  const suggested = featured ? articles.filter((bai) => bai !== featured).slice(0, 2) : [];
  const kichThuocThe = `(max-width: 520px) calc(100vw - 40px), (max-width: 820px) 46vw, (max-width: 1110px) 31vw, ${results.length === 3 ? 422 : 310}px`;

  return (
    <KhungBaiViet>
      <div className="bv-wrap">
        <h1 className="visually-hidden">Bài viết Đan Khuê</h1>
        <nav className="bv-tabs" aria-label="Chủ đề bài viết">
          {tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} aria-current={tab.active ? "page" : undefined}>{tab.name}</Link>
          ))}
        </nav>

        {featured && <div className="bv-spotlight">
          <article className="bv-feature">
            <Link href={featured.href} className="bv-feature-link" aria-label={featured.title}>
              <AnhDaiDien
                bai={featured}
                sizes="(max-width: 860px) calc(100vw - 40px), (max-width: 1425px) 63vw, 880px"
                uuTien
              />
              <div className="bv-feature-copy">
                <p className="bv-feature-label">Bài nổi bật</p>
                <h2>{featured.title}</h2>
                {featured.description && <p className="bv-summary">{featured.description}</p>}
                <span className="bv-read" aria-hidden="true">Đọc bài viết <span>↗</span></span>
              </div>
            </Link>
          </article>

          {suggested.length > 0 && <aside className="bv-suggestions" aria-labelledby="bv-suggestions-title">
            <h2 id="bv-suggestions-title">Gợi ý đọc</h2>
            <ul>
              {suggested.map((bai) => <li key={bai.href}>
                <Link href={bai.href} className="bv-suggestion" aria-label={bai.title}>
                  <AnhDaiDien bai={bai} sizes="128px" />
                  <div>
                    <h3>{bai.title}</h3>
                    {bai.description && <p className="bv-summary">{bai.description}</p>}
                  </div>
                </Link>
              </li>)}
            </ul>
            <a className="bv-jump" href={`#${danhSachId}`}>Khám phá bài viết mới <span aria-hidden="true">↓</span></a>
          </aside>}
        </div>}

        <section className="bv-latest" id={danhSachId} aria-labelledby="bv-latest-title">
          <header className="bv-latest-heading">
            <div>
              <h2 id="bv-latest-title">{category?.name ?? topic?.name ?? (query ? "Kết quả tìm kiếm" : "Bài viết mới")}</h2>
              {category?.description && !query && <p className="bv-category-description">{category.description}</p>}
              <p className="bv-result-count">
                {results.length} bài viết{query && <> cho “{query}” <Link href={`${activeHref}#${danhSachId}`}>Xóa tìm kiếm</Link></>}
              </p>
            </div>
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
          {results.length ? (
            <div className="bv-grid">
              {results.map((bai) => <article className="bv-card" key={bai.href}>
                <Link href={bai.href} aria-label={bai.title}>
                  <AnhDaiDien bai={bai} sizes={kichThuocThe} />
                  {bai.field && <p className="bv-field">{bai.field}</p>}
                  <h3>{bai.title}</h3>
                  {bai.description && <p className="bv-summary">{bai.description}</p>}
                </Link>
              </article>)}
            </div>
          ) : (
            <p className="bv-empty">{query ? "Không tìm thấy bài viết phù hợp." : "Danh mục này chưa có bài viết."}</p>
          )}
        </section>
      </div>
    </KhungBaiViet>
  );
}
