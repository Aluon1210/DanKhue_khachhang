import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";

export type SearchProduct = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  price: number | null;
  imageId: number | null;
};

export async function timKiemSanPham(query: string): Promise<{ products: SearchProduct[]; hasMore: boolean }> {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return { products: [], hasMore: false };
  // Parameters and a literal LIKE escape keep user input out of SQL syntax.
  const terms = words.map((word) => `%${word.replace(/[!%_]/g, "!$&")}%`);
  const [rows] = await db.query<RowDataPacket[]>(`
    SELECT p.id,p.name,p.slug,p.sku,
      CASE WHEN p.pricing_mode='fixed' THEN COALESCE(p.sale_price_vnd,p.price_vnd) ELSE NULL END price,
      (SELECT i.id FROM product_images i
       JOIN product_image_albums a ON a.id=i.album_id
       WHERE a.product_id=p.id ORDER BY i.is_cover DESC,i.sort_order,i.id LIMIT 1) image_id
    FROM products p
    WHERE p.status='published' AND ${terms.map(() => "CONCAT_WS(' ',p.name,p.sku) COLLATE utf8mb4_unicode_ci LIKE ? ESCAPE '!'" ).join(" AND ")}
    ORDER BY p.name,p.id LIMIT 9
  `, terms);
  return {
    products: rows.slice(0, 8).map((row) => ({
      id: Number(row.id), name: row.name, slug: row.slug, sku: row.sku,
      price: row.price === null ? null : Number(row.price),
      imageId: row.image_id === null ? null : Number(row.image_id),
    })),
    hasMore: rows.length > 8,
  };
}
