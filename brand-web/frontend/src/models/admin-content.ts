import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { isSector, productSector } from "../app/quan-tri/linh-vuc-bien-the";

export type Resource = "products" | "posts";
export type ContentInput = Record<string, string | number | null>;

const tables = { products: "products", posts: "posts" } as const;

export async function listContent(resource: Resource, search: string, status: string, page: number, authorId?: number) {
  const table = tables[resource];
  const title = resource === "products" ? "name" : "title";
  const where = `WHERE (? = '' OR ${title} LIKE ? OR slug LIKE ?${resource === "products" ? " OR sku LIKE ?" : ""}) AND (? = '' OR status = ?)${authorId ? " AND author_id = ?" : ""}`;
  const params = [search, `%${search}%`, `%${search}%`, ...(resource === "products" ? [`%${search}%`] : []), status, status, ...(authorId ? [authorId] : [])];
  const [count] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) total FROM ${table} ${where}`, params);
  const [items] = await db.query<RowDataPacket[]>(`SELECT id, ${title} AS title, slug, status, ${resource === "products" ? "sku, stock_status, pricing_mode, price_vnd, sale_price_vnd," : "excerpt,"} updated_at, published_at FROM ${table} ${where} ORDER BY updated_at DESC, id DESC LIMIT 20 OFFSET ?`, [...params, (page - 1) * 20]);
  return { items, total: Number(count[0].total), page, perPage: 20 };
}

export async function getContent(resource: Resource, id: number) {
  const [rows] = await db.execute<RowDataPacket[]>(`SELECT * FROM ${tables[resource]} WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function listCategories() {
  const [rows] = await db.query<RowDataPacket[]>("SELECT id, name FROM product_categories ORDER BY name");
  return rows;
}

export async function createContent(resource: Resource, values: ContentInput, userId: number) {
  if (resource === "products") {
    const [result] = await db.execute<ResultSetHeader>("INSERT INTO products (category_id,sku,name,slug,short_description,description,unit,pricing_mode,price_vnd,sale_price_vnd,stock_status,status,published_at,created_by,updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,IF(?='published',NOW(),NULL),?,?)", [values.category_id, values.sku, values.name, values.slug, values.short_description, values.description, values.unit, values.pricing_mode, values.price_vnd, values.sale_price_vnd, values.stock_status, values.status, values.status, userId, userId]);
    return result.insertId;
  }
  const category = Object.hasOwn(values, "category_id") ? { category_id: values.category_id } : {};
  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO posts SET ?, published_at=IF(?='published',NOW(),NULL), created_at=NOW(), updated_at=NOW()",
    [{ author_id: userId, title: values.title, slug: values.slug, excerpt: values.excerpt, content: values.content, status: values.status, ...category }, values.status],
  );
  return result.insertId;
}

export async function updateContent(resource: Resource, id: number, values: ContentInput, userId: number) {
  if (resource === "products") {
    await db.execute("UPDATE products SET category_id=?,sku=?,name=?,slug=?,short_description=?,description=?,unit=?,pricing_mode=?,price_vnd=?,sale_price_vnd=?,stock_status=?,status=?,published_at=CASE WHEN ?='published' THEN COALESCE(published_at,NOW()) ELSE NULL END,updated_by=? WHERE id=?", [values.category_id, values.sku, values.name, values.slug, values.short_description, values.description, values.unit, values.pricing_mode, values.price_vnd, values.sale_price_vnd, values.stock_status, values.status, values.status, userId, id]);
  } else {
    const category = Object.hasOwn(values, "category_id") ? { category_id: values.category_id } : {};
    await db.query(
      "UPDATE posts SET ?, published_at=CASE WHEN ?='published' THEN COALESCE(published_at,NOW()) ELSE NULL END WHERE id=?",
      [{ title: values.title, slug: values.slug, excerpt: values.excerpt, content: values.content, status: values.status, ...category }, values.status, id],
    );
  }
}

export async function deleteContent(resource: Resource, id: number) {
  await db.execute(`DELETE FROM ${tables[resource]} WHERE id=?`, [id]);
}

