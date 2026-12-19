import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import type { BacBaoGia } from "./bao-gia";

export async function layBacBaoGia(productIds: number[]) {
  const tiers = new Map<number, BacBaoGia[]>();
  if (!productIds.length) return tiers;
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT product_id,quantity_from,quantity_to,discount_type,discount_value FROM product_quote_tiers WHERE product_id IN (?) ORDER BY product_id,quantity_from",
    [productIds],
  );
  for (const row of rows) {
    const productId = Number(row.product_id);
    tiers.set(productId, [...(tiers.get(productId) ?? []), {
      quantity_from: Number(row.quantity_from),
      quantity_to: Number(row.quantity_to),
      discount_type: row.discount_type,
      discount_value: Number(row.discount_value),
    }]);
  }
  return tiers;
}
