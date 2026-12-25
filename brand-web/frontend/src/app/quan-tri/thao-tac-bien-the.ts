"use server";

import { createHash } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { db } from "@/lib/co-so-du-lieu";
import { getAccount } from "../actions";
import { normalizeVariant } from "@/models/chuan-hoa-bien-the";
import {
  cacTruc, docCauHinh, docJson, doiTuong, giaTriDaChon, giaTriTheoKieu, maToHop,
  MAX_BIEN_THE_MOI, MAX_THUOC_TINH, nhanThuocTinh,
  type CauHinhBienThe, type DongBienThe, type DuLieuBienThe, type ThuocTinhSanPham,
} from "@/models/cau-hinh-bien-the";
import { isSector, productSector, type Attribute, type Sector } from "./linh-vuc-bien-the";

class LoiBienThe extends Error {}
type ThayDoi =
  | { kind: "attributes"; attributes: ThuocTinhSanPham[] }
  | { kind: "variations"; defaults: CauHinhBienThe["defaults"]; rows: DongBienThe[] };

async function giaoDich<T>(token: string, run: (conn: PoolConnection) => Promise<T>) {
  const account = await getAccount(token);
  if (!account || !["editor", "admin"].includes(account.role)) throw new LoiBienThe("Bạn cần quyền chỉnh sửa sản phẩm.");
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await run(conn);
    await conn.commit();
    return { data: result };
  } catch (error) {
    await conn.rollback();
    if (error instanceof LoiBienThe) return { error: error.message };
    if ((error as {code?: string}).code === "ER_DUP_ENTRY") return { error: "SKU biến thể đã tồn tại. Kiểm tra lại các mã SKU." };
    if ((error as {code?: string}).code === "ER_ROW_IS_REFERENCED_2") return { error: "Biến thể đang được sử dụng. Bạn có thể chuyển biến thể sang trạng thái Lưu trữ." };
    throw error;
  } finally {
    conn.release();
  }
}

function docDinhNghia(row: RowDataPacket): Attribute {
  return {
    field_slug: row.field_slug, code: row.code, label: row.label, unit: row.unit,
    data_type: row.data_type, is_required: row.is_required,
    allowed_values: (docJson(row.allowed_values) ?? []) as string[],
  };
}

// Đọc thông số và lựa chọn cũ vào cấu hình khi sản phẩm chưa từng lưu thuộc tính theo từng dòng.
function khoiTaoCauHinh(catalog: string | null, definitions: Attribute[], rows: DongBienThe[]): CauHinhBienThe {
  const attributes = new Map<string, ThuocTinhSanPham>();
  for (const row of rows) {
    if (!doiTuong(row.attributes)) continue;
    for (const [key, value] of Object.entries(row.attributes)) {
      if (!["string", "number", "boolean"].includes(typeof value) || String(value).trim() === "") continue;
      const definition = definitions.find(def => def.code === key);
      const attr = attributes.get(key) ?? {
        key, label: definition?.label ?? key.replaceAll("_", " "), global: definition?.field_slug ?? null,
        type: definition?.data_type ?? "text", unit: definition?.unit ?? null, values: [], visible: true, variation: true,
      };
      if (!attr.values.includes(String(value))) attr.values.push(String(value));
      attributes.set(key, attr);
    }
  }
  const inCatalog = new Map<string, ThuocTinhSanPham>();
  for (const line of (catalog ?? "").split(/\r?\n/)) {
    const index = line.indexOf(":");
    const label = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (index < 1 || !label || !value) continue;
    const match = [...attributes.values()].find(attr => nhanThuocTinh(attr).toLowerCase() === label.toLowerCase());
    if (match) {
      const definition = definitions.find(def => def.code === match.key && def.field_slug === match.global);
      for (const option of value.split(/\s*\|\s*|,\s+/)) {
        const parsed = giaTriTheoKieu(option, match.type);
        if (parsed === undefined || (match.type === "option" && !definition?.allowed_values.includes(String(parsed)))) continue;
        if (!match.values.includes(String(parsed))) match.values.push(String(parsed));
      }
      inCatalog.set(match.key, match);
      continue;
    }
    const key = `thong_so_cu_${createHash("sha256").update(label).digest("hex").slice(0, 16)}`;
    const values = [...new Set([...(inCatalog.get(key)?.values ?? []), ...value.split("|").map(entry => entry.trim()).filter(Boolean)])];
    inCatalog.set(key, { key, label, values, global: null, type: "text", unit: null, visible: true, variation: false });
  }
  const all = [...new Map([...inCatalog, ...attributes]).values()];
  const preferred = rows.find(row => row.is_default && row.status === "published");
  const defaults = preferred ? Object.fromEntries(cacTruc(all)
    .map(axis => [axis.key, giaTriDaChon(preferred.attributes, axis.key)]).filter(([, value]) => value)) : {};
  return { attributes: all, defaults };
}

