"use server";

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/co-so-du-lieu";
import { categorySlug, displayTypes, type Category } from "@/models/cay-danh-muc";
import { listCategories } from "@/models/danh-muc-san-pham";
import { getAccount } from "../actions";

async function authorize(token: string) {
  const user = await getAccount(token);
  if (!user || !["editor","admin"].includes(user.role)) throw new Error("Bạn cần quyền quản lý sản phẩm.");
}

export async function adminCategories(token: string) {
  await authorize(token);
  const categories = await listCategories();
  const [counts] = await db.query<RowDataPacket[]>(`SELECT category_id, COUNT(*) total FROM (
    SELECT id product_id,category_id FROM products WHERE category_id IS NOT NULL
    UNION SELECT product_id,category_id FROM product_category_links
  ) assigned GROUP BY category_id`);
  const totals = new Map(counts.map(row => [row.category_id, Number(row.total)]));
  return categories.map(c => ({...c, total: totals.get(c.id) ?? 0}));
}

type SaveResult = {category: Category; error?: never} | {category?: never; error:string};
class CategoryError extends Error {}
export async function saveCategory(token: string, id: number | null, form: FormData): Promise<SaveResult> {
  await authorize(token);
  const name = String(form.get("name") ?? "").trim();
  const explicitSlug = String(form.get("slug") ?? "").trim();
  const baseSlug = categorySlug(explicitSlug || name);
  const parent = form.get("parent_id") ? Number(form.get("parent_id")) : null;
  const image = form.get("image_id") ? Number(form.get("image_id")) : null;
  const description = String(form.get("description") ?? "").trim() || null;
  const display = String(form.get("display_type") ?? "default");
  const order = Number(form.get("sort_order") ?? 0);
  if (!name || name.length > 160 || !baseSlug || baseSlug.length > 180 || (description?.length ?? 0) > 10000 ||
      !Object.hasOwn(displayTypes, display) || !Number.isSafeInteger(order) || order < 0 || order > 4294967295 ||
      [id,parent,image].some(value => value !== null && (!Number.isSafeInteger(value) || value < 1))) {
    return {error:"Kiểm tra tên, đường dẫn và các trường của danh mục."};
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // Khóa cây trước khi đổi cha để hai phiên chỉnh sửa không tạo thành vòng lặp.
    const [rows] = await conn.query<(RowDataPacket & Category)[]>("SELECT id,parent_id,slug,sector_slug FROM product_categories ORDER BY id FOR UPDATE");
    const byId = new Map(rows.map(c => [c.id,c]));
    if ((id !== null && !byId.has(id)) || (parent !== null && !byId.has(parent))) throw new CategoryError("Danh mục đã thay đổi. Hãy tải lại danh sách.");
    const seen = new Set([id]);
    for (let p = parent; p !== null; p = byId.get(p)?.parent_id ?? null) {
      if (seen.has(p)) throw new CategoryError("Danh mục cha không thể là chính nó hoặc một danh mục con của nó.");
      seen.add(p);
    }
    const occupied = new Set(rows.filter(c => c.id !== id).map(c => c.slug));
    const sector = id === null ? null : byId.get(id)!.sector_slug;
    // Các địa chỉ lĩnh vực cũ vẫn dẫn về đúng nội dung sau khi đổi đường dẫn.
    for (const reserved of ["bao-ho-lao-dong","thiet-bi-vat-tu","van-phong-pham-tron-goi","van-phong-pham","trang-phuc-dong-phuc"]) {
      if (reserved !== byId.get(id ?? 0)?.slug && reserved !== sector &&
          !(reserved === "van-phong-pham" && sector === "van-phong-pham-tron-goi")) occupied.add(reserved);
    }
    if (explicitSlug && occupied.has(baseSlug)) throw new CategoryError("Đường dẫn đã được sử dụng. Hãy chọn đường dẫn khác.");
    let slug = baseSlug;
    for (let suffix = 2; occupied.has(slug); suffix++) slug = baseSlug + "-" + suffix;
    const values = {name,slug,parent_id:parent,description,image_id:image,display_type:display as Category["display_type"],sort_order:order};
    if (id === null) {
      const [insert] = await conn.query<ResultSetHeader>("INSERT INTO product_categories SET ?", [values]);
      id = insert.insertId;
    } else await conn.query("UPDATE product_categories SET ? WHERE id=?", [values,id]);
    await conn.commit();
    revalidatePath("/");
    revalidatePath("/danh-muc/[linhVuc]","page");
    return {category:{id,sector_slug:sector,...values}};
  } catch (error) {
    await conn.rollback();
    if(error instanceof CategoryError)return {error:error.message};
    throw error;
  } finally {conn.release();}
}

// Xóa nhãn phân loại, chuyển các nhánh còn lại lên tổ tiên gần nhất và giữ sản phẩm.
export async function deleteCategories(token: string, ids: number[]) {
  await authorize(token);
  if (!Array.isArray(ids) || !ids.length || ids.some(id => !Number.isSafeInteger(id) || id < 1)) throw new Error("Hãy chọn danh mục cần xóa.");
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<RowDataPacket[]>("SELECT id,parent_id FROM product_categories ORDER BY id FOR UPDATE");
    const parents = new Map<number,number|null>(rows.map(row => [row.id,row.parent_id]));
    const removed = new Set(ids);
    for (const row of rows) {
      if (removed.has(row.id) || !removed.has(row.parent_id)) continue;
      let parent: number | null = row.parent_id;
      while (parent !== null && removed.has(parent)) parent = parents.get(parent) ?? null;
      await conn.execute("UPDATE product_categories SET parent_id=? WHERE id=?", [parent,row.id]);
    }
    await conn.query("DELETE FROM product_categories WHERE id IN (?)", [ids]);
    await conn.commit();
  } catch (error) { await conn.rollback(); throw error; }
  finally { conn.release(); }
  revalidatePath("/");
  revalidatePath("/danh-muc/[linhVuc]","page");
}
