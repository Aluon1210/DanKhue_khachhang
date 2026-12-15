"use server";

import type { RowDataPacket } from "mysql2";
import { getAccount } from "@/app/actions";
import { db } from "@/lib/co-so-du-lieu";
import { readQuoteMessage } from "./noi-dung-bao-gia";

export type HistoryKind = "all" | "order" | "request";
export type HistoryStatus = "pending_confirmation" | "confirmed" | "processing" | "partially_shipped"
  | "shipped" | "delivered" | "cancelled" | "new" | "done" | "closed";

export type HistoryProduct = {
  name: string;
  sku: string;
  category: string;
  specification: string;
  imageId: number | null;
  quantity: string;
  price: number | null;
  total: number | null;
};

export type OrderHistoryItem = {
  kind: Exclude<HistoryKind, "all">;
  code: string;
  status: HistoryStatus;
  createdAt: string | null;
  totalVnd: number | null;
  message: string | null;
  quoteDetails?: { description: string; note: string };
  quantityTotal: number;
  items: HistoryProduct[];
};

type HistoryRow = RowDataPacket & {
  kind: OrderHistoryItem["kind"];
  code: string;
  status: HistoryStatus;
  created_at: Date | null;
  total_vnd: number | null;
  message: string | null;
  product_id: number | null;
  name_snapshot: string | null;
  sku_snapshot: string;
  unit_snapshot: string | null;
  quantity: string;
  unit_price_vnd: number;
  line_total_vnd: number;
};

type CatalogRow = RowDataPacket & {
  id: number;
  sku: string;
  variant_sku: string | null;
  category: string | null;
  image_id: number | null;
};

async function addCatalogDetails(entries: OrderHistoryItem[], orderIds: Map<HistoryProduct, number | null>) {
  const orderItems = entries.filter(entry => entry.kind === "order").flatMap(entry => entry.items);
  const quoteItems = entries.filter(entry => entry.kind === "request").flatMap(entry => entry.items);
  const ids = [...new Set(orderItems.flatMap(item => orderIds.get(item) ?? []))];
  const skus = [...new Set(quoteItems.map(item => item.sku).filter(Boolean))];
  if (!ids.length && !skus.length) return;

  const idSlots = ids.map(() => "?").join(",") || "NULL";
  const skuSlots = skus.map(() => "?").join(",") || "NULL";
  const [rows] = await db.execute<CatalogRow[]>(
    `SELECT p.id,p.sku,v.sku AS variant_sku,
            COALESCE(c.name,(
              SELECT linked.name FROM product_category_links l
              JOIN product_categories linked ON linked.id=l.category_id
              WHERE l.product_id=p.id ORDER BY linked.parent_id IS NULL,linked.id LIMIT 1
            )) AS category,
            (SELECT i.id FROM product_image_albums a JOIN product_images i ON i.album_id=a.id
             WHERE a.product_id=p.id AND i.image_blob IS NOT NULL
             ORDER BY i.is_cover DESC,i.sort_order,i.id LIMIT 1) AS image_id
     FROM products p
     LEFT JOIN product_categories c ON c.id=p.category_id
     LEFT JOIN product_variants v ON v.product_id=p.id AND v.sku IN (${skuSlots})
     WHERE p.status='published' AND (p.id IN (${idSlots}) OR p.sku IN (${skuSlots}) OR v.id IS NOT NULL)`,
    [...skus, ...ids, ...skus],
  );

  const byId = new Map(rows.map(row => [row.id, row]));
  const bySku = new Map(rows.map(row => [row.sku.toLowerCase(), row]));
  const byVariant = new Map(rows.flatMap(row => row.variant_sku ? [[row.variant_sku.toLowerCase(), row] as const] : []));

  for (const item of [...orderItems, ...quoteItems]) {
    const id = orderIds.get(item);
    const sku = item.sku.toLowerCase();
    const product = id === undefined ? (byVariant.get(sku) ?? bySku.get(sku)) : id === null ? undefined : byId.get(id);
    if (!product) continue;
    item.category ||= product.category ?? "";
    item.imageId = product.image_id;
  }
}

const pageSize = 10;
const quantityFormat = new Intl.NumberFormat("vi-VN");

export async function getOrderHistory(token: string, kind: HistoryKind = "all", status = "", page = 1) {
  const account = typeof token === "string" && token.length <= 128 ? await getAccount(token) : null;
  if (!account) return null;
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 || typeof status !== "string"
      || status.length > 32 || !["all", "order", "request"].includes(kind)) {
    throw new Error("Bộ lọc lịch sử không hợp lệ.");
  }

  // Phân trang trước khi nối sản phẩm để một đơn luôn có đủ các dòng hàng.
  const [rows] = await db.execute<HistoryRow[]>(
    `SELECT h.*, i.product_id, i.name_snapshot, i.sku_snapshot, i.unit_snapshot, i.quantity, i.unit_price_vnd, i.line_total_vnd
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
  const orderIds = new Map<HistoryProduct, number | null>();
  for (const row of rows) {
    const key = row.kind + row.code;
    let entry = entries.get(key);
    if (!entry) {
      entry = {
        kind: row.kind, code: row.code, status: row.status, createdAt: row.created_at?.toISOString() ?? null,
        totalVnd: row.total_vnd, message: row.message, quantityTotal: 0, items: [],
      };
      entries.set(key, entry);
    }
    if (row.name_snapshot) {
      const quantity = Number(row.quantity);
      const item: HistoryProduct = {
        name: row.name_snapshot, sku: row.sku_snapshot, category: "", specification: "", imageId: null,
        quantity: [quantityFormat.format(quantity), row.unit_snapshot].filter(Boolean).join(" "),
        price: row.unit_price_vnd, total: row.line_total_vnd,
      };
      entry.quantityTotal += quantity;
      entry.items.push(item);
      orderIds.set(item, row.product_id);
    }
  }

  const orders = [...entries.values()].slice(0, pageSize);
  for (const entry of orders) {
    if (entry.kind !== "request" || !entry.message) continue;
    const quote = readQuoteMessage(entry.message);
    if (!quote) continue;
    entry.quoteDetails = { description: quote.description, note: quote.note };
    entry.items = quote.items.map(item => ({ ...item, price: null, total: null, imageId: null }));
    entry.message = null;
  }
  await addCatalogDetails(orders, orderIds);
  return { orders, hasNext: entries.size > pageSize };
}
