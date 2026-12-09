import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { chuanHoaBacBaoGia, type BacBaoGia } from "./bao-gia";

export type SanPhamBaoGia = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  unit: string | null;
  short_description: string | null;
  stock_status: string;
  quote_base_price_vnd: number;
  quote_tiers: BacBaoGia[];
  quote_variants: {
    id: number;
    name: string;
    sku: string;
    unit: string | null;
    stock_status: string;
    attributes: Record<string, string | number>;
  }[];
};

function docThuocTinhBienThe(value: unknown): Record<string, string | number> {
  let parsed = value;
  if (typeof parsed === "string" && parsed) {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      throw new Error("Thuộc tính biến thể không đúng định dạng.");
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

  const attributes: Record<string, string | number> = {};
  for (const [key, item] of Object.entries(parsed)) {
    if (typeof item === "string" || (typeof item === "number" && Number.isFinite(item))) attributes[key] = item;
  }
  return attributes;
}

export async function laySanPhamBaoGia(): Promise<SanPhamBaoGia[]> {
  const [rows] = await db.query<RowDataPacket[]>(`
    SELECT id,name,slug,sku,unit,short_description,stock_status,
      CAST(quote_base_price_vnd AS CHAR) quote_base_price_vnd
    FROM products
    WHERE status='published' AND pricing_mode='quote'
      AND quote_base_price_vnd IS NOT NULL AND quote_base_price_vnd > 0
    ORDER BY name,id
  `);
  if (!rows.length) return [];

  const ids = rows.map((row) => Number(row.id));
  const placeholders = ids.map(() => "?").join(",");
  const [tierRows] = await db.query<RowDataPacket[]>(
    `SELECT product_id,quantity_from,quantity_to,discount_type,discount_value
      FROM product_quote_tiers WHERE product_id IN (${placeholders})
      ORDER BY product_id,quantity_from`,
    ids,
  );
  const [variantRows] = await db.query<RowDataPacket[]>(
    `SELECT id,product_id,name,sku,unit,stock_status,attributes
      FROM product_variants
      WHERE product_id IN (${placeholders}) AND status='published' AND pricing_mode='quote'
      ORDER BY product_id,is_default DESC,sort_order,id`,
    ids,
  );
  const tiers = new Map<number, BacBaoGia[]>();
  for (const row of tierRows) {
    const id = Number(row.product_id);
    tiers.set(id, [...(tiers.get(id) ?? []), {
      quantity_from: Number(row.quantity_from),
      quantity_to: Number(row.quantity_to),
      discount_type: row.discount_type,
      discount_value: Number(row.discount_value),
    }]);
  }
  const variants = new Map<number, SanPhamBaoGia["quote_variants"]>();
  for (const row of variantRows) {
    const attributes = docThuocTinhBienThe(row.attributes);
    const id = Number(row.product_id);
    variants.set(id, [...(variants.get(id) ?? []), {
      id: Number(row.id),
      name: row.name,
      sku: row.sku,
      unit: row.unit,
      stock_status: row.stock_status,
      attributes,
    }]);
  }

  return rows.map((row) => {
    const basePrice = Number(row.quote_base_price_vnd);
    if (!Number.isSafeInteger(basePrice) || basePrice <= 0) throw new Error(`Giá nền của sản phẩm ${row.sku} vượt giới hạn tính toán.`);
    const productTiers = chuanHoaBacBaoGia(JSON.stringify(tiers.get(Number(row.id)) ?? []), basePrice);
    return {
      id: Number(row.id),
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      unit: row.unit,
      short_description: row.short_description,
      stock_status: row.stock_status,
      quote_base_price_vnd: basePrice,
      quote_tiers: productTiers,
      quote_variants: variants.get(Number(row.id)) ?? [],
    };
  });
}
