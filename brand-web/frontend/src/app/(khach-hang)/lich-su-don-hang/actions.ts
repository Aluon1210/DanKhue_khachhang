"use server";

import type { RowDataPacket } from "mysql2";
import { getAccount } from "@/app/actions";
import { db } from "@/lib/co-so-du-lieu";

export type HistoryKind = "all" | "order" | "request";
export type HistoryStatus = "pending_confirmation" | "confirmed" | "processing" | "partially_shipped"
  | "shipped" | "delivered" | "cancelled" | "new" | "done" | "closed";

export type OrderHistoryItem = {
  kind: Exclude<HistoryKind, "all">;
  code: string;
  status: HistoryStatus;
  createdAt: string | null;
  totalVnd: number | null;
  message: string | null;
  items: { name: string; sku: string; unit: string | null; quantity: number; price: number; total: number }[];
};

type HistoryRow = RowDataPacket & {
  kind: OrderHistoryItem["kind"];
  code: string;
  status: HistoryStatus;
  created_at: Date | null;
  total_vnd: number | null;
  message: string | null;
  name_snapshot: string | null;
  sku_snapshot: string;
  unit_snapshot: string | null;
  quantity: string;
  unit_price_vnd: number;
  line_total_vnd: number;
};

const pageSize = 10;

export async function getOrderHistory(token: string, kind: HistoryKind = "all", status = "", page = 1) {
  const account = typeof token === "string" && token.length <= 128 ? await getAccount(token) : null;
  if (!account) return null;
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 || typeof status !== "string"
      || status.length > 32 || !["all", "order", "request"].includes(kind)) {
    throw new Error("Bộ lọc lịch sử không hợp lệ.");
  }

  // Phân trang trước khi nối sản phẩm để một đơn luôn có đủ các dòng hàng.
  const [rows] = await db.execute<HistoryRow[]>(
    `SELECT h.*, i.name_snapshot, i.sku_snapshot, i.unit_snapshot, i.quantity, i.unit_price_vnd, i.line_total_vnd
     FROM (
       SELECT id, 'order' AS kind, order_code AS code, status, created_at, total_vnd, NULL AS message
       FROM orders WHERE user_id=? AND ? <> 'request' AND (?='' OR status=?)
       UNION ALL
       SELECT id, 'request', CONCAT('TV',id), status, created_at, NULL, message
       FROM consultation_requests WHERE user_id=? AND ? <> 'order' AND (?='' OR status=?)
       ORDER BY created_at DESC, id DESC, kind
       LIMIT ? OFFSET ?
     ) h
     LEFT JOIN order_items i ON h.kind='order' AND i.order_id=h.id
     ORDER BY h.created_at DESC, h.id DESC, h.kind, i.id`,
    [account.id, kind, status, status, account.id, kind, status, status, pageSize + 1, (page - 1) * pageSize],
  );

  const entries = new Map<string, OrderHistoryItem>();
  for (const row of rows) {
    const key = row.kind + row.code;
    let entry = entries.get(key);
    if (!entry) {
      entry = {
        kind: row.kind, code: row.code, status: row.status, createdAt: row.created_at?.toISOString() ?? null,
        totalVnd: row.total_vnd, message: row.message, items: [],
      };
      entries.set(key, entry);
    }
    if (row.name_snapshot) {
      entry.items.push({
        name: row.name_snapshot, sku: row.sku_snapshot, unit: row.unit_snapshot,
        quantity: Number(row.quantity), price: row.unit_price_vnd, total: row.line_total_vnd,
      });
    }
  }
  return { orders: [...entries.values()].slice(0, pageSize), hasNext: entries.size > pageSize };
}
