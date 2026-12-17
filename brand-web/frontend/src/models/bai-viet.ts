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
  published_at: Date | null;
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
  const cover = coverSrc && coverSrc !== firstImage?.src ? { src: coverSrc, alt: "" } : undefined;
  return {
    slug: bai.slug,
    title: bai.title,
    excerpt: bai.excerpt,
    content,
    isHtml,
    cover,
    image: cover ?? firstImage,
    publishedAt: bai.published_at,
    noindex: Boolean(bai.noindex),
  };
}

const cotBaiViet = "slug, title, excerpt, content, og_image_url, published_at, noindex";

// Lấy bài đã xuất bản, mới nhất đứng trước; có thể lọc theo danh mục và giới hạn số bài.
export async function layBaiVietDaXuatBan(categoryIds?: number[], gioiHan?: number) {
  if (categoryIds?.length === 0) return [];
  const [rows] = await db.query<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE status = 'published'${categoryIds ? " AND category_id IN (?)" : ""}
     ORDER BY published_at DESC, id DESC${gioiHan ? " LIMIT ?" : ""}`,
    [...(categoryIds ? [categoryIds] : []), ...(gioiHan ? [gioiHan] : [])],
  );
  return rows.map((bai) => hienThiBaiViet(bai));
}

export async function layChiTietBaiViet(slug: string) {
  const [rows] = await db.execute<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE status = 'published' AND slug = ? LIMIT 1`,
    [slug],
  );
  const bai = rows[0];
  if (!bai) return null;

  const { content, mucLuc } = cleanArticleContent(bai.content);
  return { ...hienThiBaiViet(bai, content), mucLuc };
}

export async function layBaiVietDocTiep(slug: string) {
  const [rows] = await db.execute<BaiVietCongKhai[]>(
    `SELECT ${cotBaiViet} FROM posts WHERE status = 'published' AND slug <> ?
     ORDER BY published_at DESC, id DESC LIMIT 2`,
    [slug],
  );
  return rows.map((bai) => hienThiBaiViet(bai));
}