export async function listVariants(search: string, productId?: number) {
  const term = `%${search}%`;
  const where = `WHERE (? = '' OR v.sku LIKE ? OR v.name LIKE ? OR p.name LIKE ?)${productId ? ' AND v.product_id = ?' : ''}`;
  const params = productId ? [search, term, term, term, productId] : [search, term, term, term];
  const [rows] = await db.query<RowDataPacket[]>(`SELECT v.*, p.name AS product_name FROM product_variants v JOIN products p ON p.id=v.product_id ${where} ORDER BY v.updated_at DESC, v.id DESC`, params);
  return rows;
}

export async function getVariant(id: number) {
  const [rows] = await db.execute<RowDataPacket[]>("SELECT v.*, p.name AS product_name FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=? LIMIT 1", [id]);
  return rows[0] ?? null;
}

export async function saveVariant(id: number | null, values: Record<string, string | number | null> & {product_id:number; attributes:string}, expectedField?: string) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [products] = await conn.execute<RowDataPacket[]>("SELECT variant_field_slug,category_id,(SELECT GROUP_CONCAT(category_id) FROM product_category_links WHERE product_id=p.id) category_ids FROM products p WHERE id=? FOR UPDATE",[values.product_id]);
    const parent = products[0];
    if (!parent) throw new Error("Không tìm thấy sản phẩm.");
    let field = parent.variant_field_slug;
    if (!isSector(field)) {
      const [categories] = await conn.query<RowDataPacket[]>("SELECT id,COALESCE(sector_slug,slug) slug,parent_id FROM product_categories");
      field = productSector({category_id:parent.category_id,category_ids:parent.category_ids},new Map(categories.map(c=>[c.id,{id:c.id,slug:c.slug,parent_id:c.parent_id}])));
    }
    if ((!field && id===null) || (expectedField!==undefined && (field??"")!==expectedField)) throw new Error("Lĩnh vực sản phẩm đã thay đổi hoặc chưa được chọn. Hãy tải lại sản phẩm.");
    let original: Record<string,unknown> = {};
    if(id!==null){
      const [previous]=await conn.execute<RowDataPacket[]>("SELECT attributes FROM product_variants WHERE id=? FOR UPDATE",[id]);
      if(!previous.length)throw new Error("Biến thể đã bị xóa. Tải lại danh sách để kiểm tra.");
      original=JSON.parse(previous[0].attributes || "{}");
    }
    if(field){
      const [defs]=await conn.execute<RowDataPacket[]>("SELECT code,label,data_type,allowed_values,is_required FROM variant_attribute_definitions WHERE field_slug=? AND is_active=1",[field]);
      const attrs=JSON.parse(values.attributes);
      if(attrs && typeof attrs==="object" && !Array.isArray(attrs)){
        for(const key of Object.keys(attrs)){
          const val=attrs[key];
          if(original && Object.hasOwn(original,key) && JSON.stringify(original[key])===JSON.stringify(val))continue;
          const def=defs.find(d=>d.code===key);
          if(!def)throw new Error("Thuộc tính không thuộc lĩnh vực đã chọn.");
          const valid=def.data_type==="integer"?Number.isSafeInteger(val):def.data_type==="decimal"?Number.isFinite(val):def.data_type==="boolean"?typeof val==="boolean":def.data_type==="option"?JSON.parse(def.allowed_values||"[]").includes(val):typeof val==="string";
          if(!valid)throw new Error("Giá trị không hợp lệ cho "+def.label+".");
        }
        if(defs.some(d=>d.is_required && (attrs[d.code]==null || attrs[d.code]==="")))throw new Error("Hãy nhập đủ thuộc tính bắt buộc.");
      }else if(!id||JSON.stringify(attrs)!==JSON.stringify(original))throw new Error("Thuộc tính phải là các cặp tên và giá trị.");
    }
    if(id===null){
      const [result]=await conn.query<ResultSetHeader>("INSERT INTO product_variants SET ?,created_at=NOW(),updated_at=NOW()",[values]);
      id=result.insertId;
    }else await conn.query("UPDATE product_variants SET ?,updated_at=NOW() WHERE id=?",[values,id]);
    await conn.execute("UPDATE products SET product_type='variable' WHERE id=? AND (product_type IS NULL OR product_type<>'variable')",[values.product_id]);
    await conn.commit();
    return id;
  }catch(error){await conn.rollback();throw error}
  finally{conn.release()}
}

export async function deleteVariant(id: number) { await db.execute("DELETE FROM product_variants WHERE id=?", [id]); }
