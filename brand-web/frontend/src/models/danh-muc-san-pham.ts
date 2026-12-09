import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import type { Category } from "./cay-danh-muc";

// Dùng chung cây danh mục cho trang chủ, trang danh mục và biểu mẫu sản phẩm.
export const listCategories = cache(async (): Promise<Category[]> => {
  const [rows] = await db.query<(Category & RowDataPacket)[]>(
    "SELECT id,name,slug,parent_id,description,image_id,display_type,sort_order,sector_slug FROM product_categories ORDER BY sort_order,id"
  );
  return rows.map(row => ({ ...row }));
});

// Bao gồm cả danh mục chính của dữ liệu cũ lẫn các danh mục được gán thêm.
export async function publishedInCategories(ids: number[]) {
  const [rows] = await db.query<(RowDataPacket & {id:number; name:string; slug:string; sku:string})[]>(
    `SELECT p.id,p.name,p.slug,p.sku FROM products p
     WHERE p.status='published' AND (p.category_id IN (?) OR EXISTS (
       SELECT 1 FROM product_category_links l WHERE l.product_id=p.id AND l.category_id IN (?)
     )) ORDER BY p.name,p.id`, [ids, ids]);
  return rows;
}
