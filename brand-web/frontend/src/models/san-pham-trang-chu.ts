import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { layBacBaoGia } from "./bac-bao-gia";
import type { BacBaoGia } from "./bao-gia";

export type SanPhamTrangChu = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  short_description: string | null;
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  list_price_vnd: number | null;
  sale_price_vnd: number | null;
  quote_tiers: BacBaoGia[];
  unit: string | null;
  image_id: number | null;
};

// Liệt kê mọi sản phẩm đang bán thuộc các danh mục, kèm nhóm con trực tiếp nếu sản phẩm được gán vào nhóm con.
export async function laySanPhamTheoDanhMuc(rootId: number, categoryIds: number[]) {
  const [rows] = await db.query<(RowDataPacket & { slug: string; nhom_con: string | null })[]>(`
    SELECT p.slug,(
      SELECT c.name FROM product_categories c
      WHERE c.id IN (?) AND c.id<>? AND (c.id=p.category_id OR EXISTS (
        SELECT 1 FROM product_category_links l WHERE l.product_id=p.id AND l.category_id=c.id
      ))
      ORDER BY c.id=p.category_id DESC,c.sort_order,c.id LIMIT 1
    ) nhom_con
    FROM products p
    WHERE p.status='published' AND (p.category_id IN (?) OR EXISTS (
      SELECT 1 FROM product_category_links l WHERE l.product_id=p.id AND l.category_id IN (?)
    ))
    ORDER BY COALESCE(p.published_at,p.created_at) DESC,p.id DESC
  `, [categoryIds, rootId, categoryIds, categoryIds]);
  return rows.map(({ slug, nhom_con }) => ({ slug, nhomCon: nhom_con }));
}

// Liệt kê toàn bộ sản phẩm đang bán để trang "Sản phẩm" không phụ thuộc vào một lĩnh vực cụ thể.
// Ưu tiên danh mục chính, sau đó đến danh mục được gán thêm; sản phẩm chưa phân loại vẫn được giữ lại.
export async function layTatCaSanPham() {
  const [rows] = await db.query<(RowDataPacket & { slug: string; nhom_con: string })[]>(`
    SELECT p.slug, COALESCE(
      (SELECT c.name FROM product_categories c WHERE c.id=p.category_id LIMIT 1),
      (SELECT c.name FROM product_category_links l
       JOIN product_categories c ON c.id=l.category_id
       WHERE l.product_id=p.id ORDER BY c.sort_order,c.id LIMIT 1),
      'Sản phẩm khác'
    ) nhom_con
    FROM products p
    WHERE p.status='published'
    ORDER BY COALESCE(p.published_at,p.created_at) DESC,p.id DESC
  `);
  return rows.map(({ slug, nhom_con }) => ({ slug, nhomCon: nhom_con }));
}

export async function laySanPhamTrangChu(categoryIds: number[]): Promise<SanPhamTrangChu[]> {
  if (categoryIds.length === 0) return [];

  const [rows] = await db.query<RowDataPacket[]>(`
    SELECT p.id,p.name,p.slug,p.sku,p.short_description,p.pricing_mode,p.unit,
      CAST(CASE WHEN p.pricing_mode='fixed' THEN p.price_vnd ELSE NULL END AS CHAR) list_price_vnd,
      CAST(CASE WHEN p.pricing_mode='fixed' THEN p.sale_price_vnd ELSE NULL END AS CHAR) sale_price_vnd,
      CAST(CASE WHEN p.pricing_mode='fixed'
        THEN COALESCE(p.sale_price_vnd,p.price_vnd) ELSE NULL END AS CHAR) price_vnd,
      i.id image_id
    FROM products p
    LEFT JOIN product_image_albums a ON a.product_id=p.id
    LEFT JOIN product_images i ON i.id=(
      SELECT cover.id
      FROM product_images cover
      WHERE cover.album_id=a.id
      ORDER BY cover.is_cover DESC,cover.sort_order,cover.id
      LIMIT 1
    )
    WHERE p.status='published' AND (p.category_id IN (?) OR EXISTS (
      SELECT 1 FROM product_category_links l
      WHERE l.product_id=p.id AND l.category_id IN (?)
    ))
    ORDER BY COALESCE(p.published_at,p.created_at) DESC,p.id DESC
    -- Mười sản phẩm tạo thành hai hàng ở bố cục năm cột trên màn hình lớn.
    LIMIT 10
  `, [categoryIds, categoryIds]);

  const tiers = await layBacBaoGia(rows.map((row) => Number(row.id)));
  return rows.map((row) => {
    const price = row.price_vnd === null ? null : Number(row.price_vnd);
    const listPrice = row.list_price_vnd === null ? null : Number(row.list_price_vnd);
    const salePrice = row.sale_price_vnd === null ? null : Number(row.sale_price_vnd);
    if ([price, listPrice, salePrice].some(value => value !== null && (!Number.isSafeInteger(value) || value <= 0))) {
      throw new Error(`Giá của sản phẩm ${row.sku} vượt giới hạn tính toán.`);
    }

    return {
      id: Number(row.id),
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      short_description: row.short_description,
      pricing_mode: row.pricing_mode,
      price_vnd: price,
      list_price_vnd: listPrice,
      sale_price_vnd: salePrice,
      quote_tiers: tiers.get(Number(row.id)) ?? [],
      unit: row.unit,
      image_id: row.image_id === null ? null : Number(row.image_id),
    };
  });
}