async function docDuLieu(conn: PoolConnection, id: number, lock = false): Promise<DuLieuBienThe> {
  if (!Number.isSafeInteger(id) || id < 1) throw new LoiBienThe("Mã sản phẩm không hợp lệ.");
  const [products] = await conn.execute<RowDataPacket[]>(`SELECT p.product_type,p.catalog_attributes,p.variation_configuration,p.variant_field_slug,p.category_id,
    (SELECT GROUP_CONCAT(category_id ORDER BY category_id) FROM product_category_links WHERE product_id=p.id) category_ids
    FROM products p WHERE p.id=?${lock ? " FOR UPDATE" : ""}`, [id]);
  const product = products[0];
  if (!product) throw new LoiBienThe("Không tìm thấy sản phẩm.");
  const [found] = await conn.execute<RowDataPacket[]>(`SELECT id,name,sku,attributes,unit,status,pricing_mode,
    CAST(price_vnd AS CHAR) price_vnd,stock_status,is_default,sort_order
    FROM product_variants WHERE product_id=? ORDER BY sort_order,id${lock ? " FOR UPDATE" : ""}`, [id]);
  const [images] = await conn.execute<RowDataPacket[]>(`SELECT vi.variant_id,vi.media_id FROM product_variant_images vi
    JOIN product_variants v ON v.id=vi.variant_id WHERE v.product_id=? ORDER BY vi.variant_id,vi.sort_order`, [id]);
  const imageIds = new Map<number, number[]>();
  for (const image of images) {
    const variantId = Number(image.variant_id);
    imageIds.set(variantId, [...(imageIds.get(variantId) ?? []), Number(image.media_id)]);
  }
  if (product.product_type === "simple" || (!product.product_type && !found.length)) {
    throw new LoiBienThe("Lưu loại sản phẩm có biến thể trước khi quản lý quy cách.");
  }
  let field = product.variant_field_slug;
  if (!isSector(field)) {
    const [categories] = await conn.query<RowDataPacket[]>("SELECT id,COALESCE(sector_slug,slug) slug,parent_id FROM product_categories");
    field = productSector({
      category_id: product.category_id, category_ids: product.category_ids,
    }, new Map(categories.map(row => [row.id, { id: row.id, slug: row.slug, parent_id: row.parent_id }])));
  }
  const [defined] = field ? await conn.execute<RowDataPacket[]>(
    "SELECT * FROM variant_attribute_definitions WHERE field_slug=? AND is_active=1 ORDER BY sort_order,id", [field],
  ) : [[]];
  const definitions = defined.map(docDinhNghia);
  const rows = found.map(row => ({
    id: Number(row.id), key: String(row.id), name: row.name, sku: row.sku, attributes: docJson(row.attributes),
    unit: row.unit ?? "", status: row.status, pricing_mode: row.pricing_mode, price_vnd: row.price_vnd ?? "",
    stock_status: row.stock_status, is_default: Boolean(row.is_default), sort_order: Number(row.sort_order), image_ids: imageIds.get(Number(row.id)) ?? [],
  }));
  const config = docCauHinh(product.variation_configuration) ?? khoiTaoCauHinh(product.catalog_attributes, definitions, rows);
  const revision = createHash("sha256").update(JSON.stringify([field, config, rows])).digest("hex");
  return { revision, config, definitions, rows };
}

export async function taiCauHinhBienThe(token: string, id: number) {
  return giaoDich(token, conn => docDuLieu(conn, id));
}

function kiemTraMacDinh(attributes: ThuocTinhSanPham[], defaults: unknown) {
  if (!doiTuong(defaults)) throw new LoiBienThe("Giá trị mặc định không hợp lệ.");
  return Object.fromEntries(cacTruc(attributes).flatMap(axis => {
    const value = defaults[axis.key];
    return typeof value === "string" && axis.values.includes(value) ? [[axis.key, value]] : [];
  }));
}

