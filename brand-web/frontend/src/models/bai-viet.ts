import type { RowDataPacket } from "mysql2";
import sanitizeHtml from "sanitize-html";
import { db } from "@/lib/co-so-du-lieu";
import { cleanArticleContent, cleanDescription } from "./lam-sach-mo-ta";

interface BaiVietCongKhai extends RowDataPacket {
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  og_image_url: string | null;
  cover_alt: string | null;
  tags: string | null;
  seo_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  updated_at: Date;
  published_at: Date | null;
  view_count: number | string;
  noindex: number;
}

// Giữ đường dẫn ảnh nội bộ và URL ảnh từ thư viện hoặc máy chủ bên ngoài.
function duongDanAnh(value: string | null) {
  const src = value?.trim();
  if (!src || /[\\\u0000-\u0020\u007f]/.test(src)) return null;
  if (src.startsWith("/") && !src.startsWith("//")) return src;

  const url = URL.parse(src);
  return url && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
}

function hienThiBaiViet(bai: BaiVietCongKhai, content = cleanDescription(bai.content)) {
  const isHtml = /<[!/?a-z]/i.test(bai.content);
  let firstImage: { src: string; alt: string } | undefined;
  sanitizeHtml(content, {
    allowedTags: [],
    transformTags: {
      img(tagName, attribs) {
        const src = duongDanAnh(attribs.src);
        if (src && !firstImage) firstImage = { src, alt: attribs.alt || "" };
        return { tagName, attribs };
      },
    },
  });
  const coverSrc = duongDanAnh(bai.og_image_url);
  const cover = coverSrc && coverSrc !== firstImage?.src ? { src: coverSrc, alt: bai.cover_alt ?? bai.title } : undefined;
  return {
    slug: bai.slug,
    title: bai.title,
    excerpt: bai.excerpt,
    content,
    isHtml,
    cover,
    image: cover ?? firstImage,
    shareImage: coverSrc ?? firstImage?.src,
    tags: bai.tags?.split("\n") ?? [],
    seoTitle: bai.seo_title,
    metaDescription: bai.meta_description,
    canonicalUrl: bai.canonical_url,
    updatedAt: bai.updated_at,
    publishedAt: bai.published_at,
    viewCount: Number(bai.view_count),
    noindex: Boolean(bai.noindex),
  };
}

const cotBaiViet = `slug, title, excerpt, content, og_image_url, published_at, COALESCE((SELECT av.view_count FROM article_views av WHERE av.article_type = 'post' AND av.article_slug = posts.slug), 0) AS view_count, noindex,
  seo_title, meta_description, canonical_url, updated_at,
  (SELECT m.title FROM product_description_media m WHERE posts.og_image_url = CONCAT('/api/anh-mo-ta/', m.id)) AS cover_alt,
  (SELECT GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR '\n') FROM post_tags pt JOIN tags t ON t.id = pt.tag_id WHERE pt.post_id = posts.id) AS tags`;
// Bài có giờ đăng ở tương lai là bài đã lên lịch, chưa công khai.
export const dangCongKhai = "status = 'published' AND (published_at IS NULL OR published_at <= NOW())";

export async function layLuotXemNhieuBaiViet(type: "post" | "guide", slugs: string[]) {
  if (!slugs.length) return {};
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT article_slug, view_count FROM article_views WHERE article_type = ? AND article_slug IN (?)",
    [type, slugs],
  );
  return Object.fromEntries(rows.map((row) => [row.article_slug, Number(row.view_count)])) as Record<string, number>;
}

export async function tangLuotXemBaiViet(type: "post" | "guide", slug: string) {
  await db.execute(
    "INSERT INTO article_views (article_type, article_slug, view_count) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE view_count = view_count + 1",
    [type, slug],
  );
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT view_count FROM article_views WHERE article_type = ? AND article_slug = ? LIMIT 1",
    [type, slug],
  );
  return Number(rows[0]?.view_count ?? 1);
}

// Lấy bài đã xuất bản, mới nhất đứng trước; có thể lọc theo danh mục và giới hạn số bài.
export async function layBaiVietDaXuatBan(categoryIds?: number[], gioiHan?: number) {
  if (categoryIds?.length === 0) return [];
  const [rows] = await db.query<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE ${dangCongKhai}${categoryIds ? " AND category_id IN (?)" : ""}
     ORDER BY published_at DESC, id DESC${gioiHan ? " LIMIT ?" : ""}`,
    [...(categoryIds ? [categoryIds] : []), ...(gioiHan ? [gioiHan] : [])],
  );
  return rows.map((bai) => hienThiBaiViet(bai));
}

export async function layChiTietBaiViet(slug: string) {
  const [rows] = await db.execute<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE ${dangCongKhai} AND slug = ? LIMIT 1`,
    [slug],
  );
  const bai = rows[0];
  if (!bai) return null;

  const { content, mucLuc } = cleanArticleContent(bai.content);
  return { ...hienThiBaiViet(bai, content), mucLuc };
}

// Lấy bài công khai khác bài đang đọc, mới nhất hoặc nhiều lượt xem nhất đứng trước.
export async function layBaiVietKhac(slug: string, sapXep: "moi" | "xem-nhieu", gioiHan: number) {
  const [rows] = await db.query<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE ${dangCongKhai} AND slug <> ?
     ORDER BY ${sapXep === "xem-nhieu" ? "view_count DESC, " : ""}published_at DESC, id DESC LIMIT ?`,
    [slug, gioiHan],
  );
  return rows.map((bai) => hienThiBaiViet(bai));
}
