import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";

export type SanPhamTrangChu = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  short_description: string | null;
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  unit: string | null;
  image_id: number | null;
};

export async function laySanPhamTrangChu(categoryIds: number[]): Promise<SanPhamTrangChu[]> {
  if (categoryIds.length === 0) return [];

  const [rows] = await db.query<RowDataPacket[]>(`
    SELECT p.id,p.name,p.slug,p.sku,p.short_description,p.pricing_mode,p.unit,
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
    LIMIT 12
  `, [categoryIds, categoryIds]);

  return rows.map((row) => {
    const price = row.price_vnd === null ? null : Number(row.price_vnd);
    if (price !== null && (!Number.isSafeInteger(price) || price <= 0)) {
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
      unit: row.unit,
      image_id: row.image_id === null ? null : Number(row.image_id),
    };
  });
}