function chuanHoaThuocTinh(input: ThuocTinhSanPham[], current: DuLieuBienThe) {
  if (!Array.isArray(input) || input.length > Math.max(MAX_THUOC_TINH, current.config.attributes.length)) {
    throw new LoiBienThe("Sản phẩm chỉ có thể thêm tối đa 50 thuộc tính.");
  }
  const keys = new Set<string>();
  const labels = new Set<string>();
  return input.map(attr => {
    if (!attr || typeof attr.key !== "string" || typeof attr.label !== "string" || !Array.isArray(attr.values) ||
        typeof attr.visible !== "boolean" || typeof attr.variation !== "boolean" || keys.has(attr.key)) {
      throw new LoiBienThe("Có thuộc tính bị trùng hoặc không hợp lệ.");
    }
    const previous = current.config.attributes.find(item => item.key === attr.key);
    const def = current.definitions.find(item => item.code === attr.key && item.field_slug === attr.global);
    if (previous ? previous.global !== attr.global : !def && (attr.global !== null || !/^tuy_chinh_[0-9a-f]{32}$/.test(attr.key))) {
      throw new LoiBienThe("Thuộc tính dùng chung không còn thuộc lĩnh vực của sản phẩm.");
    }
    const label = def?.label ?? attr.label.trim();
    const unit = def?.unit ?? previous?.unit ?? null;
    const type = def?.data_type ?? previous?.type ?? "text";
    const displayLabel = nhanThuocTinh({ label, unit }).toLowerCase();
    if (!label || label.length > Math.max(160, previous?.label.length ?? 0) || labels.has(displayLabel)) {
      throw new LoiBienThe("Mỗi thuộc tính cần tên riêng, tối đa 160 ký tự.");
    }
    if (attr.values.length > Math.max(200, previous?.values.length ?? 0) ||
        attr.values.some(value => typeof value !== "string")) throw new LoiBienThe(`Có quá nhiều giá trị cho ${label}.`);
    const values = [...new Set(attr.values.map(value => value.trim()).filter(Boolean).map(value => {
      const parsed = giaTriTheoKieu(value, type);
      if ((value.length > 160 || parsed === undefined ||
          (type === "option" && !def?.allowed_values.includes(value))) && !previous?.values.includes(value)) {
        throw new LoiBienThe(`Giá trị “${value.slice(0, 80)}” không hợp lệ cho ${label}.`);
      }
      return parsed === undefined ? value : String(parsed);
    }))];
    if (!values.length) throw new LoiBienThe(`Nhập ít nhất một giá trị cho ${label}.`);
    keys.add(attr.key);
    labels.add(displayLabel);
    return { key: attr.key, label, global: def?.field_slug ?? previous?.global ?? null, type, unit, values, visible: attr.visible, variation: attr.variation };
  });
}

async function luuCacDong(conn: PoolConnection, productId: number, current: DuLieuBienThe, rows: DongBienThe[]) {
  if (!Array.isArray(rows) || rows.length > current.rows.length + MAX_BIEN_THE_MOI ||
      rows.filter(row => row?.id === null).length > MAX_BIEN_THE_MOI) {
    throw new LoiBienThe("Chỉ có thể thêm tối đa 200 biến thể mỗi lần lưu.");
  }
  const previousById = new Map(current.rows.map(row => [row.id, row]));
  const axes = cacTruc(current.config.attributes);
  const combos = new Map<string, boolean>();
  const kept = new Set<number>();
  const reordered = rows.length !== current.rows.length || current.rows.some((item, position) => item.id !== rows[position]?.id);
  const allImages = new Set<number>();
  for (const row of rows) {
    if (!Array.isArray(row?.image_ids) || row.image_ids.length > 50 || new Set(row.image_ids).size !== row.image_ids.length ||
        row.image_ids.some(id => !Number.isSafeInteger(id) || id < 1)) throw new LoiBienThe("Album ảnh biến thể không hợp lệ (tối đa 50 ảnh).");
    row.image_ids.forEach(id => allImages.add(id));
  }
  if (allImages.size) {
    const [media] = await conn.query<RowDataPacket[]>("SELECT id FROM product_description_media WHERE id IN (?)", [[...allImages]]);
    if (media.length !== allImages.size) throw new LoiBienThe("Một ảnh trong album không còn tồn tại. Tải lại dữ liệu và chọn ảnh khác.");
  }
  const updates = rows.map((row, index) => {
    const previous = previousById.get(row?.id);
    if (!row || (row.id !== null && (!previous || kept.has(row.id))) ||
        [row.name, row.sku, row.unit, row.status, row.pricing_mode, row.price_vnd, row.stock_status].some(value => typeof value !== "string")) {
      throw new LoiBienThe("Danh sách biến thể không hợp lệ.");
    }
    if (row.id !== null) kept.add(row.id);
    const raw = doiTuong(previous?.attributes) ? previous.attributes : {};
    const attrs = { ...raw };
    const changed = !previous || axes.some(axis => giaTriDaChon(row.attributes, axis.key) !== giaTriDaChon(previous.attributes, axis.key));
    if (changed) {
      if (!axes.length) throw new LoiBienThe("Chọn thuộc tính dùng cho biến thể trước khi thêm tổ hợp.");
      for (const axis of axes) {
        const value = giaTriDaChon(row.attributes, axis.key);
        const parsed = giaTriTheoKieu(value, axis.type);
        if (!axis.values.includes(value) || parsed === undefined) throw new LoiBienThe(`Chọn giá trị hợp lệ cho ${axis.label} trong biến thể ${row.sku}.`);
        attrs[axis.key] = parsed;
      }
    }
    const combo = maToHop(attrs, axes);
    if (combo && combos.has(combo) && (changed || combos.get(combo))) {
      throw new LoiBienThe("Có hai biến thể trùng tổ hợp thuộc tính.");
    }
    if (combo) combos.set(combo, changed);
    const sortOrder = reordered ? index : previous?.sort_order ?? index;
    if (previous && !changed &&
        JSON.stringify({ ...previous, attributes: null }) === JSON.stringify({ ...row, attributes: null })) {
      return previous.sort_order === sortOrder ? null : { id: row.id, values: { sort_order: sortOrder }, images: row.image_ids, imagesChanged: false };
    }
    try {
      const values = normalizeVariant({
        product_id: String(productId), sku: row.sku, name: row.name, attributes: JSON.stringify(changed ? attrs : previous?.attributes ?? {}),
        unit: row.unit, status: row.status, pricing_mode: row.pricing_mode, price_vnd: row.price_vnd,
        stock_status: row.stock_status, is_default: previous?.is_default ? "1" : "0", sort_order: String(sortOrder),
      });
      return { id: row.id, values: { ...values, attributes: !changed && previous?.attributes == null ? null : values.attributes }, images: row.image_ids, imagesChanged: !previous || JSON.stringify(previous.image_ids) !== JSON.stringify(row.image_ids) };
    } catch (error) {
      throw new LoiBienThe(`${row.sku || "Biến thể mới"} · ${(error as Error).message}`);
    }
  });
  const deleted = current.rows.flatMap(row => row.id !== null && !kept.has(row.id) ? [row.id] : []);
  if (deleted.length) await conn.query("DELETE FROM product_variants WHERE product_id=? AND id IN (?)", [productId, deleted]);
  for (const update of updates) {
    if (!update) continue;
    let variantId = update.id;
    if (update.id === null) {
      const [inserted] = await conn.query<import("mysql2").ResultSetHeader>("INSERT INTO product_variants SET ?,created_at=NOW(),updated_at=NOW()", [update.values]);
      variantId = inserted.insertId;
    } else {
      await conn.query("UPDATE product_variants SET ?,updated_at=NOW() WHERE id=? AND product_id=?", [update.values, update.id, productId]);
    }
    if (update.imagesChanged) {
      await conn.execute("DELETE FROM product_variant_images WHERE variant_id=?", [variantId]);
      for (const [index, mediaId] of update.images.entries()) {
        await conn.execute("INSERT INTO product_variant_images (variant_id,media_id,sort_order) VALUES (?,?,?)", [variantId, mediaId, index]);
      }
    }
  }
}

