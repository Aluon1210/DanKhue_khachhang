"use server";

import type { RowDataPacket } from "mysql2";
import { getAccount } from "@/app/actions";
import { db } from "@/lib/co-so-du-lieu";

type OrderRow = RowDataPacket & {
  order_code: string;
  status: "pending_confirmation" | "confirmed" | "processing" | "partially_shipped" | "shipped" | "delivered" | "cancelled";
  total_vnd: number | string;
  item_count: number | string;
  created_at: Date | string | null;
};

export type OrderHistoryItem = {
  orderCode: string;
  status: OrderRow["status"];
  totalVnd: string;
  itemCount: number;
  createdAt: string | null;
};

export async function getOrderHistory(token: string): Promise<
  | { authenticated: false; orders: [] }
  | { authenticated: true; orders: OrderHistoryItem[] }
> {
  if (typeof token !== "string" || token.length > 128) {
    return { authenticated: false, orders: [] };
  }

  const account = await getAccount(token);
  if (!account || account.role !== "customer") {
    return { authenticated: false, orders: [] };
  }

  const [rows] = await db.execute<OrderRow[]>(
    `SELECT o.order_code,o.status,o.total_vnd,o.created_at,COUNT(oi.id) AS item_count
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id=o.id
     WHERE o.email=?
     GROUP BY o.id,o.order_code,o.status,o.total_vnd,o.created_at
     ORDER BY o.created_at DESC,o.id DESC
     LIMIT 100`,
    [account.email],
  );

  return {
    authenticated: true,
    orders: rows.map((row) => ({
      orderCode: row.order_code,
      status: row.status,
      totalVnd: String(row.total_vnd),
      itemCount: Number(row.item_count),
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    })),
  };
}