export async function luuCauHinhBienThe(token: string, id: number, revision: string, change: ThayDoi) {
  return giaoDich(token, async conn => {
    const current = await docDuLieu(conn, id, true);
    if (current.revision !== revision) throw new LoiBienThe("Sản phẩm đã được chỉnh sửa ở nơi khác. Tải lại dữ liệu biến thể trước khi lưu.");
    const { config } = current;
    if (change?.kind === "attributes") {
      config.attributes = chuanHoaThuocTinh(change.attributes, current);
      config.defaults = kiemTraMacDinh(config.attributes, config.defaults);
    } else if (change?.kind === "variations") {
      config.defaults = kiemTraMacDinh(config.attributes, change.defaults);
      await luuCacDong(conn, id, current, change.rows);
    } else throw new LoiBienThe("Thao tác lưu không hợp lệ.");
    await conn.execute("UPDATE products SET variation_configuration=? WHERE id=?", [JSON.stringify(config), id]);
    return docDuLieu(conn, id);
  });
}

export async function themGiaTriDungChung(token: string, sector: Sector, code: string, raw: string) {
  return giaoDich(token, async conn => {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!isSector(sector) || !value || value.length > 160 || /[|\r\n]/.test(value)) {
      throw new LoiBienThe("Nhập giá trị hợp lệ, tối đa 160 ký tự.");
    }
    const [rows] = await conn.execute<RowDataPacket[]>(
      "SELECT * FROM variant_attribute_definitions WHERE field_slug=? AND code=? AND is_active=1 FOR UPDATE", [sector, code],
    );
    if (!rows.length || !["text", "option"].includes(rows[0].data_type)) throw new LoiBienThe("Thuộc tính này không hỗ trợ thêm lựa chọn dùng chung.");
    const def = docDinhNghia(rows[0]);
    if (!def.allowed_values.includes(value)) {
      if (def.allowed_values.length >= 200) throw new LoiBienThe("Thuộc tính dùng chung đã có đủ 200 giá trị.");
      def.allowed_values.push(value);
      await conn.execute("UPDATE variant_attribute_definitions SET allowed_values=?,updated_at=NOW() WHERE id=?", [JSON.stringify(def.allowed_values), rows[0].id]);
    }
    return def;
  });
}
